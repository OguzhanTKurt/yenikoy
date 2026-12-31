#!/usr/bin/env python3
"""Gerçek bir yerin (köy veya büyük şehir) haritasını oyuna hazırlar: bolgeler/<ad>/harita.json

    pip install numpy scipy shapely pillow
    python3 araclar/bolge_yap.py kocaeli 40.7620 29.9150
    python3 araclar/bolge_yap.py deneme --bos          # internetsiz, uydurma arazi

Enlem ve boylam başlangıç noktasıdır (0,0). Harita bu noktanın 7 km batısından 25 km doğusuna,
11 km kuzeyinden 7 km güneyine uzanır; --kaydir-x ve --kaydir-y (km) ile kaydırılır.
Yollar, tramvay ve yapılar OpenStreetMap'ten (ODbL), yükseklik AWS Terrain Tiles'tan,
kentsel/kırsal ayrım için uydu görüntüsü Esri World Imagery'den gelir.
İndirilenler araclar/onbellek içinde durur, ikinci çalıştırma internete çıkmaz.
"""
import argparse, base64, io, json, math, os, random, sys, time, urllib.parse, urllib.request, zlib
import numpy as np
from scipy import ndimage as nd
import shapely
from shapely.affinity import rotate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import polygonize, unary_union
from shapely.prepared import prep
from shapely.strtree import STRtree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from uydu_analiz import ZW, ZH, uydu_mozaik, bolge_siniflandir, onizleme_kaydet
from onemli_yapilar import onemli_yapilari_bul, rapor_yaz

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ONB = os.path.join(KOK, 'araclar', 'onbellek')
# Oyunun harita ölçüleri; js/core.js ile aynı kalmalı. Burada y kuzeyi gösterir, oyunda z = -y.
X0, X1, Y0, Y1, ST, NX, NZ = -7000, 25000, -7000, 11000, 31.25, 1025, 577
UX, UY = np.linspace(-31000, 29000, 151), np.linspace(31750, -28250, 151)   # uzak dağlar
B = box(X0, Y0, X1, Y1)
YOL = {'motorway': (0, 11), 'trunk': (0, 9.5), 'primary': (0, 9), 'secondary': (0, 8), 'motorway_link': (0, 6), 'trunk_link': (0, 6),
       'primary_link': (0, 6), 'secondary_link': (0, 6), 'tertiary': (1, 6.8), 'tertiary_link': (0, 6), 'unclassified': (2, 5.0),
       'residential': (3, 5.4), 'living_street': (3, 5.0), 'service': (3, 4.2), 'track': (4, 2.8), 'path': (5, 1.4), 'footway': (5, 1.6)}
SU = {'river': 10, 'stream': 4, 'canal': 3, 'ditch': 1.6}
CATI = ['red', 'blue', 'brown', 'flat', 'glass', 'dark']
DUVAR = ['cream', 'white', 'yellow', 'stone', 'shed', 'green', 'coop', 'pink', 'orange', 'grey']
OVERPASS_URLS = [
    'https://overpass-api.de/api/interpreter',
    'https://overpass.kumi.systems/api/interpreter',
    'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
]


# ---------------------------------------------------------------- indirme
def indir(ad, url, veri=None, yedek_urls=None):
    yol = os.path.join(ONB, ad)
    if os.path.exists(yol) and os.path.getsize(yol) > 50:
        return open(yol, 'rb').read()
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    urller = [url] + list(yedek_urls or [])
    son_hata = None
    for i in range(6):
        u = urller[i % len(urller)]
        try:
            r = urllib.request.urlopen(urllib.request.Request(u, veri, {'User-Agent': 'yenikoy-bolge-yap/2.0'}), timeout=320)
            b = r.read()
            if len(b) > 50:
                open(yol, 'wb').write(b)
                return b
        except Exception as e:
            son_hata = e
            print(f'  tekrar deneniyor ({u}): {e}', file=sys.stderr)
            time.sleep(8 * (i + 1))
    sys.exit(f'İndirilemedi: {url} ({son_hata})')


