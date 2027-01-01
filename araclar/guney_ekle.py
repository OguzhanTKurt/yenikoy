#!/usr/bin/env python3
"""Kocaeli haritasını güneye 2 km uzatır (y -9000..-7000) ve KOSTÜ çevresini (1500 m) sıklaştırır.

    python3 araclar/guney_ekle.py [önbellek klasörü] [işyeri/yol listesi klasörü]

Bütün bölge yeniden üretilmez: bolge_yap.py'nin işlevleri yalnız güney penceresinde çalışır,
sonuç eldeki harita.json'un sonuna eklenir. Eski kayıtlar değişmez (kampüs düzlemesi, kampüs
alanındaki kayıtlar ve KOSTÜ çevresinin bölge sınıfı dışında). Yalnız 18 km'lik haritada bir kez çalışır.
Veri: OpenStreetMap (ODbL), AWS Terrain Tiles, Esri World Imagery.
"""
import base64, json, math, os, random, sys, urllib.parse, zlib
import numpy as np
import shapely
from scipy import ndimage as nd
from shapely.affinity import rotate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.strtree import STRtree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bolge_yap as BY
import uydu_analiz as UA

LAT0, LON0 = 40.7620, 29.9150
ONB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BY.KOK, 'araclar', 'onbellek')
LISTE = sys.argv[2] if len(sys.argv) > 2 else ONB
YOLDOSYA = os.path.join(BY.KOK, 'bolgeler', 'kocaeli', 'harita.json')
X0, X1, ST, NX = BY.X0, BY.X1, BY.ST, BY.NX
ESKI_Y, YENI_Y, UST = -7000, -9000, -6500          # eski sınır, yeni sınır, pencerenin kuzey ucu
MX, MY, R_KOSTU = -2600, -7030, 1500               # KOSTÜ (y kuzey = -z)
KAMPUS = box(-2664, -7078, -2552, -6922)
FIKA = box(-2545, -7050, -2519, -7010)
BOS = [KAMPUS, FIKA]
SERIT = box(X0, YENI_Y, X1, ESKI_Y)
DAIRE = Point(MX, MY).buffer(R_KOSTU, 64)
rnd = random.Random('kostu').random
sec = random.Random('kostus').choice

d = json.load(open(YOLDOSYA, encoding='utf8'))
assert d['zdim'] == [512, 288], 'harita zaten uzatılmış'
kx = 111320 * math.cos(math.radians(LAT0))
P = lambda q: ((q['lon'] - LON0) * kx, (q['lat'] - LAT0) * 111132)
LL = lambda x, y: (LAT0 + y / 111132, LON0 + x / kx)


def coz(s, n):
    return np.frombuffer(zlib.decompress(base64.b64decode(s)), 'u1') if n is None else np.cumsum(np.frombuffer(zlib.decompress(base64.b64decode(s)), '<i2').reshape(-1, n).astype(np.int64), axis=1)


def yol_coz(r, bas):
    return np.cumsum(np.array(r[bas:]).reshape(-1, 2), axis=0) / 10


# ---------------------------------------------------------------- pencere: üreteç yalnız güneyde
BY.ONB = ONB
BY.Y0, BY.Y1, BY.NZ = YENI_Y, UST, int((UST - YENI_Y) / ST) + 1
BY.B = box(X0, YENI_Y, X1, UST)
BY.parca.__defaults__ = (BY.B,)                    # varsayılan alan tanım anında bağlanır
BY.ZH = UA.ZH = (UST - YENI_Y) * 16 // 1000        # 62,5 m hücre
UA.Y0, UA.Y1 = YENI_Y, UST
XX, YY = np.meshgrid(np.linspace(X0, X1, NX), np.linspace(UST, YENI_Y, BY.NZ))
R = BY.yukseklik(LL(XX, YY)[0], LL(XX, YY)[1], 12, 'guney')
sat = UA.uydu_mozaik(LAT0, LON0, ONB, 'guney', z=14)
sat = nd.zoom(sat, (BY.ZH * 4 / sat.shape[0], 1, 1), order=1)
(g, b), (k, dd) = LL(X0, -9150), LL(X1, -5400)
el = BY.osm(g, k, dd, b, 'guney')
veri, zone, maske = BY.yap('guney', LAT0, LON0, el, R, np.full((151, 151), 50.0), 60000, 7000)[:3]

