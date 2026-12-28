#!/usr/bin/env python3
"""Gerçek bir yerin haritasını oyuna hazırlar: bolgeler/<ad>/harita.json

    pip install numpy scipy shapely pillow
    python3 araclar/bolge_yap.py kocaeli 40.7654 29.9408
    python3 araclar/bolge_yap.py deneme --bos          # internetsiz, uydurma arazi

Enlem ve boylam başlangıç noktasıdır (0,0). Harita bu noktanın 7 km batısından 25 km doğusuna,
11 km kuzeyinden 7 km güneyine uzanır; --kaydir-x ve --kaydir-y (km) ile kaydırılır.
Yollar ve yapılar OpenStreetMap'ten (ODbL), yükseklik AWS Terrain Tiles'tan gelir.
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

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ONB = os.path.join(KOK, 'araclar', 'onbellek')
# Oyunun harita ölçüleri; js/core.js ile aynı kalmalı. Burada y kuzeyi gösterir, oyunda z = -y.
X0, X1, Y0, Y1, ST, NX, NZ = -7000, 25000, -7000, 11000, 31.25, 1025, 577
UX, UY = np.linspace(-31000, 29000, 151), np.linspace(31750, -28250, 151)   # uzak dağlar
B = box(X0, Y0, X1, Y1)
YOL = {'motorway': (0, 11), 'trunk': (0, 9), 'primary': (0, 9), 'secondary': (0, 8), 'motorway_link': (0, 6), 'trunk_link': (0, 6),
       'primary_link': (0, 6), 'secondary_link': (0, 6), 'tertiary': (1, 6.6), 'tertiary_link': (0, 6), 'unclassified': (2, 4.6),
       'residential': (3, 5), 'living_street': (3, 5), 'service': (3, 4), 'track': (4, 2.8), 'path': (5, 1.4), 'footway': (5, 1.6)}
SU = {'river': 10, 'stream': 4, 'canal': 3, 'ditch': 1.6}
CATI = ['red', 'blue', 'brown', 'flat', 'glass', 'dark']
DUVAR = ['cream', 'white', 'yellow', 'stone', 'shed', 'green', 'coop', 'pink', 'orange', 'grey']


# ---------------------------------------------------------------- indirme
def indir(ad, url, veri=None):
    yol = os.path.join(ONB, ad)
    if os.path.exists(yol):
        return open(yol, 'rb').read()
    os.makedirs(os.path.dirname(yol), exist_ok=True)
    for i in range(4):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, veri, {'User-Agent': 'yenikoy-bolge-yap'}), timeout=300)
            b = r.read()
            open(yol, 'wb').write(b)
            return b
        except Exception as e:
            print('  tekrar deneniyor:', e, file=sys.stderr)
            time.sleep(10 * (i + 1))
    sys.exit('İndirilemedi: ' + url)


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
    q = f'''[out:json][timeout:280][bbox:{g:.5f},{b:.5f},{k:.5f},{d:.5f}];
(way[highway];way[waterway];way[building];way[landuse~"^(residential|cemetery|forest)$"];way[natural~"^(water|wood)$"];relation[natural=water];
way[power=line];node[place~"^(city|town|suburb|quarter|village|hamlet)$"];);out geom;'''
    return json.loads(indir(f'{ad}/osm.json', 'https://overpass-api.de/api/interpreter', urllib.parse.urlencode({'data': q}).encode()))['elements']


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


# ---------------------------------------------------------------- asıl iş
def yap(ad, lat0, lon0, el, R, F, en_bina, en_agac):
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
        if p.area < 60000 or len(L) > 40:
            break
        m = shapely.contains_xy(p, XX, YY) & (maske == 0)
        if m.sum() > 30:
            L.append(round(float(np.median(R[m])), 1))
            maske[m] = len(L)
    for i, l in enumerate(L):
        m = maske == i + 1
        d = nd.distance_transform_edt(m) * ST
        h[m] = (l - np.clip((d - 8) * .085, .9, 38))[m]
        k = (maske == 0) & nd.binary_dilation(m, iterations=2) & (h < l + .5)
        h[k] = l + .5
    print('su seviyeleri', L)
    idx = lambda x, y: (min(max(round((Y1 - y) / ST), 0), NZ - 1), min(max(round((x - X0) / ST), 0), NX - 1))
    egik = lambda x, y: egim[idx(x, y)]

    def islak(x, y):
        j, i = idx(x, y)
        return maske[max(0, j - 1):j + 2, max(0, i - 1):i + 2].any()

    # yollar ve dereler
    roads, wat = [], []
    for t, p in yollar:
        k = t.get('highway')
        if k in YOL and t.get('tunnel') != 'yes':
            for g in parca(p):
                roads.append((*YOL[k], g.simplify(.4), 1 if t.get('bridge') else 0))
        k = t.get('waterway')
        if k in SU and not t.get('tunnel'):
            wat += [(SU[k], g.simplify(.6)) for g in parca(p)]
    # suyun üstünden geçen yol için alçak dolgu
    dol = set()
    for _, _, g, _ in roads:
        for s in np.arange(0, g.length, 8):
            q = g.interpolate(s)
            j, i = min(max(int((Y1 - q.y) / ST), 0), NZ - 2), min(max(int((q.x - X0) / ST), 0), NX - 2)
            if maske[j:j + 2, i:i + 2].any():
                dol |= {(j, i), (j, i + 1), (j + 1, i), (j + 1, i + 1)}
    for j, i in dol:
        if maske[j, i]:
            h[j, i] = L[maske[j, i] - 1] + 1.1
            maske[j, i] = 0
    print('yol', len(roads), 'dere', len(wat), 'dolgu', len(dol))
    rb = [g.buffer(w / 2 + .6) for _, w, g, _ in roads]
    wb = [g.buffer(w / 2 + 1) for w, g in wat]
    rt, wt = STRtree(rb), STRtree(wb)

    # yapılar
    bl, bp, kare = [], [], {}

    def ekle(x, y, w, d, r, kat, ca, du, tur=0):
        if len(bl) >= en_bina:
            return False
        g = rotate(box(x - w / 2, y - d / 2, x + w / 2, y + d / 2), r)
        if not B.buffer(-60).contains(g) or islak(x, y) or egik(x, y) > .42:
            return False
        if any(rb[i].intersects(g) for i in rt.query(g)) or any(wb[i].intersects(g) for i in wt.query(g)):
            return False
        i0, j0, gg = int(x // 60), int(y // 60), g.buffer(1.5)
        for a in (-1, 0, 1):
            for b in (-1, 0, 1):
                if any(q.intersects(gg) for q in kare.get((i0 + a, j0 + b), ())):
                    return False
        kare.setdefault((i0, j0), []).append(g)
        bp.append(g)
        bl.append([round(x, 1), round(y, 1), round(w, 1), round(d, 1), round(r), kat, CATI.index(ca), DUVAR.index(du), tur])
        return True

    yapi = []
    for t, p in yollar:
        if 'building' in t and len(p) > 3:
            q = Polygon(p)
            c = list(q.minimum_rotated_rectangle.exterior.coords) if q.area > 12 else []
            if len(c) == 5:
                a, b = (c[1][0] - c[0][0], c[1][1] - c[0][1]), (c[2][0] - c[1][0], c[2][1] - c[1][1])
                yapi.append((q.centroid.x, q.centroid.y, math.hypot(*a), math.hypot(*b), math.degrees(math.atan2(a[1], a[0])), t))
    # sınırı aşarsa önce camiler, sonra başlangıca ve merkeze yakın olanlar
    yapi.sort(key=lambda q: (q[5]['building'] != 'mosque', math.hypot(q[0], q[1])))
    for x, y, w, d, r, t in yapi:
        cami = t['building'] == 'mosque' or t.get('amenity') == 'place_of_worship'
        try:
            kat = int(float(t.get('building:levels', 0)))
        except ValueError:
            kat = 0
        kat = kat or (sec([1, 2, 2]) if w * d < 140 else sec([2, 3, 4, 5]))
        ekle(x, y, max(5, min(w, 60)), max(5, min(d, 40)), r, 1 if cami else min(kat, 12), 'flat' if cami or kat > 6 else sec(['red', 'red', 'blue', 'brown']),
             'cream' if cami else sec(['cream', 'white', 'white', 'yellow', 'pink', 'green', 'grey']), 7 if cami else 0)
    res = [Polygon(p).buffer(0) for t, p in yollar if t.get('landuse') == 'residential' and len(p) > 3]
    yer = []
    for e in el:
        t = e.get('tags', {})
        if e['type'] == 'node' and t.get('place') and t.get('name'):
            x, y = P(e)
            if B.buffer(-80).contains(Point(x, y)) and not islak(x, y):
                yer.append([round(x), round(y), t['name'], 'town' if t['place'] in ('city', 'town') else 'village'])
                if t['place'] in ('village', 'hamlet') and not any(p.distance(Point(x, y)) < 260 for p in res):
                    res.append(Point(x, y).buffer(110))
    res = [q for p in res for q in getattr(p.intersection(B), 'geoms', [p.intersection(B)]) if q.geom_type == 'Polygon' and q.area > 400]
    ur = unary_union(res)
    pr = prep(ur)
    # haritada yapısı çizilmemiş sokaklara ev
    for c, w, g, _ in roads:
        if c in (0, 4, 5) or not g.intersects(ur):
            continue
        for yan in (1, -1):
            s = rnd() * 8
            while s < g.length and len(bl) < en_bina:
                q, q0, q2 = g.interpolate(s), g.interpolate(max(0, s - 1)), g.interpolate(min(s + 1, g.length))
                a, W, D = math.atan2(q2.y - q0.y, q2.x - q0.x), 8 + rnd() * 5, 8 + rnd() * 3
                o = w / 2 + D / 2 + 3 + rnd() * 7
                x, y = q.x - math.sin(a) * o * yan, q.y + math.cos(a) * o * yan
                if rnd() < .5 and pr.contains(Point(x, y)):
                    ekle(x, y, W, D, math.degrees(a), sec([1, 2, 2, 3]), sec(['red', 'red', 'blue', 'brown']), sec(['white', 'cream', 'stone', 'yellow']))
                s += W + 8 + rnd() * 24
    print('yapı', len(bl), 'cami', sum(q[8] == 7 for q in bl), 'yerleşim', len(yer))

    # ağaçlar: dere boyu, yerleşim içi, orman, yamaçta seyrek
    bt, ag, dolu = STRtree(bp), [], set()

    def agac(x, y, t, s, ara=2):
        k = (int(x // ara), int(y // ara), ara)
        if len(ag) >= en_agac or k in dolu or not (X0 + 5 < x < X1 - 5 and Y0 + 5 < y < Y1 - 5) or islak(x, y):
            return
        q = Point(x, y)
        if any(rb[i].contains(q) for i in rt.query(q)) or any(wb[i].contains(q) for i in wt.query(q)) or any(bp[i].distance(q) < 1.6 for i in bt.query(q.buffer(1.6))):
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

    for w, g in wat:
        s = rnd() * 26
        while s < g.length:
            q, o = g.interpolate(s), (w / 2 + 4 + rnd() * 5) * sec([1, -1])
            agac(q.x + o, q.y + o * .6, sec([0, 1, 1, 4]), .7 + rnd() * .5)
            s += 16 + rnd() * 20
    for p in res:
        sacil(p, 380, [1, 1, 3, 3, 0, 2], .6, 4, 900)
    for t, p in yollar:
        if (t.get('landuse') == 'forest' or t.get('natural') == 'wood') and len(p) > 3:
            for q in getattr(Polygon(p).buffer(0).intersection(B), 'geoms', [Polygon(p).buffer(0).intersection(B)]):
                if q.geom_type == 'Polygon':
                    sacil(q, 260, [2, 2, 2, 1, 0], .7, 5, 6000)
    for _ in range(20000):
        x, y = X0 + rnd() * 32000, Y0 + rnd() * 18000
        if egik(x, y) > .12 and rnd() < .3 + .5 * math.sin(x * .0021 + 1) * math.sin(y * .0017):
            agac(x, y, 4 if rnd() < .6 else sec([1, 2, 2]), .5 + rnd() * .6, 5)
    print('ağaç', len(ag))

    # otoban çıkışı: haritanın kenarına ulaşan en büyük yol
    aday = []
    for c, w, g, _ in roads:
        p = list(g.coords)
        for q, n in ((p[0], p[1]), (p[-1], p[-2])):
            if c == 0 and (min(q[0] - X0, X1 - q[0]) < 5 or min(q[1] - Y0, Y1 - q[1]) < 5):
                u = math.hypot(q[0] - n[0], q[1] - n[1]) or 1
                dx, dy = (q[0] - n[0]) / u, (q[1] - n[1]) / u
                aday.append((-w, math.hypot(q[0], q[1]), [round(q[0] - dx * 90, 1), round(-(q[1] - dy * 90), 1), round(math.atan2(-dx, dy), 2)]))
    if not aday:
        print('UYARI: kenara ulaşan ana yol bulunamadı, liste.js içine cikis:[x,z,açı] yaz')
    kon = np.array([(round(x), round(y)) for x, y, _, _ in ag], '<i2').reshape(-1, 2)
    tur = np.array([(t, s) for _, _, t, s in ag], 'u1').reshape(-1, 2)
    fm = np.zeros((151, 151))
    if 0.0 in L:
        fm[F < .6] = 1
        F = np.where(F < .6, -8, F)
    yer = [q + [round(math.hypot(q[0], q[1]) * 1.3 / 1000, 1)] for q in yer]
    return {'o': [lat0, lon0], 'L': L or [-500], 'near': fark(h, 10), 'far': fark(F, 5), 'm': paket(maske), 'fm': paket(fm),
            'roads': [[c, w, b] + cizgi(g) for c, w, g, b in roads], 'wat': [[w] + cizgi(g) for w, g in wat], 'b': bl, 'nh': 0,
            'trees': base64.b64encode(zlib.compress(kon.tobytes() + tur.tobytes(), 9)).decode(), 'nt': len(ag),
            'res': [[[round(a), round(b)] for a, b in p.simplify(3).exterior.coords] for p in res],
            'cem': [[[round(a), round(b)] for a, b in p] for t, p in yollar if t.get('landuse') == 'cemetery' and len(p) > 3 and B.contains(Polygon(p).buffer(0).centroid)],
            'fields': [], 'power': [[[round(a, 1), round(b, 1)] for a, b in g.coords] for t, p in yollar if t.get('power') == 'line' for g in parca(p)],
            'places': yer, 'lm': [], 'gol': [], 'cikis': min(aday)[2] if aday else None}


def uydurma(lat0, lon0):
    """İnternetsiz deneme arazisi: tepeler, bir göl, bir ana yol ve küçük bir kasaba."""
    XX, YY = np.meshgrid(np.linspace(X0, X1, NX), np.linspace(Y1, Y0, NZ))
    FX, FY = np.meshgrid(UX, UY)
    yuk = lambda x, y: 120 + 60 * np.sin(x / 2600 + 1) * np.cos(y / 2100) + 420 * np.clip((np.abs(y - 1500) - 3500) / 9000, 0, 1) ** 1.4 * (1 + .35 * np.sin(x / 1300) * np.sin(y / 1700))
    kx = 111320 * math.cos(math.radians(lat0))
    G = lambda p: [{'lon': lon0 + x / kx, 'lat': lat0 + y / 111132} for x, y in p]
    W = lambda p, **t: {'type': 'way', 'tags': t, 'geometry': G(p)}
    gol = [(4200 + 700 * math.cos(a / 20 * math.tau), -1400 + 420 * math.sin(a / 20 * math.tau)) for a in range(21)]
    el = [W([(x, 260 * math.sin(x / 3000)) for x in range(X0, X1 + 1, 200)], highway='trunk'), W(gol, natural='water'),
          W([(-900, -700), (900, -700), (900, 900), (-900, 900), (-900, -700)], landuse='residential'),
          W([(2500, -4500), (2300, -2000), (1800, 300), (1500, 3500), (2200, 7000)], waterway='stream'),
          W([(-3000, 1500), (-1200, 1700), (-1500, 3600), (-3400, 3300), (-3000, 1500)], landuse='forest')]
    for i in range(-4, 5):
        el += [W([(-800, i * 160 + 80), (800, i * 160 + 80)], highway='residential'), W([(i * 190, -620), (i * 190, 780)], highway='residential')]
    for x, y, n, t in ((0, 80, 'Örnek Kasaba', 'town'), (9000, 300, 'Uzakköy', 'village'), (-3600, 900, 'Yakınköy', 'village')):
        el.append({'type': 'node', 'tags': {'place': t, 'name': n}, 'lon': G([(x, y)])[0]['lon'], 'lat': G([(x, y)])[0]['lat']})
    return el, yuk(XX, YY), yuk(FX, FY)


if __name__ == '__main__':
    a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument('ad', help='klasör adı: küçük harf, Türkçe karaktersiz')
    a.add_argument('enlem', type=float, nargs='?', default=40.0)
    a.add_argument('boylam', type=float, nargs='?', default=30.0)
    a.add_argument('--kaydir-x', type=float, default=0, metavar='KM', help='haritayı doğuya kaydır')
    a.add_argument('--kaydir-y', type=float, default=0, metavar='KM', help='haritayı kuzeye kaydır')
    a.add_argument('--bina', type=int, default=9000, help='en çok yapı (çoğu yavaşlatır)')
    a.add_argument('--agac', type=int, default=45000, help='en çok ağaç')
    a.add_argument('--bos', action='store_true', help='internetsiz uydurma arazi')
    s = a.parse_args()
    if not s.ad.isascii() or not s.ad.isalnum() or s.ad != s.ad.lower():
        sys.exit('Ad yalnızca küçük harf ve rakam olsun, örneğin kocaeli')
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
        print('OpenStreetMap indiriliyor, birkaç dakika sürebilir')
        el = osm(LA(Y0), LA(Y1), LO(X1), LO(X0), s.ad)
    d = yap(s.ad, round(lat, 6), round(lon, 6), el, R, F, s.bina, s.agac)
    hd = os.path.join(KOK, 'bolgeler', s.ad)
    os.makedirs(hd, exist_ok=True)
    yol = os.path.join(hd, 'harita.json')
    json.dump(d, open(yol, 'w', encoding='utf8'), separators=(',', ':'), ensure_ascii=False)
    print(f'{os.path.relpath(yol, KOK)} yazıldı, {os.path.getsize(yol) / 1e6:.1f} MB, çıkış {d["cikis"]}')
    print('Şimdi bolgeler/liste.js içine bu bölgeyi ekle.')