def yukseklik(lat, lon, z, onek):
    """Terrarium karolarından yükseklik (metre), çift doğrusal ara değerle."""
    from PIL import Image
    n = 2 ** z * 256
    px = (lon + 180) / 360 * n
    s = np.radians(lat)
    py = (1 - np.log(np.tan(s) + 1 / np.cos(s)) / np.pi) / 2 * n
    a, b, c, d = int(px.min() // 256), int(px.max() // 256) + 1, int(py.min() // 256), int(py.max() // 256) + 1
    M = np.zeros(((d - c + 1) * 256, (b - a + 1) * 256))
    print(f'yükseklik: {(d - c + 1) * (b - a + 1)} karo')
    for ty in range(c, d + 1):
        for tx in range(a, b + 1):
            im = np.asarray(Image.open(io.BytesIO(indir(f'{onek}/{z}-{tx}-{ty}.png', f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{tx}/{ty}.png'))).convert('RGB')).astype(float)
            M[(ty - c) * 256:(ty - c + 1) * 256, (tx - a) * 256:(tx - a + 1) * 256] = im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
    return nd.map_coordinates(M, [py - c * 256 - .5, px - a * 256 - .5], order=1, mode='nearest')


def osm(g, k, d, b, ad):
    q = f'''[out:json][timeout:300][bbox:{g:.5f},{b:.5f},{k:.5f},{d:.5f}];
(
  way[highway];
  way[waterway];
  way[building];
  way[railway~"^(tram|light_rail|rail)$"];
  node[railway~"^(tram_stop|station|halt)$"];
  node[public_transport~"^(stop_position|platform)$"][tram];
  way[landuse~"^(residential|commercial|industrial|retail|cemetery|forest|farmland|meadow|orchard|port|recreation_ground)$"];
  way[natural~"^(water|wood)$"];
  relation[natural=water];
  way[leisure~"^(park|stadium|marina|garden)$"];
  way[amenity~"^(hospital|university|school|bus_station|place_of_worship|townhall)$"];
  node[amenity~"^(hospital|university|bus_station|place_of_worship|townhall)$"];
  way[historic];
  node[historic];
  way[tourism~"^(museum|attraction)$"];
  node[tourism~"^(museum|attraction)$"];
  way[man_made~"^(pier|tower)$"];
  node[man_made~"^(tower|clock_tower)$"];
  way[shop=mall];
  way[power=line];
  node[place~"^(city|town|suburb|quarter|neighbourhood|village|hamlet)$"];
);
out geom;'''
    veri = urllib.parse.urlencode({'data': q}).encode()
    ham = indir(f'{ad}/osm_v2.json', OVERPASS_URLS[0], veri, yedek_urls=OVERPASS_URLS[1:])
    return json.loads(ham)['elements']


# ---------------------------------------------------------------- paketleme
def fark(a, q):
    a = np.round(a * q).astype(np.int32)
    return base64.b64encode(zlib.compress(np.diff(a, axis=1, prepend=0).astype('<i2').tobytes(), 9)).decode()


def paket(a):
    return base64.b64encode(zlib.compress(a.astype('u1').tobytes(), 9)).decode()


def cizgi(g):
    r, p = [], (0, 0)
    for a, b in g.coords:
        q = (round(a * 10), round(b * 10))
        r += [q[0] - p[0], q[1] - p[1]]
        p = q
    return r


def parca(p, alan=B):
    if len(p) < 2:
        return []
    g = LineString(p).intersection(alan)
    return [q for q in ([g] if g.geom_type == 'LineString' else getattr(g, 'geoms', [])) if q.geom_type == 'LineString' and q.length > 1]


def ozel_kesimler(ad):
    """bolgeler/<ad>/ozel.json varsa build-time boolean kesim poligonlarını okur."""
    yol = os.path.join(KOK, 'bolgeler', ad, 'ozel.json')
    if not os.path.exists(yol):
        return []
    try:
        liste = json.load(open(yol, encoding='utf8'))
    except Exception:
        return []
    sonuc = []
    for o in liste:
        kes = o.get('kes', {})
        pts = kes.get('poligon')
        if pts and len(pts) >= 3:
            # ozel.json dünya (x, z) tutar; burada y = -z
            p = Polygon([(q[0], -q[1]) for q in pts]).buffer(0)
            if not p.is_empty:
                sonuc.append((p, kes))
    return sonuc


def bina_turu_sec(t, z_cls, u_skor, alan, kat):
    """OSM etiketleri + uydu/OSM bölge sınıfına göre bina türünü (0..4, 7) ve görünümünü belirler.

    tur:
      0 = Köy evi / kırsal ev
      1 = Şehir apartmanı (konut)
      2 = Ticari / Ofis / AVM / Hastane / Kamu
      3 = Sanayi / Fabrika / Hangar / Depo
      4 = Yüksek kule / Rezidans (9+ kat)
      7 = Cami
    """
    bt = t.get('building', '')
    am = t.get('amenity', '')
    shop = t.get('shop', '')
    if bt == 'mosque' or am == 'place_of_worship':
        return 7, 'flat', 'cream', 1

    # Sanayi / Depo / Fabrika
    if bt in ('industrial', 'warehouse', 'factory', 'manufacture', 'hangar', 'garage', 'garages', 'shed', 'farm_auxiliary'):
        if z_cls == 1 and alan < 120:
            return 0, 'brown', 'shed', 1
        return 3, 'flat' if alan > 600 else 'blue', 'grey', max(1, min(kat or (2 if alan > 1500 else 1), 3))
    if z_cls == 4 and alan > 320 and bt in ('yes', ''):
        return 3, 'flat', 'grey', max(1, min(kat or 2, 4))

    # Ticari / AVM / Hastane / Üniversite / Kamu
    if shop == 'mall' or bt in ('commercial', 'retail', 'office', 'supermarket', 'mall', 'hospital', 'university', 'school', 'civic', 'public', 'train_station', 'hotel') or am in ('hospital', 'university', 'school', 'townhall', 'bus_station'):
        k = kat or (4 if bt in ('hospital', 'university', 'hotel', 'office') else 3 if alan > 1200 else 2)
        if k >= 9:
            return 4, 'flat', 'grey', min(k, 22)
        return 2, 'flat', 'white' if bt in ('hospital', 'school', 'civic') else 'grey', min(k, 12)

    # Kırsal / Köy bölgesi -> klasik köy evi
    if z_cls <= 1 and bt not in ('apartments',):
        return 0, None, None, kat

    # Şehir & Banliyö -> Apartman veya Yüksek Rezidans
    if kat >= 9:
        return 4, 'flat', 'white', min(kat, 22)
    return 1, None, None, kat


# ---------------------------------------------------------------- asıl iş
def yap(ad, lat0, lon0, el, R, F, en_bina, en_agac, sat_hi=None):
    rnd = random.Random(ad).random
    sec = random.Random(ad + 's').choice
    kx = 111320 * math.cos(math.radians(lat0))
    P = lambda q: ((q['lon'] - lon0) * kx, (q['lat'] - lat0) * 111132)
    XX, YY = np.meshgrid(np.linspace(X0, X1, NX), np.linspace(Y1, Y0, NZ))
    yollar = [(e.get('tags', {}), [P(q) for q in e['geometry'] if q]) for e in el if e['type'] == 'way' and e.get('geometry')]
    gy, gx = np.gradient(nd.gaussian_filter(R, 2), ST)
    egim = np.hypot(gx, gy)
    w = np.clip((.12 - egim) / .08, 0, 1)
    h = R * (1 - w) + nd.gaussian_filter(R, 1.6) * w

    # su: haritadaki göller ve deniz seviyesindeki düzlük. Her göle bir su yüksekliği düşer.
    suP = [Polygon(p).buffer(0) for t, p in yollar if t.get('natural') == 'water' and len(p) > 3]
    for e in el:
        if e['type'] == 'relation':
            dis = [LineString([P(q) for q in m['geometry'] if q]) for m in e.get('members', []) if m.get('geometry') and m.get('role') != 'inner' and len(m['geometry']) > 1]
            suP += list(polygonize(unary_union(dis))) if dis else []
    maske, L = np.zeros((NZ, NX), 'u1'), []
    deniz = nd.binary_opening(R < .6, iterations=2)
    if deniz.sum() > 600:
        L.append(0.0)
        maske[deniz] = 1
    for p in sorted((p.intersection(B) for p in suP if p.is_valid), key=lambda p: -p.area):
        if p.area < 40000 or len(L) > 40:
            break
        m = shapely.contains_xy(p, XX, YY) & (maske == 0)
        if m.sum() > 25:
            L.append(round(float(np.median(R[m])), 1))
            maske[m] = len(L)
    for i, l in enumerate(L):
        m = maske == i + 1
        d = nd.distance_transform_edt(m) * ST
        h[m] = (l - np.clip((d - 8) * .085, .9, 38))[m]
        k = (maske == 0) & nd.binary_dilation(m, iterations=2) & (h < l + .5)
        h[k] = l + .5
    print('su seviyeleri', L)

    # Uydu + OSM kentsel/kırsal bölge sınıflandırması
    zone, urban_score, _ = bolge_siniflandir(el, yollar, P, maske, sat_hi=sat_hi)

    idx = lambda x, y: (min(max(round((Y1 - y) / ST), 0), NZ - 1), min(max(round((x - X0) / ST), 0), NX - 1))
    egik = lambda x, y: egim[idx(x, y)]

    def zone_at(x, y):
        i = min(max(int((x - X0) / (X1 - X0) * ZW), 0), ZW - 1)
        j = min(max(int((Y1 - y) / (Y1 - Y0) * ZH), 0), ZH - 1)
        return int(zone[j, i]), float(urban_score[j, i])

    def islak(x, y):
        j, i = idx(x, y)
        return maske[max(0, j - 1):j + 2, max(0, i - 1):i + 2].any()

    # Özel GLB boolean kesimleri (varsa)
    kesimler = ozel_kesimler(ad)
    kes_bina = [prep(p) for p, k in kesimler if k.get('bina', True)]
    kes_agac = [prep(p) for p, k in kesimler if k.get('agac', True)]
    kes_yol = [p for p, k in kesimler if k.get('yol', False)]

    # yollar, dereler, tramvay, demiryolu, otoyol detayları ve yaya üstgeçitleri
    roads, wat, trams_raw, rails_raw, altgecit_tuneller = [], [], [], [], []
    ustgecit, otoyol_hat, otoyol_giseler, otoyol_tunel, kavsak_ad = [], [], [], [], []
    YAYA_TURLER = {'footway', 'pedestrian', 'path', 'cycleway', 'steps'}
    TUNEL_YOK = {'motorway', 'motorway_link', 'trunk', 'trunk_link', 'primary'}

    def _serit_say(t, varsayilan=2):
        try:
            return max(1, min(6, int(float(str(t.get('lanes', '')).split(';')[0]))))
        except ValueError:
            return varsayilan

    def _katman(t):
        try:
            return int(float(t.get('layer', 0)))
        except ValueError:
            return 0

    for t, p in yollar:
        k = t.get('highway')
        br_tag = t.get('bridge')
        br = bool(br_tag and br_tag != 'no')
        tn_tag = t.get('tunnel')
        tn = bool(tn_tag and tn_tag != 'no')
        ly = _katman(t)

        # Gişe binaları / bariyerleri
        if t.get('barrier') == 'toll_booth' or 'gişe' in (t.get('name') or '').lower():
            if len(p) >= 2:
                q = Polygon(p).buffer(0) if len(p) > 3 else LineString(p)
                if not q.is_empty and B.contains(q.centroid):
                    if q.geom_type == 'Polygon':
                        c = list(q.minimum_rotated_rectangle.exterior.coords)
                        a = (c[1][0] - c[0][0], c[1][1] - c[0][1])
                        b_ = (c[2][0] - c[1][0], c[2][1] - c[1][1])
                        la, lb = math.hypot(*a), math.hypot(*b_)
                        if la < lb:
                            a, la, lb = b_, lb, la
                        aci = math.degrees(math.atan2(a[1], a[0]))
                        en = max(14.0, min(la, 75.0))
                    else:
                        a = (p[-1][0] - p[0][0], p[-1][1] - p[0][1])
                        aci = math.degrees(math.atan2(a[1], a[0]))
                        en = max(14.0, min(math.hypot(*a), 60.0))
                    otoyol_giseler.append([round(q.centroid.x, 1), round(q.centroid.y, 1), round(aci, 1), round(en, 1), t.get('name') or 'Otoyol Gişeleri'])

        # Yaya üstgeçitleri (D-100 / otoyol / demiryolu üstünden geçen köprüler)
        if k in YAYA_TURLER and br and not tn:
            for g in parca(p):
                if g.length >= 8.0:
                    ustgecit.append((t.get('name') or '', g.simplify(.4)))
            continue

        if k in YOL:
            if tn and k not in TUNEL_YOK:
                if k in ('secondary', 'tertiary', 'unclassified', 'residential', 'living_street', 'service'):
                    for g in parca(p):
                        if 6.0 <= g.length <= 130.0:
                            altgecit_tuneller.append((YOL[k][0], YOL[k][1], g.simplify(.4)))
                continue
            cls, w_yol = YOL[k]
            if k == 'motorway':
                serit = _serit_say(t, 3)
                w_yol = round(serit * 3.6 + 2.8, 1)  # 3 şerit + emniyet şeridi = 13.6 m
            elif k == 'motorway_link':
                serit = _serit_say(t, 1)
                w_yol = round(max(6.8, serit * 3.5 + 2.0), 1)
            else:
                serit = _serit_say(t, 2 if cls <= 1 else 1)

            b_kod = -1 if tn else (2 if (br and ly >= 2) else (1 if br else 0))
            ref = (t.get('ref') or '').upper()
            ad_yol = t.get('name') or ''
            oto_tip = 0
            if k == 'motorway':
                oto_tip = 1 if ('O-4' in ref or 'ANADOLU' in ad_yol.upper() or 'E 80' in ref or 'E80' in ref) else (2 if ('O-7' in ref or 'KUZEY MARMARA' in ad_yol.upper()) else 1)
            elif k == 'motorway_link':
                oto_tip = 3
                if ad_yol and 'kavşağ' in ad_yol.lower():
                    q0 = p[len(p) // 2]
                    if B.contains(Point(q0)):
                        kavsak_ad.append((q0[0], q0[1], ad_yol))

            for g in parca(p):
                if kes_yol:
                    for kp in kes_yol:
                        g = g.difference(kp)
                    parcalar = [q for q in ([g] if g.geom_type == 'LineString' else getattr(g, 'geoms', [])) if q.geom_type == 'LineString' and q.length > 1]
                else:
                    parcalar = [g]
                for gg in parcalar:
                    gs = gg.simplify(.4)
                    roads.append([cls, w_yol, gs, b_kod, oto_tip])
                    if oto_tip:
                        otoyol_hat.append((oto_tip, serit, b_kod, gs))
                    if tn and gs.length > 25:
                        p0, p1 = gs.coords[0], gs.coords[-1]
                        otoyol_tunel.append([round(p0[0], 1), round(p0[1], 1), round(p1[0], 1), round(p1[1], 1), ad_yol or (ref + ' Tüneli').strip()])

        kw = t.get('waterway')
        if kw in SU and not tn:
            wat += [(SU[kw], g.simplify(.6)) for g in parca(p)]
        rk = t.get('railway')
        if rk in ('tram', 'light_rail') and not tn:
            for g in parca(p):
                trams_raw.append((g.simplify(.35), 1 if br else 0, t))
        elif rk == 'rail' and not tn:
            for g in parca(p):
                rails_raw.append((g.simplify(.6), 1 if br else 0))

    # Otoyol (O-4/O-7) altından geçen tunnel=yes tali yol alt geçitlerini geri kazan (Altıncıoğlu Cd vb.)
    # Alt geçit yolu zemin kotunda (b=0) korunur; üstünden geçen otoyol parçasına ±18 m köprü açıklığı (b=1) açılır
    if altgecit_tuneller:
        from shapely.ops import substring
        oto_tum_idx = [i for i, r in enumerate(roads) if r[4] in (1, 2) and r[3] >= 0]
        if oto_tum_idx:
            oto_tum_g = [roads[i][2] for i in oto_tum_idx]
            oto_tum_t = STRtree(oto_tum_g)
            oto_bol = {}
            kurtarilan = 0
            for a_cls, a_w, ag in altgecit_tuneller:
                bulundu = False
                for j in oto_tum_t.query(ag):
                    og = oto_tum_g[j]
                    if ag.crosses(og):
                        inter = ag.intersection(og)
                        pts_i = [inter] if inter.geom_type == 'Point' else [q for q in getattr(inter, 'geoms', []) if q.geom_type == 'Point']
                        if pts_i:
                            bulundu = True
                            ri_o = oto_tum_idx[j]
                            if roads[ri_o][3] == 0:
                                for pt in pts_i:
                                    oto_bol.setdefault(ri_o, []).append(og.project(pt))
                if bulundu:
                    roads.append([a_cls, a_w, ag, 0, 0])
                    kurtarilan += 1
            if oto_bol:
                yeni_r = []
                for ri, r in enumerate(roads):
                    if ri not in oto_bol:
                        yeni_r.append(r)
                        continue
                    g = r[2]
                    araliklar = sorted((max(0.0, s - 18.0), min(g.length, s + 18.0)) for s in oto_bol[ri])
                    birl = []
                    for a_, b_ in araliklar:
                        if birl and a_ <= birl[-1][1] + 6.0:
                            birl[-1] = (birl[-1][0], max(birl[-1][1], b_))
                        else:
                            birl.append((a_, b_))
                    cur = 0.0
                    for a_, b_ in birl:
                        if a_ - cur > 2.0:
                            sub = substring(g, cur, a_)
                            if sub.geom_type == 'LineString' and sub.length > 1.5:
                                yeni_r.append([r[0], r[1], sub, 0, r[4]])
                        sub_b = substring(g, a_, b_)
                        if sub_b.geom_type == 'LineString' and sub_b.length > 3.0:
                            yeni_r.append([r[0], r[1], sub_b, 1, r[4]])
                        cur = b_
                    if g.length - cur > 2.0:
                        sub = substring(g, cur, g.length)
                        if sub.geom_type == 'LineString' and sub.length > 1.5:
                            yeni_r.append([r[0], r[1], sub, 0, r[4]])
                roads = yeni_r
            if kurtarilan:
                print(f'otoyol alt geçit kurtarma: {kurtarilan} alt geçit yolu (Altıncıoğlu Cd vb.) zemin kotunda açıldı')

    # Kocaeli O-4 Kandıra Kavşağı – Yıldız Konutları – Alikahya ova kesimi:
    # Gerçekte otoyol burada sürekli yüksek toprak dolgu seti (b_kod=3) üstünde ilerler,
    # yalnızca alt geçitlerde (Altıncıoğlu, Akçaray, FSM Cd vb.) açık köprüye geçer
    if ad == 'kocaeli':
        dolgu_say = 0
        for r in roads:
            if r[4] == 1 and r[3] == 0:
                c_pt = r[2].centroid
                if 4640 <= c_pt.x <= 9080 and 400 <= c_pt.y <= 2650:
                    r[3] = 3
                    dolgu_say += 1
        otoyol_hat = [
            (tip, serit, (3 if (tip == 1 and bk == 0 and 4640 <= g.centroid.x <= 9080 and 400 <= g.centroid.y <= 2650) else bk), g)
            for tip, serit, bk, g in otoyol_hat
        ]
        if dolgu_say:
            print(f'O-4 Alikahya/Yıldız Konutları sürekli dolgu seti: {dolgu_say} otoyol parçası yüksek dolgu (b=3) yapıldı')

    # Eksik köprü denetimi: otoyol (O-4/O-7) ile başka bir yol ortak düğüm olmadan kesişiyorsa
    # ve her ikisi de zemin kotundaysa (b==0), yalnız kesişim ±28 m aralığını otomatik b=1 üstgeçit yap
    oto_idx = [i for i, r in enumerate(roads) if r[4] in (1, 2) and r[3] == 0]
    if oto_idx:
        from shapely.ops import substring
        oto_geom = [roads[i][2] for i in oto_idx]
        oto_tree = STRtree(oto_geom)
        yeni_roads = []
        oto_ek_say = 0
        for r in roads:
            if r[4] != 0 or r[3] != 0 or r[0] > 3:
                yeni_roads.append(r)
                continue
            g = r[2]
            hits_s = []
            for j in oto_tree.query(g):
                og = oto_geom[j]
                if not g.crosses(og):
                    continue
                inter = g.intersection(og)
                pts_i = [inter] if inter.geom_type == 'Point' else [q for q in getattr(inter, 'geoms', []) if q.geom_type == 'Point']
                gc, oc = list(g.coords), list(og.coords)
                for pt in pts_i:
                    if not any(math.hypot(pt.x - x, pt.y - y) < 3.0 for x, y in (gc[0], gc[-1], oc[0], oc[-1])):
                        hits_s.append(g.project(pt))
            if not hits_s:
                yeni_roads.append(r)
                continue
            if g.length <= 85.0:
                r[3] = 1
                yeni_roads.append(r)
                oto_ek_say += 1
            else:
                araliklar = sorted((max(0.0, s - 28.0), min(g.length, s + 28.0)) for s in hits_s)
                birl = []
                for a_, b_ in araliklar:
                    if birl and a_ <= birl[-1][1] + 8.0:
                        birl[-1] = (birl[-1][0], max(birl[-1][1], b_))
                    else:
                        birl.append((a_, b_))
                cur = 0.0
                for a_, b_ in birl:
                    if a_ - cur > 3.0:
                        sub = substring(g, cur, a_)
                        if sub.geom_type == 'LineString' and sub.length > 2.0:
                            yeni_roads.append([r[0], r[1], sub, 0, r[4]])
                    sub_b = substring(g, a_, b_)
                    if sub_b.geom_type == 'LineString' and sub_b.length > 4.0:
                        yeni_roads.append([r[0], r[1], sub_b, 1, r[4]])
                        oto_ek_say += 1
                    cur = b_
                if g.length - cur > 3.0:
                    sub = substring(g, cur, g.length)
                    if sub.geom_type == 'LineString' and sub.length > 2.0:
                        yeni_roads.append([r[0], r[1], sub, 0, r[4]])
        roads = yeni_roads
        if oto_ek_say:
            print(f'otoyol eksik üstgeçit denetimi: {oto_ek_say} geçiş otomatik köprüye yükseltildi')

    # Otoyol yön tabelaları (yeşil portal levhalar): kavşakların ~220 m öncesine yerleştir
    otoyol_tabelalar = []
    gor_tab = set()
    # Tekilleştirilmiş kavşak merkezleri
    kav_mer = []
    for kx_, ky_, kad in kavsak_ad:
        kisa = kad.replace('TEM ', '').replace(' 1 Kavşağı', ' Kavşağı').strip()
        if not any(km[2] == kisa and math.hypot(km[0] - kx_, km[1] - ky_) < 900 for km in kav_mer):
            kav_mer.append((kx_, ky_, kisa))
    for tip, serit, b_kod, g in otoyol_hat:
        if tip not in (1, 2) or b_kod not in (0, 3) or g.length < 180:
            continue
        for kx_, ky_, kad in kav_mer:
            pt_k = Point(kx_, ky_)
            if g.distance(pt_k) > 260:
                continue
            s_k = g.project(pt_k)
            s_t = max(40.0, s_k - 160.0)
            q = g.interpolate(s_t)
            q2 = g.interpolate(min(g.length, s_t + 12.0))
            dx, dy = q2.x - q.x, q2.y - q.y
            ana = (kad, int(q.x // 500), int(q.y // 500), 1 if dx >= 0 else -1)
            if ana in gor_tab:
                continue
            gor_tab.add(ana)
            yon_yazi = 'ANKARA · SAKARYA' if dx >= 0 else 'İSTANBUL · GEBZE'
            kod_yazi = 'O-4' if tip == 1 else 'O-7'
            otoyol_tabelalar.append([round(q.x, 1), round(q.y, 1), round(math.degrees(math.atan2(dy, dx)), 1), kod_yazi, kad.upper(), yon_yazi])

    roads = [(r[0], r[1], r[2], r[3]) for r in roads]
    print(f'otoyol: {len(otoyol_hat)} parça, {len(otoyol_giseler)} gişe, {len(otoyol_tunel)} tünel, {len(otoyol_tabelalar)} portal tabela, {len(ustgecit)} yaya üstgeçidi')
    print(f'köprüler: karayolu {sum(1 for r in roads if r[3] in (1, 2))} (katman-2: {sum(1 for r in roads if r[3] == 2)}), dolgu seti {sum(1 for r in roads if r[3] == 3)}, tramvay {sum(1 for q in trams_raw if q[1])}, demiryolu {sum(1 for q in rails_raw if q[1])}')

    # Tramvay durakları (aynı adlı yakın karşılıklı peronları 160 m içinde tekilleştir)
    tram_stops = []
    for e in el:
        if e.get('type') != 'node':
            continue
        t = e.get('tags', {})
        if t.get('railway') == 'tram_stop' or (t.get('public_transport') in ('stop_position', 'platform') and t.get('tram') == 'yes'):
            x, y = P(e)
            if not B.buffer(-40).contains(Point(x, y)):
                continue
            isim = t.get('name') or t.get('name:tr') or 'Tramvay Durağı'
            if any(s[2].lower() == isim.lower() and math.hypot(s[0] - x, s[1] - y) < 160 for s in tram_stops):
                continue
            tram_stops.append([round(x, 1), round(y, 1), isim])

    # suyun üstünden geçen yol/tramvay için alçak dolgu
    dol = set()
    for g in [q[2] for q in roads] + [q[0] for q in trams_raw] + [q[0] for q in rails_raw]:
        for s in np.arange(0, g.length, 8):
            q = g.interpolate(s)
            j, i = min(max(int((Y1 - q.y) / ST), 0), NZ - 2), min(max(int((q.x - X0) / ST), 0), NX - 2)
            if maske[j:j + 2, i:i + 2].any():
                dol |= {(j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)}
    for j, i in dol:
        if maske[j, i]:
            h[j, i] = L[maske[j, i] - 1] + 1.1
            maske[j, i] = 0

    rb = [g.buffer(w / 2 + .5) for _, w, g, _ in roads]
    rb_ana = [g.buffer(max(1.5, w / 2 - .2)) for c, w, g, _ in roads if c <= 2]
    wb = [g.buffer(w / 2 + 1) for w, g in wat]
    rt, rt_ana, wt = STRtree(rb), STRtree(rb_ana) if rb_ana else None, STRtree(wb)

    # Tramvay: cadde içi (tip=0) mı yoksa ayrı güzergâh (tip=1) mı?
    trams = []
    tb = []
    for g, br, t in trams_raw:
        # Hat boyunca noktaların yol tamponuyla kesişim oranına bak
        orneks = [g.interpolate(s) for s in np.linspace(0, g.length, max(3, min(15, int(g.length / 25) + 2)))]
        yolda_say = sum(1 for q in orneks if any(rb[i].contains(q) for i in rt.query(q)))
        tip = 0 if (t.get('embedded_rails') == 'yes' or yolda_say >= len(orneks) * 0.45) else 1
        trams.append((tip, br, g))
        tb.append(g.buffer(2.2))
    for g, _ in rails_raw:
        tb.append(g.buffer(3.2))
    tt = STRtree(tb) if tb else None
    print(f'yol {len(roads)}, dere {len(wat)}, tramvay {len(trams)} ({len(tram_stops)} durak), demiryolu {len(rails_raw)}, dolgu {len(dol)}')

    # yapılar
    bl, bp, kare = [], [], {}

    def ekle(x, y, w, d, r, kat, ca, du, tur=0, gercek=False, ham_poly=None):
        if len(bl) >= en_bina:
            return False
        g = rotate(box(x - w / 2, y - d / 2, x + w / 2, y + d / 2), r)
        if not B.buffer(-60).contains(g) or islak(x, y) or (not gercek and egik(x, y) > .45) or (gercek and egik(x, y) > .65):
            return False
        if any(p.intersects(g) for p in kes_bina):
            return False
        if gercek:
            # Gerçek OSM binaları yaya yolları/site içi servis yolları yüzünden silinmesin;
            # yalnızca binanın gerçek gövdesi ana karayolunun (c<=2) veya derenin üstüne oturuyorsa ele
            cekirdek = (ham_poly if ham_poly is not None else g).buffer(-1.1)
            if not cekirdek.is_empty:
                if rt_ana is not None and any(rb_ana[i].intersects(cekirdek) for i in rt_ana.query(cekirdek)):
                    return False
                if any(wb[i].intersects(cekirdek) for i in wt.query(cekirdek)):
                    return False
                if tt is not None and any(tb[i].intersects(cekirdek) for i in tt.query(cekirdek)):
                    return False
        else:
            if any(rb[i].intersects(g) for i in rt.query(g)) or any(wb[i].intersects(g) for i in wt.query(g)):
                return False
            if tt is not None and any(tb[i].intersects(g) for i in tt.query(g)):
                return False
        i0, j0 = int(x // 80), int(y // 80)
        # Gerçek OSM binalarında bitişik nizama izin ver (yalnızca ciddi üst üste binenleri ele)
        gg = g.buffer(-.75) if gercek else g.buffer(1.4)
        if not gg.is_empty:
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    for q in kare.get((i0 + a, j0 + b), ()):
                        if gercek:
                            if q.intersects(gg) and q.intersection(g).area > min(q.area, g.area) * .35:
                                return False
                        elif q.intersects(gg):
                            return False
        kare.setdefault((i0, j0), []).append(g)
        bp.append(g)
        bl.append([round(x, 1), round(y, 1), round(w, 1), round(d, 1), round(r), kat, CATI.index(ca), DUVAR.index(du), tur])
        return True

    yapi = []
    for t, p in yollar:
        if 'building' in t and len(p) > 3:
            q = Polygon(p)
            if not q.is_valid:
                q = q.buffer(0)
            c = list(q.minimum_rotated_rectangle.exterior.coords) if (not q.is_empty and q.area > 14) else []
            if len(c) == 5:
                a, b = (c[1][0] - c[0][0], c[1][1] - c[0][1]), (c[2][0] - c[1][0], c[2][1] - c[1][1])
                yapi.append((q.centroid.x, q.centroid.y, math.hypot(*a), math.hypot(*b), math.degrees(math.atan2(a[1], a[0])), float(q.area), t, q))

    # Öncelik: önce camiler ve büyük/isimli yapılar, sonra merkeze yakınlık & alan (tüm gerçek OSM binaları alınır)
    def yapi_oncelik(q):
        x, y, w_, d_, _, area, t, _ = q
        cami = t['building'] == 'mosque' or t.get('amenity') == 'place_of_worship'
        if cami:
            return (0, math.hypot(x, y))
        zc, _ = zone_at(x, y)
        buyuk = 1 if (area > 350 or t.get('name')) else 2
        if zc in (3, 4) and area > 180:
            buyuk = 1
        return (buyuk, math.hypot(x, y) * (0.70 if zc >= 2 else 1.10) - min(area, 2500) * 1.5)

    yapi.sort(key=yapi_oncelik)

    for x, y, w_, d_, r, area, t, qpoly in yapi:
        if len(bl) >= en_bina:
            break
        zc, us = zone_at(x, y)
        try:
            kat = int(float(t.get('building:levels', 0)))
        except ValueError:
            kat = 0
        if not kat and 'height' in t:
            try:
                kat = max(1, round(float(str(t['height']).split()[0].replace('m', '')) / 3.1))
            except ValueError:
                kat = 0

        tur, cati_zor, duvar_zor, kat_zor = bina_turu_sec(t, zc, us, area, kat)
        if tur == 7:
            ekle(x, y, max(6, min(w_, 55)), max(6, min(d_, 45)), r, 1, 'flat', 'cream', 7, gercek=True, ham_poly=qpoly)
            continue

        if tur == 0:
            # Köy evi
            k = kat_zor or (sec([1, 2, 2]) if area < 140 else sec([2, 2, 3]))
            ca = sec(['red', 'red', 'blue', 'brown'])
            du = sec(['cream', 'white', 'yellow', 'stone', 'pink'])
            ekle(x, y, max(5, min(w_, 40)), max(5, min(d_, 32)), r, min(k, 4), ca, du, 0, gercek=True, ham_poly=qpoly)
        elif tur == 1:
            # Şehir apartmanı (konut)
            if kat_zor:
                k = kat_zor
            elif zc == 3:
                k = sec([4, 5, 5, 6, 7, 8]) if area > 180 else sec([3, 4, 5])
            else:
                k = sec([2, 3, 3, 4, 5]) if area > 150 else sec([2, 2, 3])
            ca = 'flat' if (k >= 5 or zc == 3 and rnd() < 0.65) else sec(['red', 'brown', 'dark', 'flat'])
            du = sec(['white', 'cream', 'grey', 'white', 'cream', 'yellow', 'pink', 'orange'])
            ekle(x, y, max(6, min(w_, 85)), max(6, min(d_, 65)), r, min(k, 16), ca, du, 4 if k >= 9 else 1, gercek=True, ham_poly=qpoly)
        elif tur == 2:
            # Ticari / AVM / Kamu / Hastane
            ekle(x, y, max(7, min(w_, 160)), max(7, min(d_, 120)), r, min(kat_zor, 14), cati_zor or 'flat', duvar_zor or sec(['white', 'grey', 'cream']), 2, gercek=True, ham_poly=qpoly)
        elif tur == 3:
            # Sanayi / Hangar / Depo
            ekle(x, y, max(7, min(w_, 190)), max(7, min(d_, 140)), r, min(kat_zor, 4), cati_zor or 'flat', duvar_zor or 'grey', 3, gercek=True, ham_poly=qpoly)
        else:
            # Yüksek kule / Rezidans (tur=4)
            ekle(x, y, max(8, min(w_, 70)), max(8, min(d_, 60)), r, min(kat_zor or 10, 22), 'flat', sec(['white', 'grey', 'cream']), 4, gercek=True, ham_poly=qpoly)

    res = [Polygon(p).buffer(0) for t, p in yollar if t.get('landuse') in ('residential', 'commercial', 'retail') and len(p) > 3]
    yer = []
    for e in el:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('place') and t.get('name'):
            x, y = P(e)
            if B.buffer(-80).contains(Point(x, y)) and not islak(x, y):
                pl_t = t['place']
                yer.append([round(x), round(y), t['name'], 'town' if pl_t in ('city', 'town', 'suburb') else 'village'])
                if pl_t in ('village', 'hamlet') and not any(p.distance(Point(x, y)) < 260 for p in res):
                    res.append(Point(x, y).buffer(110))
    res = [q for p in res for q in getattr(p.intersection(B), 'geoms', [p.intersection(B)]) if q.geom_type == 'Polygon' and q.area > 400]
    ur = unary_union(res) if res else Polygon()
    pr = prep(ur)

    # Haritada yapısı çizilmemiş sokaklara bölge sınıfına uygun otomatik dolgu
    for c, w_, g, _ in roads:
        if c in (0, 4, 5) or (not ur.is_empty and not g.intersects(ur)):
            continue
        for yan in (1, -1):
            s = rnd() * 10
            while s < g.length and len(bl) < en_bina:
                q, q0, q2 = g.interpolate(s), g.interpolate(max(0, s - 1)), g.interpolate(min(s + 1, g.length))
                zc, _ = zone_at(q.x, q.y)
                if zc in (0, 5):
                    s += 30
                    continue
                a = math.atan2(q2.y - q0.y, q2.x - q0.x)
                if zc >= 3:
                    W_, D_ = 13 + rnd() * 9, 11 + rnd() * 5
                    o = w_ / 2 + D_ / 2 + 2.5 + rnd() * 4
                    kat_ = sec([4, 5, 5, 6, 7])
                    tur_, ca_, du_ = 1, 'flat' if rnd() < 0.7 else 'red', sec(['white', 'cream', 'grey', 'yellow'])
                    olasilik, adim = 0.55, W_ + 5 + rnd() * 10
                elif zc == 2:
                    W_, D_ = 10 + rnd() * 6, 9 + rnd() * 4
                    o = w_ / 2 + D_ / 2 + 3 + rnd() * 6
                    kat_ = sec([2, 3, 3, 4])
                    tur_, ca_, du_ = 1, sec(['red', 'brown', 'flat']), sec(['white', 'cream', 'grey', 'yellow'])
                    olasilik, adim = 0.45, W_ + 7 + rnd() * 16
                else:
                    W_, D_ = 8 + rnd() * 5, 8 + rnd() * 3
                    o = w_ / 2 + D_ / 2 + 3 + rnd() * 7
                    kat_ = sec([1, 2, 2, 3])
                    tur_, ca_, du_ = 0, sec(['red', 'red', 'blue', 'brown']), sec(['white', 'cream', 'stone', 'yellow'])
                    olasilik, adim = 0.45, W_ + 9 + rnd() * 22
                x, y = q.x - math.sin(a) * o * yan, q.y + math.cos(a) * o * yan
                if rnd() < olasilik and (ur.is_empty or pr.contains(Point(x, y))):
                    ekle(x, y, W_, D_, math.degrees(a), kat_, ca_, du_, tur_)
                s += adim

    tur_say = {k: sum(1 for q in bl if q[8] == k) for k in (0, 1, 2, 3, 4, 7)}
    print(f'yapı {len(bl)} (köy:{tur_say[0]}, apt:{tur_say[1]}, ticari:{tur_say[2]}, sanayi:{tur_say[3]}, kule:{tur_say[4]}, cami:{tur_say[7]}), yerleşim {len(yer)}')

    # ağaçlar: dere boyu, parklar, köy/banliyö içi, orman, yamaçta seyrek (yoğun şehir ve sanayi içine az)
    bt, ag, dolu = STRtree(bp) if bp else None, [], set()

    def agac(x, y, t, s, ara=2):
        k = (int(x // ara), int(y // ara), ara)
        if len(ag) >= en_agac or k in dolu or not (X0 + 5 < x < X1 - 5 and Y0 + 5 < y < Y1 - 5) or islak(x, y):
            return
        q = Point(x, y)
        if any(p.contains(q) for p in kes_agac):
            return
        if any(rb[i].contains(q) for i in rt.query(q)) or any(wb[i].contains(q) for i in wt.query(q)):
            return
        if tt is not None and any(tb[i].contains(q) for i in tt.query(q)):
            return
        if bt is not None and any(bp[i].distance(q) < 1.8 for i in bt.query(q.buffer(1.8))):
            return
        dolu.add(k)
        ag.append((x, y, t, int(s * 50)))

    def sacil(p, m2, tur, k0, ara, en):
        a, b, c, d = p.bounds
        ic = prep(p)
        for _ in range(int(min(p.area / m2, en))):
            x, y = a + rnd() * (c - a), b + rnd() * (d - b)
            if ic.contains(Point(x, y)):
                agac(x, y, sec(tur), k0 + rnd() * .5, ara)

    # Parklar (SEKA Park vb.) — zengin geniş yapraklı şehir ağaçları
    for t, p in yollar:
        if t.get('leisure') in ('park', 'garden') and len(p) > 3:
            for q in getattr(Polygon(p).buffer(0).intersection(B), 'geoms', [Polygon(p).buffer(0).intersection(B)]):
                if q.geom_type == 'Polygon' and q.area > 500:
                    sacil(q, 240, [1, 1, 1, 0, 2, 3], .75, 4, 2500)

    for w_, g in wat:
        s = rnd() * 26
        while s < g.length:
            q, o = g.interpolate(s), (w_ / 2 + 4 + rnd() * 5) * sec([1, -1])
            agac(q.x + o, q.y + o * .6, sec([0, 1, 1, 4]), .7 + rnd() * .5)
            s += 16 + rnd() * 20

    # Yerleşim içi ağaçlar: köy ve banliyöde daha sık, yoğun şehir merkezinde seyrek
    for p in res:
        zc, _ = zone_at(p.centroid.x, p.centroid.y)
        if zc == 4:
            continue
        m2 = 420 if zc <= 1 else 650 if zc == 2 else 1400
        sacil(p, m2, [1, 1, 3, 0, 2], .6, 5, 600)

    for t, p in yollar:
        if (t.get('landuse') == 'forest' or t.get('natural') == 'wood') and len(p) > 3:
            for q in getattr(Polygon(p).buffer(0).intersection(B), 'geoms', [Polygon(p).buffer(0).intersection(B)]):
                if q.geom_type == 'Polygon':
                    sacil(q, 260, [2, 2, 2, 1, 0], .7, 5, 6000)

    for _ in range(22000):
        x, y = X0 + rnd() * 32000, Y0 + rnd() * 18000
        zc, _ = zone_at(x, y)
        if zc in (3, 4):
            continue
        if egik(x, y) > .12 and rnd() < .3 + .5 * math.sin(x * .0021 + 1) * math.sin(y * .0017):
            agac(x, y, 4 if rnd() < .6 else sec([1, 2, 2]), .5 + rnd() * .6, 5)
    print('ağaç', len(ag))

    # otoban çıkışı: haritanın kenarına ulaşan en büyük yol
    aday = []
    for c, w_, g, _ in roads:
        p = list(g.coords)
        for q, n in ((p[0], p[1]), (p[-1], p[-2])):
            if c == 0 and (min(q[0] - X0, X1 - q[0]) < 5 or min(q[1] - Y0, Y1 - q[1]) < 5):
                u = math.hypot(q[0] - n[0], q[1] - n[1]) or 1
                dx, dy = (q[0] - n[0]) / u, (q[1] - n[1]) / u
                aday.append((-w_, math.hypot(q[0], q[1]), [round(q[0] - dx * 90, 1), round(-(q[1] - dy * 90), 1), round(math.atan2(-dx, dy), 2)]))
    if not aday:
        print('UYARI: kenara ulaşan ana yol bulunamadı, liste.js içine cikis:[x,z,açı] yaz')

    kon = np.array([(round(x), round(y)) for x, y, _, _ in ag], '<i2').reshape(-1, 2) if ag else np.zeros((0, 2), '<i2')
    tur_a = np.array([(t, s) for _, _, t, s in ag], 'u1').reshape(-1, 2) if ag else np.zeros((0, 2), 'u1')
    fm = np.zeros((151, 151))
    if 0.0 in L:
        fm[F < .6] = 1
        F = np.where(F < .6, -8, F)
    yer = [q + [round(math.hypot(q[0], q[1]) * 1.3 / 1000, 1)] for q in yer]

    # Önemli yapılar tespiti
    onemli = onemli_yapilari_bul(ad, lat0, lon0, el, P)

    veri = {
        'o': [lat0, lon0], 'L': L or [-500], 'near': fark(h, 10), 'far': fark(F, 5), 'm': paket(maske), 'fm': paket(fm),
        'zone': paket(zone), 'zdim': [ZW, ZH],
        'roads': [[c, w_, b] + cizgi(g) for c, w_, g, b in roads],
        'wat': [[w_] + cizgi(g) for w_, g in wat],
        'trams': [[tip, br] + cizgi(g) for tip, br, g in trams],
        'tram_stops': tram_stops,
        'rails': [[br] + cizgi(g) for g, br in rails_raw],
        'ustgecit': [[ad_] + cizgi(g) for ad_, g in ustgecit],
        'otoyol': {
            'hat': [[tip, serit, bk] + cizgi(g) for tip, serit, bk, g in otoyol_hat],
            'giseler': otoyol_giseler,
            'tuneller': otoyol_tunel,
            'tabelalar': otoyol_tabelalar,
        },
        'b': bl, 'nh': 0,
        'trees': base64.b64encode(zlib.compress(kon.tobytes() + tur_a.tobytes(), 9)).decode(), 'nt': len(ag),
        'res': [[[round(a), round(b)] for a, b in p.simplify(3).exterior.coords] for p in res],
        'cem': [[[round(a), round(b)] for a, b in p] for t, p in yollar if t.get('landuse') == 'cemetery' and len(p) > 3 and B.contains(Polygon(p).buffer(0).centroid)],
        'fields': [],
        'power': [[[round(a, 1), round(b, 1)] for a, b in g.coords] for t, p in yollar if t.get('power') == 'line' for g in parca(p)],
        'places': yer, 'lm': [], 'gol': [], 'cikis': min(aday)[2] if aday else None,
    }
    return veri, zone, maske, trams, tram_stops, yer, onemli


def uydurma(lat0, lon0):
    """İnternetsiz deneme arazisi: tepeler, bir göl, bir ana yol, tramvay ve küçük bir kasaba."""
    XX, YY = np.meshgrid(np.linspace(X0, X1, NX), np.linspace(Y1, Y0, NZ))
    FX, FY = np.meshgrid(UX, UY)
    yuk = lambda x, y: 120 + 60 * np.sin(x / 2600 + 1) * np.cos(y / 2100) + 420 * np.clip((np.abs(y - 1500) - 3500) / 9000, 0, 1) ** 1.4 * (1 + .35 * np.sin(x / 1300) * np.sin(y / 1700))
    kx = 111320 * math.cos(math.radians(lat0))
    G = lambda p: [{'lon': lon0 + x / kx, 'lat': lat0 + y / 111132} for x, y in p]
    W = lambda p, **t: {'type': 'way', 'tags': t, 'geometry': G(p)}
    gol = [(4200 + 700 * math.cos(a / 20 * math.tau), -1400 + 420 * math.sin(a / 20 * math.tau)) for a in range(21)]
    el = [W([(x, 260 * math.sin(x / 3000)) for x in range(X0, X1 + 1, 200)], highway='trunk'), W(gol, natural='water'),
          W([(-900, -700), (900, -700), (900, 900), (-900, 900), (-900, -700)], landuse='residential'),
          W([(-700, 0), (700, 0)], railway='tram'),
          W([(2500, -4500), (2300, -2000), (1800, 300), (1500, 3500), (2200, 7000)], waterway='stream'),
          W([(-3000, 1500), (-1200, 1700), (-1500, 3600), (-3400, 3300), (-3000, 1500)], landuse='forest')]
    for i in range(-4, 5):
        el += [W([(-800, i * 160 + 80), (800, i * 160 + 80)], highway='residential'), W([(i * 190, -620), (i * 190, 780)], highway='residential')]
    for x, y, n, t in ((0, 80, 'Örnek Şehir', 'city'), (9000, 300, 'Uzakköy', 'village'), (-3600, 900, 'Yakınköy', 'village')):
        el.append({'type': 'node', 'tags': {'place': t, 'name': n}, 'lon': G([(x, y)])[0]['lon'], 'lat': G([(x, y)])[0]['lat']})
    return el, yuk(XX, YY), yuk(FX, FY)


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('ad', help='klasör adı: küçük harf, Türkçe karaktersiz')
    a.add_argument('enlem', type=float, nargs='?', default=40.7620)
    a.add_argument('boylam', type=float, nargs='?', default=29.9150)
    a.add_argument('--kaydir-x', type=float, default=0, metavar='KM', help='haritayı doğuya kaydır')
    a.add_argument('--kaydir-y', type=float, default=0, metavar='KM', help='haritayı kuzeye kaydır')
    a.add_argument('--bina', type=int, default=45000, help='en çok yapı (büyük şehirler için 40000-50000 idealdir)')
    a.add_argument('--agac', type=int, default=45000, help='en çok ağaç')
    a.add_argument('--uydu-z', type=int, default=13, help='uydu karosu yakınlaştırma düzeyi (13 önerilir, 14 daha ayrıntılı)')
    a.add_argument('--uydu-yok', action='store_true', help='uydu indirmeden yalnızca OSM ile sınıflandır')
    a.add_argument('--bos', action='store_true', help='internetsiz uydurma arazi')
    s = a.parse_args()
    if not s.ad.isascii() or not s.ad.isalnum() or s.ad != s.ad.lower():
        sys.exit('Ad yalnızca küçük harf ve rakam olsun, örneğin kocaeli')
    sat_hi = None
    if s.bos:
        lat, lon = s.enlem, s.boylam
        el, R, F = uydurma(lat, lon)
    else:
        kx = 111320 * math.cos(math.radians(s.enlem))
        lat, lon = s.enlem + s.kaydir_y * 1000 / 111132, s.boylam + s.kaydir_x * 1000 / kx
        LO, LA = lambda x: lon + x / kx, lambda y: lat + y / 111132
        XX, YY = np.meshgrid(np.linspace(X0, X1, NX), np.linspace(Y1, Y0, NZ))
        FX, FY = np.meshgrid(UX, UY)
        R = yukseklik(LA(YY), LO(XX), 12, s.ad)
        F = yukseklik(LA(FY), LO(FX), 9, s.ad)
        if not s.uydu_yok:
            sat_hi = uydu_mozaik(lat, lon, ONB, s.ad, z=s.uydu_z)
        print('OpenStreetMap indiriliyor, birkaç dakika sürebilir...')
        el = osm(LA(Y0), LA(Y1), LO(X1), LO(X0), s.ad)
    d, zone, maske, trams, tram_stops, yer, onemli = yap(s.ad, round(lat, 6), round(lon, 6), el, R, F, s.bina, s.agac, sat_hi=sat_hi)
    hd = os.path.join(KOK, 'bolgeler', s.ad)
    os.makedirs(hd, exist_ok=True)
    yol = os.path.join(hd, 'harita.json')
    json.dump(d, open(yol, 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
    onizleme_kaydet(os.path.join(hd, 'analiz_onizleme.png'), sat_hi, zone, maske, trams=trams, yerler=yer, onemli=onemli)
    rapor_yaz(hd, s.ad, onemli, len(trams), len(tram_stops))
    print(f'{os.path.relpath(yol, KOK)} yazıldı, {os.path.getsize(yol) / 1e6:.1f} MB, çıkış {d["cikis"]}')
    print('Şimdi bolgeler/liste.js içine bu bölgeyi ekle.')
