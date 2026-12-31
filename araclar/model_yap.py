#!/usr/bin/env python3
"""Bir .glb araba modelini oyunun okuduğu küçük dosyaya çevirir: modeller/<ad>.json

    pip install numpy
    python3 araclar/model_yap.py model.glb hatchback --on 9.32 --arka -8.85 --teker-y 1.67

--on, --arka   ön ve arka tekerlek merkezinin modeldeki z değeri (ön taraf +z)
--teker-y      tekerlek merkezinin modeldeki y değeri
--dingil       gerçek dingil mesafesi, metre (ölçek buradan bulunur)
--yaricap      tekerlek yarıçapı, metre
--at           atılacak parçalar: malzeme:y0,y1:z0,z1 ya da malzeme:y0,y1:z0,z1:x0,x1 (amblem gibi). Aynı malzemenin
               belli parçası için malzeme#sıra# yazılır (black#9#: gövdenin 9. parçası). malzeme tek başına: hepsi
               malzeme:y0,y1:z0,z1:x0,x1:ic yalnız yüzü arabanın içine, aşağı bakanlar (direğin içine taşan kaplama gibi)
--yon          modelin ön tarafı başka yöne bakıyorsa: -x, x ya da -z. Öteki sayılar çevrilmiş modele göredir.
--yan          modelin orta çizgisi sıfırda değilse çevrilmiş modeldeki x değeri
--tur          bir parçanın türünü değiştirir: far=malzeme:y0,y1:z0,z1 (far camı cam sayılmasın diye)

--ters         yüzü içe bakan parçalar (aynalanmış kapı gibi), --at ile aynı yazılır. Yalnız kutunun tamamen içinde kalan bağlı parça döner

Malzeme adında geçen kelimeye göre: body boya (body_color_2 tavan boyası, body_color_3 arka boya),
glass cam, head far, tail/stop arka lamba, signal sinyal, silver/chrome gümüş, plastic mat plastik, doseme tavan döşemesi, gerisi siyah.
--tur ile verilebilen iç türler: koltuk, koltuk2 (kumaş), kaide, hali. Koltuk türü olan modelde oyun kendi koltuğunu çizmez.
10-30 bin üçgen idealdir.
"""
import argparse, base64, json, os, struct
import numpy as np

a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument('glb'); a.add_argument('ad')
a.add_argument('--on', type=float, required=True); a.add_argument('--arka', type=float, required=True); a.add_argument('--teker-y', type=float, required=True)
a.add_argument('--dingil', type=float, default=2.6); a.add_argument('--yaricap', type=float, default=.31); a.add_argument('--at', action='append', default=[])
a.add_argument('--yon', default='z'); a.add_argument('--yan', type=float, default=0); a.add_argument('--tur', action='append', default=[]); a.add_argument('--ters', action='append', default=[])
s = a.parse_args()

b = open(s.glb, 'rb').read()
n, = struct.unpack('<I', b[12:16])
g, B = json.loads(b[20:20 + n]), b[20 + n + 8:]
TIP, KAC = {5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}, {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def oku(i):
    x = g['accessors'][i]; v = g['bufferViews'][x['bufferView']]; k = KAC[x['type']]; d = np.dtype(TIP[x['componentType']])
    o, ad = v.get('byteOffset', 0) + x.get('byteOffset', 0), v.get('byteStride') or d.itemsize * k
    return np.lib.stride_tricks.as_strided(np.frombuffer(B, 'u1', offset=o), (x['count'], d.itemsize * k), (ad, 1)).copy().view(d).reshape(-1, k)


def matris(d):
    if 'matrix' in d:
        return np.array(d['matrix'], float).reshape(4, 4).T
    x, y, z, w = d.get('rotation', [0, 0, 0, 1]); M = np.eye(4)
    M[:3, :3] = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]) * np.array(d.get('scale', [1, 1, 1]))
    M[:3, 3] = d.get('translation', [0, 0, 0])
    return M


def tur(ad):
    ad = ad.lower()
    for k, t in (('body_color_2', 'boya2'), ('body_color_3', 'boya3'), ('body', 'boya'), ('paint', 'boya'), ('glass', 'cam'), ('window', 'cam'), ('head', 'far'), ('tail', 'stop'), ('stop', 'stop'), ('signal', 'sinyal'), ('silver', 'gumus'), ('chrome', 'gumus'), ('plastic', 'plastik'), ('doseme', 'doseme')):
        if k in ad:
            return t
    return 'siyah'


def icinde(k, ad, v, ix):  # malzeme:y0,y1:z0,z1 kutusunun içinde kalan üçgenler
    m, *K = k.split(':'); c = v[ix]; ok = np.full(len(ix), m in ad)
    for e, q in zip((1, 2, 0), K[:3]):
        a0, a1 = map(float, q.split(',')); ok &= ((c[..., e] > a0) & (c[..., e] < a1)).all(1)
    if K[3:] == ['ic']:
        f = np.cross(c[:, 1] - c[:, 0], c[:, 2] - c[:, 0]); ok &= (f[:, 0] * c[:, :, 0].mean(1) < 0) & (f[:, 1] < 0)
    return ok


