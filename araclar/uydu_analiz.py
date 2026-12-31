#!/usr/bin/env python3
"""Uydu görüntüsü + OpenStreetMap verisiyle köy / banliyö / şehir / sanayi / park sınıflandırması.

Esri World Imagery uydu karolarını indirip önbellekler, piksel bazında bitki örtüsü (ExG/VARI),
geçirimsiz yüzey (beton/asfalt/çatı) ve kenar/doku yoğunluğu çıkarır; ardından OSM bina yoğunluğu,
yol ağı ve arazi kullanım etiketleriyle birleştirerek 32 x 18 km alan için kentsel/kırsal bölge
haritası (ZW x ZH) ve görsel doğrulama önizlemesi (analiz_onizleme.png) üretir.

Bölge sınıfları (zone):
  0 = Doğa / Orman / Tarla / Dağ
  1 = Köy / Kırsal yerleşim
  2 = Banliyö / Az katlı kentsel
  3 = Yoğun şehir merkezi
  4 = Sanayi / Ticari / Liman / AVM
  5 = Şehir parkı / Sahil parkı / Yeşil alan
"""
from concurrent.futures import ThreadPoolExecutor, as_completed
import io, math, os, sys, time, urllib.request
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
import shapely
from shapely.geometry import LineString, Point, Polygon, box

# Harita ölçüleri (araclar/bolge_yap.py ile aynı)
X0, X1, Y0, Y1 = -7000, 25000, -7000, 11000
ZW, ZH = 512, 288  # 62.5 m / hücre

ESRI_URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'


def _latlon_to_tile_px(lat, lon, z):
    n = (2 ** z) * 256.0
    px = (lon + 180.0) / 360.0 * n
    s = np.radians(lat)
    py = (1.0 - np.log(np.tan(s) + 1.0 / np.cos(s)) / np.pi) / 2.0 * n
    return px, py


def _indir_karo(yol, url):
    if os.path.exists(yol) and os.path.getsize(yol) > 200:
        return yol
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    for i in range(4):
        try:
            req = urllib.request.Request(url, headers={'User-Agent': 'yenikoy-kocaeli-harita/1.0'})
            with urllib.request.urlopen(req, timeout=45) as r:
                veri = r.read()
            if len(veri) > 200:
                with open(yol, 'wb') as f:
                    f.write(veri)
                return yol
        except Exception as e:
            if i == 3:
                print(f'  uydu karosu indirilemedi ({url}): {e}', file=sys.stderr)
                return None
            time.sleep(2 * (i + 1))
    return None


