#!/usr/bin/env python3
"""KOSTÜ çevresi ve güney şeridi için yeşillik: zemin ızgarası (harita.json: orman) ve dağ yamacında sık ağaç.

    python3 araclar/orman_ekle.py [önbellek klasörü]

guney_ekle.py'den sonra bir kez çalışır (aynı önbelleği kullanır). Ağaçlar listenin sonuna eklenir.
Yeşillik Esri World Imagery uydu görüntüsünden ve OpenStreetMap orman alanlarından okunur.
"""
import base64, json, math, os, random, sys, zlib
import numpy as np
from scipy import ndimage as nd
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bolge_yap as BY
import uydu_analiz as UA

LAT0, LON0 = 40.7620, 29.9150
ONB = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BY.KOK, 'araclar', 'onbellek')
YOL = os.path.join(BY.KOK, 'bolgeler', 'kocaeli', 'harita.json')
X0, X1, ST = -7000, 25000, 31.25
Z0, Z1 = 5500, 9000                                   # ızgaranın oyun z aralığı (y = -z)
MX, MZ, EK_EN_COK = -2600, 7030, 18000          # bahçe ağaçları dahil
KAMPUS = box(-2664, 6922, -2552, 7078)                # bu dosyada geometri oyun koordinatında (x, z)
FIKA = box(-2545, 7010, -2519, 7050)

d = json.load(open(YOL, encoding='utf8'))
assert 'orman' not in d and d['zdim'] == [512, 320]
kx = 111320 * math.cos(math.radians(LAT0))
P = lambda q: ((q['lon'] - LON0) * kx, -(q['lat'] - LAT0) * 111132)

# ---------------------------------------------------------------- yeşil ızgarası (~7,8 m örnek)
UA.Y0, UA.Y1 = -Z1, -Z0
sat = UA.uydu_mozaik(LAT0, LON0, ONB, 'orman', z=15)
W, H = int((X1 - X0) / ST), int((Z1 - Z0) / ST)
sat = np.stack([nd.zoom(sat[..., c], (H * 4 / sat.shape[0], W * 4 / sat.shape[1]), order=1) for c in range(3)], -1)
r, g, b = sat[..., 0], sat[..., 1], sat[..., 2]
lum = .299 * r + .587 * g + .114 * b
yesil = ((g > r * 1.02) & (g > b * .97) & (lum < .45)).astype(float)
el = json.load(open(os.path.join(ONB, 'guney', 'osm_v2.json'), encoding='utf8'))['elements']
orman = []
for e in el:
    t = e.get('tags', {})
    if e['type'] == 'way' and (t.get('landuse') == 'forest' or t.get('natural') == 'wood') and len(e.get('geometry') or []) > 3:
        orman.append(Polygon([P(q) for q in e['geometry']]).buffer(0))
gx, gz = np.meshgrid(X0 + (np.arange(W * 4) + .5) * ST / 4, Z0 + (np.arange(H * 4) + .5) * ST / 4)
if orman:
    yesil = np.maximum(yesil, shapely.contains_xy(unary_union(orman), gx, gz) * .9)