def butun(q, v, ix):  # q üçgenlerinden, bağlı olduğu parçanın tamamı seçilmiş olanlar
    if not q.any(): return q
    _, u = np.unique(np.round(v, 4), axis=0, return_inverse=True); t = u.reshape(-1)[ix]; e = np.arange(t.max() + 1)
    while True:
        y = e.copy(); m = e[t].min(1)
        for k in range(3): np.minimum.at(y, t[:, k], m)
        if (y == e).all(): break
        e = y
    p = e[t[:, 0]]; return q & ~np.isin(p, p[~q])


CEVIR = {'z': (1, 0, 0, 1), '-z': (-1, 0, 0, -1), 'x': (0, -1, 1, 0), '-x': (0, 1, -1, 0)}[s.yon]
YON = np.eye(4); YON[0, 0], YON[0, 2], YON[2, 0], YON[2, 2] = CEVIR; YON[0, 3] = -s.yan
grup, olcek, orta = {}, s.dingil / (s.on - s.arka), (s.on + s.arka) / 2


def gez(i, M):
    d = g['nodes'][i]; M = M @ matris(d)
    for sira, p in enumerate(g['meshes'][d['mesh']]['primitives'] if 'mesh' in d else []):
        v = oku(p['attributes']['POSITION']).astype(float) @ M[:3, :3].T + M[:3, 3]
        ix = oku(p['indices']).reshape(-1, 3).astype(int) if 'indices' in p else np.arange(len(v)).reshape(-1, 3)
        if 'NORMAL' in p['attributes']:
            nr = oku(p['attributes']['NORMAL']).astype(float) @ np.linalg.inv(M[:3, :3])
        else:
            nr = np.zeros_like(v); f = np.cross(v[ix[:, 1]] - v[ix[:, 0]], v[ix[:, 2]] - v[ix[:, 0]])
            for k in range(3): np.add.at(nr, ix[:, k], f)
        nr /= np.linalg.norm(nr, axis=1, keepdims=True) + 1e-9
        ad = (g['materials'][p['material']]['name'] if 'material' in p else '') + f'#{sira}#'
        for k in s.at: ix = ix[~icinde(k, ad, v, ix)]
        for k in s.ters: nr[np.unique(ix[butun(icinde(k, ad, v, ix), v, ix)])] *= -1
        # üçgenin sarımı normaline uysun: oyun iç ve dış yüzü buradan ayırır
        f = np.cross(v[ix[:, 1]] - v[ix[:, 0]], v[ix[:, 2]] - v[ix[:, 0]]); q = (f * nr[ix].sum(1)).sum(1) < 0; ix[q] = ix[q][:, ::-1]
        pay = [(tur(ad), ix)]
        for k in s.tur:
            t, k = k.split('=', 1); q = icinde(k, ad, v, pay[0][1]); pay.append((t, pay[0][1][q])); pay[0] = (tur(ad), pay[0][1][~q])
        # oyunda ön taraf -z, zemin y=0
        v = np.c_[-v[:, 0], v[:, 1] - s.teker_y, -(v[:, 2] - orta)] * olcek + [0, s.yaricap, 0]
        for t, ix in pay:
            if len(ix): grup.setdefault(t, []).append((v, nr * [-1, 1, -1], ix))
    for c in d.get('children', []): gez(c, M)


for i in g['scenes'][g.get('scene', 0)]['nodes']: gez(i, YON)
cik, top = {}, 0
hepsi = np.vstack([v for L in grup.values() for v, _, _ in L]); buyuk = float(np.abs(hepsi).max())
for t, L in grup.items():
    o, V, N, I = 0, [], [], []
    for v, nr, ix in L: V.append(v); N.append(nr); I.append(ix + o); o += len(v)
    V, N, I = np.vstack(V), np.vstack(N), np.vstack(I)
    k = np.unique(I); yeni = np.zeros(len(V), int); yeni[k] = np.arange(len(k)); V, N, I = V[k], N[k], yeni[I]
    e = lambda q, d: base64.b64encode(q.astype(d).tobytes()).decode()
    cik[t] = {'v': e(np.round(V / buyuk * 32767), '<i2'), 'n': e(np.round(N * 127), 'i1'), 'i': e(I.ravel(), '<u4' if len(V) > 65535 else '<u2'), 'k': len(V)}
    top += len(I); print(f'{t:6} {len(I)} üçgen', V.min(0).round(2), V.max(0).round(2))
yol = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'modeller'); os.makedirs(yol, exist_ok=True)
yol = os.path.join(yol, s.ad + '.json'); json.dump({'olcek': buyuk / 32767, 'parca': cik}, open(yol, 'w'), separators=(',', ':'))
print(top, 'üçgen,', os.path.getsize(yol) // 1024, 'KB ->', yol)