def uydu_mozaik(lat0, lon0, onb_dir, ad, z=13):
    """32 x 18 km harita alanı için Esri World Imagery uydu mozaiğini indirir ve örnekler.

    Dönen değerler:
      sat_hi: (H_hi, W_hi, 3) float32 [0..1] (2048 x 1152 = 15.625 m/px, kuzey üstte)
      None: uydu indirilemezse (ör. çevrimdışı mod)
    """
    kx = 111320.0 * math.cos(math.radians(lat0))
    W_HI, H_HI = 2048, 1152
    xs = np.linspace(X0, X1, W_HI)
    ys = np.linspace(Y1, Y0, H_HI)
    XX, YY = np.meshgrid(xs, ys)
    lat = lat0 + YY / 111132.0
    lon = lon0 + XX / kx
    px, py = _latlon_to_tile_px(lat, lon, z)

    tx0, tx1 = int(px.min() // 256), int(px.max() // 256)
    ty0, ty1 = int(py.min() // 256), int(py.max() // 256)
    karolar = [(tx, ty) for ty in range(ty0, ty1 + 1) for tx in range(tx0, tx1 + 1)]
    print(f'uydu görüntüsü (z={z}): {len(karolar)} karo kontrol ediliyor...')

    uydu_dir = os.path.join(onb_dir, ad, 'uydu')
    os.makedirs(uydu_dir, exist_ok=True)

    gorevler = []
    with ThreadPoolExecutor(max_workers=8) as havuz:
        for tx, ty in karolar:
            yol = os.path.join(uydu_dir, f'{z}-{tx}-{ty}.jpg')
            url = ESRI_URL.format(z=z, y=ty, x=tx)
            gorevler.append((tx, ty, havuz.submit(_indir_karo, yol, url)))

        M = np.zeros(((ty1 - ty0 + 1) * 256, (tx1 - tx0 + 1) * 256, 3), dtype=np.float32)
        basarili = 0
        for tx, ty, fut in gorevler:
            yol = fut.result()
            if yol and os.path.exists(yol):
                try:
                    im = np.asarray(Image.open(yol).convert('RGB'), dtype=np.float32) / 255.0
                    ry, rx = (ty - ty0) * 256, (tx - tx0) * 256
                    M[ry:ry + 256, rx:rx + 256] = im
                    basarili += 1
                except Exception:
                    pass

    if basarili < len(karolar) * 0.5:
        print('UYARI: uydu karolarının çoğu alınamadı, yalnızca OSM verisiyle devam edilecek.', file=sys.stderr)
        return None

    sy = py - ty0 * 256.0 - 0.5
    sx = px - tx0 * 256.0 - 0.5
    sat_hi = np.zeros((H_HI, W_HI, 3), dtype=np.float32)
    for c in range(3):
        sat_hi[..., c] = nd.map_coordinates(M[..., c], [sy, sx], order=1, mode='nearest')
    print(f'uydu görüntüsü hazır: {basarili}/{len(karolar)} karo')
    return np.clip(sat_hi, 0.0, 1.0)


def _raster_poligonlar(poliler, xx, yy):
    """Shapely poligon listesini (ZH, ZW) bool maskesine çevirir."""
    m = np.zeros(xx.shape, dtype=bool)
    if not poliler:
        return m
    for p in poliler:
        if p.is_empty or not p.is_valid:
            continue
        x0, y0, x1, y1 = p.bounds
        i0 = max(0, int((x0 - X0) / (X1 - X0) * ZW) - 1)
        i1 = min(ZW, int((x1 - X0) / (X1 - X0) * ZW) + 2)
        j0 = max(0, int((Y1 - y1) / (Y1 - Y0) * ZH) - 1)
        j1 = min(ZH, int((Y1 - y0) / (Y1 - Y0) * ZH) + 2)
        if i1 <= i0 or j1 <= j0:
            continue
        m[j0:j1, i0:i1] |= shapely.contains_xy(p, xx[j0:j1, i0:i1], yy[j0:j1, i0:i1])
    return m


def _raster_cizgiler(cizgiler, agirliklar=None):
    """LineString listesini (ZH, ZW) yoğunluk haritasına çizer."""
    im = Image.new('F', (ZW, ZH), 0.0)
    dr = ImageDraw.Draw(im)
    kx = ZW / (X1 - X0)
    ky = ZH / (Y1 - Y0)
    for idx, g in enumerate(cizgiler):
        w = agirliklar[idx] if agirliklar is not None else 1.0
        pts = [((x - X0) * kx, (Y1 - y) * ky) for x, y in g.coords]
        if len(pts) >= 2:
            dr.line(pts, fill=float(w), width=1)
    return np.asarray(im, dtype=np.float32)


def uydu_ozellikleri(sat_hi):
    """Uydu görüntüsünden (ZH, ZW) çözünürlüğünde bitki, beton/çatı ve yapısal doku indeksleri çıkarır."""
    if sat_hi is None:
        z = np.zeros((ZH, ZW), dtype=np.float32)
        return {'veg': z, 'imp': z, 'tex': z, 'roof': z}

    r, g, b = sat_hi[..., 0], sat_hi[..., 1], sat_hi[..., 2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    sat = (mx - mn) / (mx + 1e-4)
    lum = 0.299 * r + 0.587 * g + 0.114 * b

    # 1. Bitki örtüsü indeksi (ExG + VARI): orman, tarla, park
    exg = np.clip((2.0 * g - r - b) * 2.5, 0.0, 1.0)
    vari = np.clip((g - r) / (g + r - b + 0.08) * 1.4, 0.0, 1.0)
    veg_hi = np.clip(0.55 * exg + 0.45 * vari, 0.0, 1.0)
    # koyu yeşil ormanlar ExG'de orta çıkabilir; G baskın ve koyu ise destekle
    orman_hi = ((g > r * 1.04) & (g > b * 1.04) & (lum < 0.42)).astype(np.float32)
    veg_hi = np.maximum(veg_hi, orman_hi * 0.85)

    # 2. Geçirimsiz yüzey (beton, asfalt, açık renk teras/fabrika çatıları)
    gri_hi = ((sat < 0.24) & (lum > 0.18) & (lum < 0.94)).astype(np.float32)
    parlak_cati = ((sat < 0.20) & (lum > 0.52)).astype(np.float32)
    kiremit_hi = ((r > g * 1.12) & (r > b * 1.28) & (r > 0.24) & (r < 0.86) & (sat > 0.16)).astype(np.float32)
    imp_hi = np.clip(gri_hi * 0.65 + parlak_cati * 0.5 + kiremit_hi * 0.75 - veg_hi * 0.8, 0.0, 1.0)

    # 3. Yüksek frekanslı kentsel doku (bina gölgeleri, sokak ızgarası, çatı kenarları)
    gx = nd.sobel(lum, axis=1)
    gy = nd.sobel(lum, axis=0)
    grad = np.hypot(gx, gy)
    grad_loc = nd.uniform_filter(grad, size=7)
    lum_mean = nd.uniform_filter(lum, size=7)
    lum_std = np.sqrt(np.maximum(0.0, nd.uniform_filter(lum * lum, size=7) - lum_mean * lum_mean))
    tex_hi = np.clip(grad_loc * 1.45 + lum_std * 2.6, 0.0, 1.0) * (1.0 - veg_hi * 0.65)

    # 4x4 blok ortalamasıyla (2048x1152 -> 512x288, 62.5 m/hücre) indirge
    def kucult(a):
        return a.reshape(ZH, 4, ZW, 4).mean(axis=(1, 3)).astype(np.float32)

    return {
        'veg': kucult(veg_hi),
        'imp': kucult(imp_hi),
        'tex': kucult(tex_hi),
        'roof': kucult(np.clip(kiremit_hi + parlak_cati, 0.0, 1.0)),
    }


def bolge_siniflandir(el, yollar, P, su_maske, sat_hi=None):
    """Uydu özellikleri + OSM vektör verilerini birleştirerek (ZH, ZW) bölge sınıf haritası üretir.

    Döner:
      zone: (ZH, ZW) uint8  [0=Doğa, 1=Köy, 2=Banliyö, 3=Şehir Merkezi, 4=Sanayi/Ticari, 5=Park]
      urban_score: (ZH, ZW) float32 [0..1]
      oz: uydu özellik sözlüğü
    """
    B = box(X0, Y0, X1, Y1)
    xs = np.linspace(X0 + (X1 - X0) / (2 * ZW), X1 - (X1 - X0) / (2 * ZW), ZW)
    ys = np.linspace(Y1 - (Y1 - Y0) / (2 * ZH), Y0 + (Y1 - Y0) / (2 * ZH), ZH)
    XX, YY = np.meshgrid(xs, ys)

    # Su maskesini (577x1025 -> 288x512) indirge
    su_z = nd.zoom((su_maske > 0).astype(np.float32), (ZH / su_maske.shape[0], ZW / su_maske.shape[1]), order=0) > 0.5

    # 1. Uydu sinyalleri
    oz = uydu_ozellikleri(sat_hi)
    sat_var = sat_hi is not None
    sat_built = np.clip(oz['imp'] * 0.50 + oz['tex'] * 0.35 + oz['roof'] * 0.25, 0.0, 1.0)
    sat_built_s = nd.gaussian_filter(sat_built, sigma=1.6)
    sat_veg_s = nd.gaussian_filter(oz['veg'], sigma=1.4)

    # 2. OSM bina yoğunluğu ve boyut haritası
    bina_say = np.zeros((ZH, ZW), dtype=np.float32)
    bina_alan = np.zeros((ZH, ZW), dtype=np.float32)
    sanayi_bina = np.zeros((ZH, ZW), dtype=np.float32)
    ticari_bina = np.zeros((ZH, ZW), dtype=np.float32)

    for t, pts in yollar:
        if 'building' not in t or len(pts) < 4:
            continue
        q = Polygon(pts)
        if not q.is_valid:
            q = q.buffer(0)
        if q.is_empty or q.area < 12:
            continue
        cx, cy = q.centroid.x, q.centroid.y
        if not (X0 <= cx < X1 and Y0 <= cy < Y1):
            continue
        ix = min(ZW - 1, max(0, int((cx - X0) / (X1 - X0) * ZW)))
        iy = min(ZH - 1, max(0, int((Y1 - cy) / (Y1 - Y0) * ZH)))
        area = float(q.area)
        bina_say[iy, ix] += 1.0
        bina_alan[iy, ix] += min(area, 8000.0)
        bt = t.get('building', '')
        if bt in ('industrial', 'warehouse', 'factory', 'manufacture', 'hangar') or area > 1200:
            sanayi_bina[iy, ix] += min(area / 600.0, 5.0)
        if bt in ('commercial', 'retail', 'office', 'supermarket', 'mall', 'hospital', 'university', 'civic', 'public'):
            ticari_bina[iy, ix] += 1.5

    # 62.5 x 62.5 = 3906 m2 hücre alanı
    bina_kaplama = np.clip(nd.gaussian_filter(bina_alan / 3906.25, sigma=2.2) * 3.2, 0.0, 1.0)
    bina_yogun = np.clip(nd.gaussian_filter(bina_say, sigma=2.2) / 5.5, 0.0, 1.0)
    sanayi_yogun = np.clip(nd.gaussian_filter(sanayi_bina, sigma=2.0) / 1.2, 0.0, 1.0)
    ticari_yogun = np.clip(nd.gaussian_filter(ticari_bina, sigma=2.0) / 1.5, 0.0, 1.0)

    # 3. OSM yol & tramvay yoğunluğu
    kentsel_yol, agirlik = [], []
    tram_cizgi = []
    for t, pts in yollar:
        if len(pts) < 2:
            continue
        hk = t.get('highway')
        if hk in ('residential', 'living_street', 'tertiary', 'secondary', 'primary'):
            g = LineString(pts).intersection(B)
            if not g.is_empty:
                w = 1.0 if hk in ('residential', 'living_street') else 0.35
                for q in ([g] if g.geom_type == 'LineString' else getattr(g, 'geoms', [])):
                    if q.geom_type == 'LineString' and q.length > 5:
                        kentsel_yol.append(q)
                        agirlik.append(w)
        if t.get('railway') in ('tram', 'light_rail'):
            g = LineString(pts).intersection(B)
            if not g.is_empty:
                for q in ([g] if g.geom_type == 'LineString' else getattr(g, 'geoms', [])):
                    if q.geom_type == 'LineString' and q.length > 2:
                        tram_cizgi.append(q)

    yol_ham = _raster_cizgiler(kentsel_yol, agirlik)
    yol_yogun = np.clip(nd.gaussian_filter(yol_ham, sigma=2.2) * 2.4, 0.0, 1.0)
    tram_maske = nd.gaussian_filter(_raster_cizgiler(tram_cizgi), sigma=3.0) > 0.02

    # 4. OSM landuse / leisure poligonları
    lu_res, lu_ind, lu_com, lu_park, lu_orman, lu_tarim = [], [], [], [], [], []
    for t, pts in yollar:
        if len(pts) < 4:
            continue
        lu = t.get('landuse', '')
        nat = t.get('natural', '')
        lei = t.get('leisure', '')
        am = t.get('amenity', '')
        hedef = None
        if lu in ('industrial', 'port', 'harbour', 'quarry', 'railway'):
            hedef = lu_ind
        elif lu in ('commercial', 'retail') or am in ('hospital', 'university', 'bus_station'):
            hedef = lu_com
        elif lei in ('park', 'garden', 'recreation_ground', 'pitch', 'stadium') or lu in ('recreation_ground', 'grass', 'village_green'):
            hedef = lu_park
        elif lu == 'residential':
            hedef = lu_res
        elif lu == 'forest' or nat == 'wood':
            hedef = lu_orman
        elif lu in ('farmland', 'meadow', 'orchard', 'vineyard', 'farmyard'):
            hedef = lu_tarim
        if hedef is not None:
            q = Polygon(pts).buffer(0)
            if not q.is_empty and q.area > 600:
                hedef.append(q)

    m_res = _raster_poligonlar(lu_res, XX, YY)
    m_ind = _raster_poligonlar(lu_ind, XX, YY)
    m_com = _raster_poligonlar(lu_com, XX, YY)
    m_park = _raster_poligonlar(lu_park, XX, YY)
    m_orman = _raster_poligonlar(lu_orman, XX, YY)
    m_tarim = _raster_poligonlar(lu_tarim, XX, YY)

    # 5. Yerleşim düğümlerinden şehir/köy önceliği (place=city/town/suburb vs village/hamlet)
    sehir_oncelik = np.zeros((ZH, ZW), dtype=np.float32)
    koy_oncelik = np.zeros((ZH, ZW), dtype=np.float32)
    for e in el:
        if e.get('type') != 'node':
            continue
        t = e.get('tags', {})
        pl = t.get('place')
        if not pl:
            continue
        x, y = P(e)
        if not (X0 - 2000 <= x <= X1 + 2000 and Y0 - 2000 <= y <= Y1 + 2000):
            continue
        d2 = (XX - x) ** 2 + (YY - y) ** 2
        if pl in ('city', 'town'):
            sehir_oncelik = np.maximum(sehir_oncelik, np.exp(-d2 / (2.0 * 2400.0 ** 2)))
        elif pl in ('suburb', 'quarter', 'neighbourhood'):
            sehir_oncelik = np.maximum(sehir_oncelik, 0.85 * np.exp(-d2 / (2.0 * 1200.0 ** 2)))
        elif pl in ('village', 'hamlet'):
            koy_oncelik = np.maximum(koy_oncelik, np.exp(-d2 / (2.0 * 300.0 ** 2)))

    # 6. Füzyon: Kentsellik skoru (0 = doğa/kırsal, 1 = yoğun şehir)
    if sat_var:
        urban_score = (
            0.34 * sat_built_s +
            0.26 * bina_kaplama +
            0.18 * bina_yogun +
            0.14 * yol_yogun +
            0.08 * sehir_oncelik
        )
        # Uydu yüksek bitki örtüsü gösteriyorsa kentsellik skorunu baskıla (orman/tarla içine şehir taşmasın)
        urban_score = urban_score * (1.0 - 0.55 * np.clip(sat_veg_s - 0.30, 0.0, 1.0))
    else:
        urban_score = (
            0.40 * bina_kaplama +
            0.25 * bina_yogun +
            0.23 * yol_yogun +
            0.12 * sehir_oncelik
        )

    # Tramvay ve ticari alanlar net kentseldir
    urban_score = np.where(tram_maske, np.maximum(urban_score, 0.65), urban_score)
    urban_score = np.where(m_com, np.maximum(urban_score, 0.62), urban_score)
    urban_score = np.clip(nd.gaussian_filter(urban_score, sigma=1.1), 0.0, 1.0)

    # 7. Sınıf ataması
    zone = np.zeros((ZH, ZW), dtype=np.uint8)  # 0: Doğa / Tarla / Orman

    # Yerleşim varlığı (uydu + OSM): açık tarla/ormanların yanlışlıkla köy sayılmaması için
    # bina yoğunluğu, sık sokak ağı, OSM residential veya yüksek dokulu uydu + yerleşim sinyali gerekir
    yerlesim_var = (
        m_res |
        (bina_yogun > 0.05) |
        (yol_yogun > 0.42) |
        (sat_var & (sat_built_s > 0.44) & (oz['tex'] > 0.24) & (sat_veg_s < 0.32) & ((yol_yogun > 0.16) | (bina_yogun > 0.02) | (koy_oncelik > 0.35)))
    ) & (~m_orman) & (~m_tarim)

    # Köy (1): yerleşim var ama yoğunluk düşük VEYA köy düğümüne yakın & şehir yoğunluğu düşük
    zone[yerlesim_var] = 1
    zone[(koy_oncelik > 0.45) & (urban_score < 0.45) & (~m_orman)] = 1

    # Banliyö / Az katlı kentsel (2)
    banliyo = yerlesim_var & (urban_score >= 0.32) & (koy_oncelik < 0.65)
    zone[banliyo] = 2

    # Yoğun Şehir Merkezi (3)
    sehir = (
        ((urban_score >= 0.50) & (bina_kaplama > 0.14)) |
        ((urban_score >= 0.56) & (yol_yogun > 0.35)) |
        (tram_maske & (~su_z) & (~m_park) & (urban_score >= 0.42))
    ) & (~m_orman) & (~m_tarim)
    zone[sehir] = 3

    # Sanayi / Ticari / Liman (4)
    sanayi = (m_ind | (sanayi_yogun > 0.38) | (m_com & (bina_kaplama > 0.25) & (ticari_yogun > 0.35))) & (~su_z)
    zone[sanayi] = 4

    # Şehir Parkı (5) — yalnızca park olarak işaretli ve su olmayan alanlar (orman değil)
    zone[m_park & (~su_z)] = 5

    # Su alanlarını 0 yap
    zone[su_z] = 0

    # Küçük gürültü adacıklarını temizle (tek piksel sıçramalar)
    for cls in (3, 4, 2):
        m = (zone == cls)
        m_temiz = nd.binary_opening(m, iterations=1)
        silinen = m & (~m_temiz)
        if cls == 3:
            zone[silinen] = 2
        elif cls == 2:
            zone[silinen] = 1

    sayilar = {i: int((zone == i).sum()) for i in range(6)}
    adlar = {0: 'Doğa/Su', 1: 'Köy', 2: 'Banliyö', 3: 'Şehir', 4: 'Sanayi/Ticari', 5: 'Park'}
    ozet = ', '.join(f'{adlar[k]}:{v}' for k, v in sayilar.items())
    print(f'uydu+OSM bölge analizi (512x288): {ozet}')
    return zone, urban_score, oz


def onizleme_kaydet(yol, sat_hi, zone, su_maske, trams=None, yerler=None, onemli=None):
    """Uydu görüntüsü üzerine yarı-saydam bölge sınıflandırması, tramvay ve önemli yapıları çizer."""
    W_IMG, H_IMG = 1536, 864
    if sat_hi is not None:
        base = Image.fromarray((np.clip(sat_hi, 0, 1) * 255).astype(np.uint8)).resize((W_IMG, H_IMG), Image.BILINEAR)
    else:
        base = Image.new('RGB', (W_IMG, H_IMG), (42, 54, 44))

    # Sınıf renkleri (RGBA)
    PALET = np.array([
        [0, 0, 0, 0],          # 0: Doğa (şeffaf)
        [235, 195, 70, 105],   # 1: Köy (sarı)
        [240, 130, 50, 115],   # 2: Banliyö (turuncu)
        [225, 45, 55, 135],    # 3: Yoğun Şehir (kırmızı)
        [155, 70, 220, 140],   # 4: Sanayi / Ticari (mor)
        [55, 200, 95, 130],    # 5: Şehir Parkı (parlak yeşil)
    ], dtype=np.uint8)
    rgba = PALET[zone]
    overlay = Image.fromarray(rgba, mode='RGBA').resize((W_IMG, H_IMG), Image.NEAREST)
    out = Image.alpha_composite(base.convert('RGBA'), overlay).convert('RGB')
    dr = ImageDraw.Draw(out)

    kx = W_IMG / (X1 - X0)
    ky = H_IMG / (Y1 - Y0)
    pt = lambda x, y: ((x - X0) * kx, (Y1 - y) * ky)

    # Tramvay hatlarını parlak turkuaz çiz
    if trams:
        for _, _, g in trams:
            coords = [pt(x, y) for x, y in g.coords]
            if len(coords) >= 2:
                dr.line(coords, fill=(0, 245, 255), width=4)

    # Önemli yapıları küçük beyaz/mavi işaretlerle göster
    if onemli:
        for o in onemli[:60]:
            px, py = pt(o['x'], o['y'])
            dr.ellipse((px - 4, py - 4, px + 4, py + 4), fill=(255, 255, 255), outline=(20, 30, 50), width=1)

    # Yerleşim adları
    if yerler:
        for y in yerler:
            if y[3] == 'town':
                px, py = pt(y[0], y[1])
                dr.rectangle((px - 3, py - 3, px + 3, py + 3), fill=(255, 255, 0))
                dr.text((px + 6, py - 6), y[2], fill=(255, 255, 255))

    # Alt sol köşeye renk açıklaması
    dr.rectangle((10, H_IMG - 140, 295, H_IMG - 10), fill=(15, 24, 36))
    lejant = [
        ((235, 195, 70), 'Koy / Kirsal (1)'),
        ((240, 130, 50), 'Banliyo / Az Katli (2)'),
        ((225, 45, 55), 'Yogun Sehir Merkezi (3)'),
        ((155, 70, 220), 'Sanayi / Ticari / AVM (4)'),
        ((55, 200, 95), 'Sehir Parki (5)'),
        ((0, 245, 255), 'Tramvay Hatti (Akcaray)'),
    ]
    for i, (col, txt) in enumerate(lejant):
        yy = H_IMG - 130 + i * 20
        dr.rectangle((20, yy + 2, 36, yy + 14), fill=col)
        dr.text((44, yy + 1), txt, fill=(240, 244, 248))

    os.makedirs(os.path.dirname(yol), exist_ok=True)
    out.save(yol, quality=92)
    print(f'analiz önizlemesi yazıldı: {yol}')