kare = yesil.reshape(H, 4, W, 4).mean(axis=(1, 3))
kare = nd.gaussian_filter(kare, .7)
cx, cz = np.meshgrid(X0 + (np.arange(W) + .5) * ST, Z0 + (np.arange(H) + .5) * ST)
sm = lambda a, b_, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b_ - a), 0, 1))
agirlik = np.maximum(sm(6700, 7300, cz), 1 - sm(1600, 2000, np.hypot(cx - MX, cz - MZ)))
deger = np.clip((kare - .1) / .55, 0, 1) * agirlik
# bahçe: KOSTÜ çevresinde villa/az katlı ev olan hücreler çim yeşili (apartman hücreleri kaplama kalır)
villa = [q for q in d['b'] if q[8] in (0, 1) and q[5] <= 3 and q[2] * q[3] < 320 and math.hypot(q[0] - MX, -q[1] - MZ) < 1500]
az, cok = np.zeros((H, W)), np.zeros((H, W))
for q in d['b']:
    i, j = int((q[0] - X0) // ST), int((-q[1] - Z0) // ST)
    if 0 <= i < W and 0 <= j < H and q[5] >= 4:
        cok[j, i] += 1
for q in villa:
    i, j = int((q[0] - X0) // ST), int((-q[1] - Z0) // ST)
    az[j, i] = 1
bahce = nd.gaussian_filter(nd.maximum_filter(az, 3) * (cok == 0), .6) * (1 - sm(1350, 1550, np.hypot(cx - MX, cz - MZ)))
deger = np.maximum(deger, bahce * .55)
deger = (np.round(deger * 12) * 255 // 12).astype('u1')
print('orman ızgarası %dx%d, dolu hücre %d, tam orman %d' % (W, H, (deger > 0).sum(), (deger > 230).sum()))
d['orman'] = {'z0': Z0, 'w': W, 'h': H, 'd': BY.paket(deger)}


# ---------------------------------------------------------------- evlerin önündeki dik sokaklar (yalnız yeni satırlar, z>7060)
h = np.cumsum(np.frombuffer(zlib.decompress(base64.b64decode(d['near'])), '<i2').reshape(-1, 1025).astype(np.int64), axis=1) / 10
HZ0 = -11000


def kot(x, z):
    u, v = (x - X0) / ST, (z - HZ0) / ST
    i, j = int(u), int(v)
    u, v = u - i, v - j
    a, b_, c, e = h[j, i], h[j, i + 1], h[j + 1, i], h[j + 1, i + 1]
    return a + (b_ - a) * u + (c - a) * v if u + v < 1 else e + (c - e) * (1 - u) + (b_ - e) * (1 - v)


evm = [(q[0], -q[1]) for q in d['b'] if abs(q[0] - MX) < 1600 and abs(-q[1] - MZ) < 1600]
ornek = []
for q in d['roads']:
    if q[0] > 3 or q[2] or len(q) < 7:
        continue
    g_ = None
    p_ = np.cumsum(np.array(q[3:]).reshape(-1, 2), axis=0) / 10 * [1, -1]
    if p_[:, 1].max() < 7060 or np.hypot(p_[:, 0] - MX, p_[:, 1] - MZ).min() > 1500:
        continue
    g_ = LineString(p_)
    for s_ in np.arange(0, g_.length - 6, 4):
        a_, c_ = g_.interpolate(s_), g_.interpolate(s_ + 6)
        if a_.y < 7065 or math.hypot(a_.x - MX, a_.y - MZ) > 1500:
            continue
        if any(abs(ex - a_.x) < 18 and abs(ez - a_.y) < 18 for ex, ez in evm):
            ornek.append((a_.x, a_.y, c_.x, c_.y, math.dist((a_.x, a_.y), (c_.x, c_.y))))
dik_say = lambda: [o for o in ornek if o[4] > 1 and abs(kot(o[2], o[3]) - kot(o[0], o[1])) / o[4] > .23]
once = len(dik_say())
h_ilk = h.copy()
for tur_ in range(60):
    dik = dik_say()
    if not dik:
        break
    kose = set()
    for ax, az_, *_ in dik:
        i, j = int((ax - X0) / ST), int((az_ - HZ0) / ST)
        kose |= {(j + b_, i + a_) for a_ in (0, 1) for b_ in (0, 1) if j + b_ >= 578}
    yeni_h = {(j, i): h[j, i] * .6 + .1 * (h[j - 1, i] + h[j + 1, i] + h[j, i - 1] + h[j, i + 1]) for j, i in kose if j + 1 < h.shape[0]}
    for k_, v_ in yeni_h.items():
        h[k_] = v_
print('evli dik sokak örneği %d -> %d (%d tur); değişen köşe %d, en çok %.1f m' %
      (once, len(dik_say()), tur_, (np.abs(h - h_ilk) > .05).sum(), np.abs(h - h_ilk).max()))
d['near'] = BY.fark(h, 10)

# ---------------------------------------------------------------- sık ağaç
def yol_coz(q, bas):
    p = np.cumsum(np.array(q[bas:]).reshape(-1, 2), axis=0) / 10
    return LineString(np.c_[p[:, 0], -p[:, 1]])


alan = box(MX - 2100, MZ - 2100, MX + 2100, MZ + 2100)
engel = [yol_coz(q, 3).buffer(q[1] / 2 + 2.5) for q in d['roads'] if len(q) > 6 and yol_coz(q, 3).intersects(alan)]
engel += [yol_coz(q, 1).buffer(q[0] / 2 + 2) for q in d['wat'] if yol_coz(q, 1).intersects(alan)]
for x, y, w, dh, a, *_ in d['b']:
    if abs(x - MX) < 2150 and abs(-y - MZ) < 2150:
        from shapely.affinity import rotate
        engel.append(rotate(box(x - w / 2, -y - dh / 2, x + w / 2, -y + dh / 2), -a, origin=(x, -y)).buffer(3))
engel += [KAMPUS.buffer(3), FIKA.buffer(3)]
agac_ = STRtree(engel)

u = zlib.decompress(base64.b64decode(d['trees']))
n = d['nt']
kon = np.frombuffer(u[:n * 4], '<i2').reshape(-1, 2)
tur = np.frombuffer(u[n * 4:], 'u1').reshape(-1, 2)
eski = {(int(x) // 6, int(-y) // 6) for x, y in kon if abs(x - MX) < 2100 and abs(-y - MZ) < 2100}

rnd = random.Random('orman')
# bahçe ağaçları: ev başına 1-3, duvardan 2-5 m açıkta
from shapely.affinity import rotate as don
evler = [don(box(q[0] - q[2] / 2, -q[1] - q[3] / 2, q[0] + q[2] / 2, -q[1] + q[3] / 2), -q[4], origin=(q[0], -q[1]))
         for q in d['b'] if abs(q[0] - MX) < 1600 and abs(-q[1] - MZ) < 1600]
ev_ = STRtree([e.buffer(1.6) for e in evler])
yol_ = STRtree([yol_coz(q, 3).buffer(q[1] / 2 + 1.8) for q in d['roads'] if len(q) > 6 and yol_coz(q, 3).intersects(alan)] +
               [yol_coz(q, 1).buffer(q[0] / 2 + 2) for q in d['wat'] if yol_coz(q, 1).intersects(alan)] + [KAMPUS.buffer(2), FIKA.buffer(2)])
bahce_agac, dolu = [], set(eski)
for q in villa:
    for _ in range(rnd.choice([1, 2, 2, 3])):
        for deneme in range(6):
            aci = rnd.random() * math.tau
            uz = max(q[2], q[3]) / 2 + 1.5 + rnd.random() * 3.5
            x, z = round(q[0] + math.cos(aci) * uz), round(-q[1] + math.sin(aci) * uz)
            p = Point(x, z)
            if (x // 4, z // 4) in dolu or len(ev_.query(p, predicate='intersects')) or len(yol_.query(p, predicate='intersects')):
                continue
            t = rnd.choice([1, 1, 3, 3, 0])
            bahce_agac.append((x, -z, t, int(({0: .45, 1: .7, 3: .95}[t] + rnd.random() * .35) * 50)))
            dolu.add((x // 4, z // 4))
            break
print('villa/az katlı ev %d, bahçe ağacı %d' % (len(villa), len(bahce_agac)))
ince = nd.gaussian_filter(yesil, 2)                   # ~16 m'lik çevre yeşilse ağaçlık
aday = []
for x in np.arange(MX - 2000, MX + 2000, 9.0):
    for z in np.arange(MZ - 2000, MZ + 2000, 9.0):
        xx, zz = x + rnd.random() * 6 - 3, z + rnd.random() * 6 - 3
        uz = math.hypot(xx - MX, zz - MZ)
        i, j = int((xx - X0) / (ST / 4)), int((zz - Z0) / (ST / 4))
        if uz > 2000 or not (0 <= j < H * 4 and zz < 8940) or ince[j, i] < .6:
            continue
        aday.append((rnd.random() * (.35 + uz / 2000), round(xx), round(zz)))     # yakın yamaç daha sık
aday.sort()
yeni = list(bahce_agac)
for _, x, z in aday:
    if len(yeni) >= EK_EN_COK:
        break
    if (x // 6, z // 6) in eski or len(agac_.query(Point(x, z), predicate='intersects')):
        continue
    t = 1 if rnd.random() < .7 else 2
    yeni.append((x, -z, t, int((1.05 + rnd.random() * .55) * 50)))
print('ağaç adayı %d, eklenen %d' % (len(aday), len(yeni)))
kon = np.vstack([kon, np.array([a[:2] for a in yeni], '<i2')]).astype('<i2')
tur = np.vstack([tur, np.array([a[2:] for a in yeni], 'u1')]).astype('u1')
d['trees'] = base64.b64encode(zlib.compress(kon.tobytes() + tur.tobytes(), 9)).decode()
d['nt'] = len(kon)
json.dump(d, open(YOL, 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