# ---------------------------------------------------------------- kot, su, bölge
NZ0, ek_satir = 577, 64
J0 = int((UST - ESKI_Y) / ST)                       # pencerede eski sınır satırı
h_eski = coz(d['near'], NX) / 10
h_pen = coz(veri['near'], NX) / 10
fark0 = h_eski[-1] - h_pen[J0]
print('sınır satırı kot farkı: ort %.2f  en çok %.2f m' % (np.abs(fark0).mean(), np.abs(fark0).max()))
yeni = h_pen[J0 + 1:J0 + 1 + ek_satir].copy()
for s in range(8):
    yeni[s] += fark0 * (1 - (s + 1) / 9)
kaba = np.abs(np.linspace(X0, X1, NX) - MX) > 1800    # uzak sütunlarda yarım metre yeter (dosya boyu)
yeni[8:, kaba] = np.round(yeni[8:, kaba] * 2) / 2
h = np.vstack([h_eski, yeni])
assert h.shape == (NZ0 + ek_satir, NX)

# kampüs tek kot: dikdörtgeni örten hücrelerin bütün köşeleri (z = -y, Z0 = -11000)
i0, i1 = int((-2664 - X0) // ST), int(math.ceil((-2552 - X0) / ST))
j0, j1 = int((6922 + 11000) // ST), int(math.ceil((7078 + 11000) / ST))
parca_h = h[j0:j1 + 1, i0:i1 + 1]
kampus_kot = round(float(parca_h.mean()), 1)
print('kampüs kotu %.1f m; düzlemeden önce %.2f..%.2f (köşeler), eski satırlarda değişen köşe %d' %
      (kampus_kot, parca_h.min(), parca_h.max(), (np.abs(h[j0:min(j1 + 1, NZ0), i0:i1 + 1] - kampus_kot) > .05).sum()))
h[j0:j1 + 1, i0:i1 + 1] = kampus_kot

m_eski = coz(d['m'], None).reshape(NZ0, NX)
m_pen = zlib.decompress(base64.b64decode(veri['m']))
m_pen = np.frombuffer(m_pen, 'u1').reshape(BY.NZ, NX)[J0 + 1:J0 + 1 + ek_satir].copy()
L = list(d['L'])
for no in np.unique(m_pen[m_pen > 0]):
    L.append(veri['L'][no - 1])
    m_pen[m_pen == no] = len(L)
z_eski = coz(d['zone'], None).reshape(288, 512)
z_yeni = zone[(UST - ESKI_Y) * 16 // 1000:][:32]
assert z_yeni.shape == (32, 512)


# ---------------------------------------------------------------- yollar
# kampüsü çevreleyen sokaklar (Bizim Sk. alanın içine taşar) gerçek yerinde kalsın: araç yolları yalnız çekirdekten kesilir
CEKIRDEK = box(-2655, -7076, -2576, -6925)


def bos_kes(g, sinif):
    for p in BOS if sinif >= 5 else [CEKIRDEK]:
        g = g.difference(p)
    return [q for q in ([g] if g.geom_type == 'LineString' else getattr(g, 'geoms', [])) if q.geom_type == 'LineString' and q.length > 2]


eski_yol = [(r[0], r[1], LineString(yol_coz(r, 3))) for r in d['roads'] if len(r) > 6]
uclar = [tuple(p) for _, _, g in eski_yol for p in (g.coords[0], g.coords[-1]) if abs(p[1] - ESKI_Y) < .3]
bagli, yeni_yol, yeni_ham, acik = set(), [], [], 0
for r in veri['roads']:
    for g in BY.parca(list(map(tuple, yol_coz(r, 3))), SERIT):
        if r[0] == 5 and not g.intersects(DAIRE):       # uzaktaki patikalar dosyayı büyütmesin
            continue
        for q in bos_kes(g, r[0]):
            c = list(q.coords)
            for u in (0, -1):
                if abs(c[u][1] - ESKI_Y) < .3:
                    yakin = min(uclar, key=lambda p: math.dist(p, c[u]), default=None)
                    if yakin and math.dist(yakin, c[u]) < 8:
                        c[u] = yakin
                        bagli.add(yakin)
                    else:
                        acik += 1
            q = LineString(c)
            if not q.intersects(DAIRE):                 # uzakta 2 m sadeleştirme yeter (uçlar korunur)
                q = q.simplify(3.5 if r[0] >= 4 else 2)
            yeni_yol.append([r[0], r[1], r[2]] + BY.cizgi(q))
            yeni_ham.append((r[0], r[1], q))
print('yeni yol %d (köprü %d); sınırda %d eski uçtan %d tanesi bağlandı, karşılıksız yeni uç %d' %
      (len(yeni_yol), sum(1 for r in yeni_yol if r[2]), len(set(uclar)), len(bagli), acik))

serit_cizgi = lambda liste, bas: [r[:bas] + BY.cizgi(q) for r in liste for q in BY.parca(list(map(tuple, yol_coz(r, bas))), SERIT)]
wat = serit_cizgi(veri['wat'], 1)
rails = serit_cizgi(veri['rails'], 1)
ustgecit = serit_cizgi(veri['ustgecit'], 1)
trams = serit_cizgi(veri['trams'], 2)
kirp = lambda halka: [[[round(a), round(b)] for a, b in q.exterior.coords]
                      for p in [Polygon(halka).buffer(0).intersection(SERIT)]
                      for q in getattr(p, 'geoms', [p]) if q.geom_type == 'Polygon' and q.area > 400] if len(halka) > 3 else []
res = [[[round(a), round(b)] for a, b in Polygon(q).simplify(12).exterior.coords] for h_ in veri['res'] for q in kirp(h_)]
cem = [h_ for h_ in veri['cem'] if h_ and h_[0][1] < ESKI_Y]
power = [[[round(a, 1), round(b, 1)] for a, b in q.coords] for p in veri['power'] for q in BY.parca(p, SERIT)]
places = [q for q in veri['places'] if q[1] < ESKI_Y]

# ---------------------------------------------------------------- KOSTÜ çevresinin uydu görüntüsü (~0,45 m)
from PIL import Image
PX = .6
W = int(2 * R_KOSTU / PX)
sx, sy = np.meshgrid(MX - R_KOSTU + (np.arange(W) + .5) * PX, MY + R_KOSTU - (np.arange(W) + .5) * PX)
la, lo = LL(sx, sy)
tx, ty = UA._latlon_to_tile_px(la, lo, 18)
a0, a1, c0, c1 = int(tx.min() // 256), int(tx.max() // 256), int(ty.min() // 256), int(ty.max() // 256)
M = np.zeros(((c1 - c0 + 1) * 256, (a1 - a0 + 1) * 256, 3), 'u1')
from concurrent.futures import ThreadPoolExecutor
def karo(t):
    yol = os.path.join(ONB, 'guney', 'uydu18', f'{t[0]}-{t[1]}.jpg')
    return t, UA._indir_karo(yol, UA.ESRI_URL.format(z=18, x=t[0], y=t[1]))
with ThreadPoolExecutor(8) as havuz:
    for (x, y), yol in havuz.map(karo, [(x, y) for x in range(a0, a1 + 1) for y in range(c0, c1 + 1)]):
        if yol:
            M[(y - c0) * 256:(y - c0 + 1) * 256, (x - a0) * 256:(x - a0 + 1) * 256] = np.asarray(Image.open(yol).convert('RGB'))
S = np.stack([nd.map_coordinates(M[..., c], [ty - c0 * 256 - .5, tx - a0 * 256 - .5], order=1) for c in range(3)], -1).astype(np.float32) / 255
del M, tx, ty, sx, sy, la, lo
r_, g_, b_ = S[..., 0], S[..., 1], S[..., 2]
lum = .299 * r_ + .587 * g_ + .114 * b_
yesil = (g_ > r_ * 1.03) & (g_ > b_ * .98)
kiremit = (r_ > g_ * 1.16) & (r_ > b_ * 1.22) & (r_ > .28)
piks = lambda x, y: (int((MY + R_KOSTU - y) / PX), int((x - MX + R_KOSTU) / PX))


def oran(mask, x, y, r):
    j, i = piks(x, y)
    n = int(r / PX)
    a = mask[max(0, j - n):j + n + 1, max(0, i - n):i + n + 1]
    return float(a.mean()) if a.size else 0.


# ---------------------------------------------------------------- binalar
tum_yol = eski_yol + yeni_ham
rg = [g.buffer(w / 2 + .3) for c, w, g in tum_yol if c <= 3]
rg_ana = [g.buffer(max(1.5, w / 2 - .2)) for c, w, g in tum_yol if c <= 2]
rt, rt_ana = STRtree(rg), STRtree(rg_ana)
sular = [LineString(yol_coz(r, 1)).buffer(r[0] / 2 + 1) for r in d['wat'] + wat]
st_ = STRtree(sular)
deg = lambda agac, liste, p: any(liste[i].intersects(p) for i in agac.query(p))
dik = lambda x, y, w, dh, a: rotate(box(x - w / 2, y - dh / 2, x + w / 2, y + dh / 2), a, origin=(x, y))
kare, bl = {}, []


def kayit(g):
    c = g.centroid
    kare.setdefault((int(c.x // 100), int(c.y // 100)), []).append(g)


def komsu(g):
    c = g.centroid
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            yield from kare.get((int(c.x // 100) + a, int(c.y // 100) + b), ())


kampus_bina = [q for q in d['b'] if abs(q[0] - MX) < 150 and dik(q[0], q[1], q[2], q[3], q[4]).intersection(KAMPUS).area > 4]
eski_b = [q for q in d['b'] if q not in kampus_bina]
for q in eski_b:
    kayit(dik(q[0], q[1], q[2], q[3], q[4]))
print('kampüs alanından çıkarılan eski bina:', [(q[0], q[1], q[2], q[3]) for q in kampus_bina])


def ekle(x, y, w, dh, a, kat, ca, du, tur, bosluk=None, gercek=False):
    p = dik(x, y, w, dh, a)
    if not (X0 + 60 < x < X1 - 60 and YENI_Y + 60 < y) or any(p.intersects(q) for q in BOS) or deg(st_, sular, p):
        return False
    if gercek:
        c = p.buffer(-1.1)
        if c.is_empty or deg(rt_ana, rg_ana, c):
            return False
        for q in komsu(p):
            if q.intersects(p) and q.intersection(p).area > min(q.area, p.area) * .3:
                return False
    else:
        if deg(rt, rg, p):
            return False
        gg = p.buffer(bosluk)
        if any(q.intersects(gg) for q in komsu(p)):
            return False
    kayit(p)
    bl.append([round(x, 1), round(y, 1), round(w, 1), round(dh, 1), round(a), kat, BY.CATI.index(ca), BY.DUVAR.index(du), tur])
    return True


def ev_boya():
    return sec(['red', 'red', 'red', 'brown', 'dark']), sec(['white', 'cream', 'white', 'yellow', 'pink', 'grey'])


def osm_bina(alan):
    n = 0
    for e in el:
        t = e.get('tags', {})
        if e['type'] != 'way' or 'building' not in t or len(e.get('geometry') or []) < 4:
            continue
        q = Polygon([P(p) for p in e['geometry']]).buffer(0)
        if q.geom_type != 'Polygon' or q.area <= (14 if alan is DAIRE else 60) or not alan.contains(q.centroid):
            continue
        mr = q.minimum_rotated_rectangle
        c = list(mr.exterior.coords)
        w, dh = math.dist(c[0], c[1]), math.dist(c[1], c[2])
        a = math.degrees(math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]))
        dolu = q.area / mr.area
        if dolu < .7:                                # L ve U planlar dikdörtgende şişmesin
            w, dh = w * math.sqrt(dolu / .8), dh * math.sqrt(dolu / .8)
        x, y = mr.centroid.x, mr.centroid.y
        try:
            kat = int(float(t.get('building:levels', 0)))
        except ValueError:
            kat = 0
        tur, cz, dz, kz = BY.bina_turu_sec(t, 2, 0, q.area, kat)
        if tur == 1 and not kat and q.area < 260:     # etiketsiz küçük konut: villa
            kz, cz, dz = sec([2, 2, 3]), *ev_boya()
        if tur == 1:
            kz = kz or (sec([3, 4, 5]) if q.area > 260 else 3)
            cz = cz or ('flat' if kz >= 6 else sec(['red', 'red', 'brown', 'flat']))
            dz = dz or sec(['white', 'cream', 'grey', 'yellow', 'pink'])
            tur = 4 if kz >= 9 else 1
        elif tur == 0:
            kz = kz or sec([2, 2, 3])
            cz, dz = cz or ev_boya()[0], dz or ev_boya()[1]
        elif tur == 7:
            w, dh, kz = max(6, w), max(6, dh), 1
        n += ekle(x, y, max(4, w), max(4, dh), a, min(kz or 2, 16), cz or 'flat', dz or 'grey', tur, gercek=True)
    return n


n_osm = osm_bina(DAIRE)
n_osm_dis = osm_bina(SERIT.difference(DAIRE))

# uydu: kiremit çatılar
m = nd.binary_opening(kiremit, iterations=2)
etiket, _ = nd.label(m)
n_uydu = 0
for no, dil in enumerate(nd.find_objects(etiket), 1):
    jj, ii = np.nonzero(etiket[dil] == no)
    alan = len(jj) * PX * PX
    if not 55 <= alan <= 900:
        continue
    x = MX - R_KOSTU + (ii + dil[1].start + .5) * PX
    y = MY + R_KOSTU - (jj + dil[0].start + .5) * PX
    cx, cy = x.mean(), y.mean()
    if math.hypot(cx - MX, cy - MY) > R_KOSTU:
        continue
    mr = shapely.MultiPoint(np.c_[x, y]).minimum_rotated_rectangle
    c = list(mr.exterior.coords)
    w, dh = math.dist(c[0], c[1]) + PX, math.dist(c[1], c[2]) + PX
    if min(w, dh) < 6 or max(w, dh) > 45 or alan / (w * dh) < .55:
        continue
    a = math.degrees(math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]))
    cxx, cyy = mr.centroid.x, mr.centroid.y
    arg = (sec([2, 2, 3]), 'red', sec(['white', 'cream', 'yellow', 'pink']), 0)
    n_uydu += ekle(cxx, cyy, w, dh, a, *arg, bosluk=.3) or ekle(cxx, cyy, w - 1.6, dh - 1.6, a, *arg, bosluk=.1)

# parsel villaları (uydurma): sokak boyunca, uyduda yeşil olmayan ve dokulu (yapılı) boş yere
ortha = nd.uniform_filter(lum, 7)
yapili = np.sqrt(np.maximum(0, nd.uniform_filter(lum * lum, 7) - ortha * ortha)) > .07
n_villa = 0
for c, wy, g in tum_yol:
    if c not in (1, 2, 3) or not g.intersects(DAIRE):
        continue
    for yan in (1, -1):
        s = 6 + rnd() * 8
        while s < g.length:
            q, q0, q2 = g.interpolate(s), g.interpolate(max(0, s - 2)), g.interpolate(min(g.length, s + 2))
            a = math.atan2(q2.y - q0.y, q2.x - q0.x)
            w, dh = 10 + rnd() * 4, 9 + rnd() * 3
            o = wy / 2 + dh / 2 + 2.5 + rnd() * 2
            x, y = q.x - math.sin(a) * o * yan, q.y + math.cos(a) * o * yan
            if math.hypot(x - MX, y - MY) < R_KOSTU - 10 and oran(yesil, x, y, 6) < .2 and oran(yapili, x, y, 5) > .35 and \
                    ekle(x, y, w, dh, math.degrees(a), sec([2, 3, 3]), 'red', sec(['white', 'cream', 'yellow', 'pink']), 0, bosluk=2.5):
                n_villa += 1
                s += w + 4
            else:
                s += 7
print('bina: KOSTÜ OSM %d, şerit OSM %d, uydu çatısından %d, uydurma villa %d' % (n_osm, n_osm_dis, n_uydu, n_villa))

# ---------------------------------------------------------------- ağaçlar
tum_b = eski_b + bl
bp = [dik(q[0], q[1], q[2], q[3], q[4]) for q in tum_b if q[1] < -5300]
bt = STRtree(bp)
agaclar = []


def agac_uygun(x, y):
    p = Point(x, y)
    return not any(q.distance(p) < 1 for q in BOS) and not deg(rt, rg, p) and not deg(st_, sular, p) and \
        not any(bp[i].distance(p) < 1.8 for i in bt.query(p.buffer(1.8)))


# KOSTÜ: uydudaki ağaç tepeleri (koyu, dokulu yeşil)
ort = nd.uniform_filter(lum, 7)
sap = np.sqrt(np.maximum(0, nd.uniform_filter(lum * lum, 7) - ort * ort))
tepe = yesil & (lum < .36) & (sap > .035)
aday = []
for x in np.arange(MX - R_KOSTU, MX + R_KOSTU, 8.0):
    for y in np.arange(MY - R_KOSTU, MY + R_KOSTU, 8.0):
        xx, yy = x + rnd() * 6, y + rnd() * 6
        if math.hypot(xx - MX, yy - MY) < R_KOSTU and oran(tepe, xx, yy, 2.5) > .4:
            aday.append((xx, yy))
random.Random(7).shuffle(aday)
for x, y in aday:
    if len(agaclar) >= 3200:
        break
    if agac_uygun(x, y):
        agaclar.append((round(x), round(y), sec([1, 1, 3, 0, 2]), int((.6 + rnd() * .5) * 50)))
n_ag_uydu = len(agaclar)
# şeridin geri kalanı: üretecin ağaçları (tepeler)
u = zlib.decompress(base64.b64decode(veri['trees']))
kon = np.frombuffer(u[:veri['nt'] * 4], '<i2').reshape(-1, 2)
tur = np.frombuffer(u[veri['nt'] * 4:], 'u1').reshape(-1, 2)
secim = [i for i in range(veri['nt']) if kon[i, 1] < ESKI_Y and math.hypot(kon[i, 0] - MX, kon[i, 1] - MY) > R_KOSTU]
random.Random(8).shuffle(secim)
for i in sorted(secim[:1500]):
    if agac_uygun(float(kon[i, 0]), float(kon[i, 1])):
        agaclar.append((int(kon[i, 0]), int(kon[i, 1]), int(tur[i, 0]), int(tur[i, 1])))
print('ağaç: uydudan %d, üreteçten %d' % (n_ag_uydu, len(agaclar) - n_ag_uydu))

# KOSTÜ çevresinde evli hücreler kentsel sayılır (kırsal sayılınca sokaklar stabilize çiziliyor); yalnız görünüş
z_tum = np.vstack([z_eski, z_yeni])
say = np.zeros(z_tum.shape)
for q in tum_b:
    i, j = int((q[0] - X0) // 62.5), int((11000 - q[1]) // 62.5)
    if 0 <= i < 512 and 0 <= j < 320:
        say[j, i] += 1
say = nd.uniform_filter(say, 3, mode='constant') * 9
cx, cy = np.meshgrid(X0 + (np.arange(512) + .5) * 62.5, 11000 - (np.arange(320) + .5) * 62.5)
kent = (np.hypot(cx - MX, cy - MY) < R_KOSTU) & (say >= 3) & (z_tum < 2)
print('kentsel yapılan hücre: %d (eski satırlarda %d)' % (kent.sum(), kent[:288].sum()))
z_tum[kent] = 2

# ---------------------------------------------------------------- birleştir
u = zlib.decompress(base64.b64decode(d['trees']))
n = d['nt']
kon = np.frombuffer(u[:n * 4], '<i2').reshape(-1, 2)
tur = np.frombuffer(u[n * 4:], 'u1').reshape(-1, 2)
x, y = kon[:, 0].astype(int), kon[:, 1].astype(int)
kalsin = ~(((x >= -2664) & (x <= -2552) & (y >= -7078) & (y <= -6922)) | ((x >= -2545) & (x <= -2519) & (y >= -7050) & (y <= -7010)))
print('kampüs alanından çıkarılan eski ağaç:', int((~kalsin).sum()))
kon = np.vstack([kon[kalsin], np.array([a[:2] for a in agaclar], '<i2')]).astype('<i2')
tur = np.vstack([tur[kalsin], np.array([a[2:] for a in agaclar], 'u1')]).astype('u1')
d.update(
    L=L, near=BY.fark(h, 10), m=BY.paket(np.vstack([m_eski, m_pen])), zone=BY.paket(z_tum), zdim=[512, 320],
    roads=d['roads'] + yeni_yol, wat=d['wat'] + wat, rails=d['rails'] + rails, trams=d['trams'] + trams, ustgecit=d['ustgecit'] + ustgecit,
    b=eski_b + bl, trees=base64.b64encode(zlib.compress(kon.tobytes() + tur.tobytes(), 9)).decode(), nt=len(kon),
    res=d['res'] + res, cem=d['cem'] + cem, power=d['power'] + power, places=d['places'] + places)
print('eklenen: dere %d, demiryolu %d, tramvay %d, üstgeçit %d, yerleşim alanı %d, hat %d, yer adı %s' %
      (len(wat), len(rails), len(trams), len(ustgecit), len(res), len(power), [p[2] for p in places]))
json.dump(d, open(YOLDOSYA, 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)

# ---------------------------------------------------------------- işyerleri ve yol adları (sonraki iş için; oyun koordinatı)
os.makedirs(LISTE, exist_ok=True)
(g, b), (k, dd) = LL(MX - R_KOSTU, MY - R_KOSTU), LL(MX + R_KOSTU, MY + R_KOSTU)
q = f'[out:json][timeout:200][bbox:{g:.5f},{b:.5f},{k:.5f},{dd:.5f}];(nwr[shop];nwr[amenity~"^(cafe|restaurant|fast_food|school|kindergarten|university|college|place_of_worship|marketplace|pharmacy|bank|hospital|clinic|fuel|bakery|townhall|community_centre|library|police|post_office)$"];);out center tags;'
isl = json.loads(BY.indir('guney/isyeri.json', BY.OVERPASS_URLS[0], urllib.parse.urlencode({'data': q}).encode(), BY.OVERPASS_URLS[1:]))['elements']
cik = []
for e in isl:
    c = e.get('center') or e
    x, y = P(c)
    t = e['tags']
    if math.hypot(x - MX, y - MY) <= R_KOSTU:
        cik.append({'ad': t.get('name', ''), 'tur': t.get('shop') and 'shop=' + t['shop'] or 'amenity=' + t.get('amenity', ''), 'x': round(x, 1), 'z': round(-y, 1)})
json.dump(cik, open(os.path.join(LISTE, 'isyerleri.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=0)
yadlar = []
for e in el:
    t = e.get('tags', {})
    if e['type'] == 'way' and t.get('highway') and t.get('name') and e.get('geometry'):
        p = [P(q) for q in e['geometry']]
        if LineString(p).intersects(DAIRE):
            yadlar.append({'ad': t['name'], 'noktalar': [[round(a, 1), round(-b, 1)] for a, b in p]})
# sorgu -5400'e kadar indirildiğinden 1500 m'lik daire adların tamamını kapsar
json.dump(yadlar, open(os.path.join(LISTE, 'yollar.json'), 'w', encoding='utf8'), ensure_ascii=False)
print('işyeri %d, adlı yol parçası %d' % (len(cik), len(yadlar)))
