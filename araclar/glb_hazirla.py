#!/usr/bin/env python3
"""Özel bir .glb dosyasını bölgeye ekler ve altındaki bölgenin boolean kesim iz düşümünü hesaplar.

Kullanım:
    python3 araclar/glb_hazirla.py kocaeli saat_kulesi.glb --enlem 40.7634 --boylam 29.9234
    python3 araclar/glb_hazirla.py kocaeli meydan.glb --x 700 --z -400 --arazi-kes --yol-kes --tampon 2.5

Ne yapar?
  1. .glb dosyasını bolgeler/<bolge>/ozel/ klasörüne kopyalar.
  2. GLB içindeki tüm 3D mesh üçgenlerini (düğüm dönüşümleriyle birlikte) okuyup gerçek
     2D taban iz düşüm poligonunu (footprint) hesaplar.
  3. bolgeler/<bolge>/ozel.json dosyasını günceller:
     - Oyun açılışında js/glb.js bu modeli doğrudan yükler.
     - İz düşümün altında kalan prosedürel binalar, ağaçlar, çimenler ve (istendiyse)
       yollar ile arazi yüzeyi boolean çıkarma gibi kesilip atılır.
"""
import argparse, json, math, os, shutil, struct, sys
import numpy as np
from shapely.geometry import MultiPoint, Polygon
from shapely.ops import unary_union

KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TIP = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
KAC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def glb_oku(yol):
    """Binary .glb dosyasından dünya dönüşümlü tüm vertex ve üçgenleri okur."""
    veri = open(yol, 'rb').read()
    if veri[:4] != b'glTF':
        raise ValueError('Geçerli bir binary .glb dosyası değil: ' + yol)
    json_len, = struct.unpack('<I', veri[12:16])
    g = json.loads(veri[20:20 + json_len].decode('utf8'))
    bin_off = 20 + json_len
    if bin_off + 8 <= len(veri):
        bin_len, bin_type = struct.unpack('<II', veri[bin_off:bin_off + 8])
        B = veri[bin_off + 8:bin_off + 8 + bin_len]
    else:
        B = b''

    def acc_oku(i):
        x = g['accessors'][i]
        v = g['bufferViews'][x['bufferView']]
        k = KAC[x['type']]
        d = np.dtype(TIP[x['componentType']])
        o = v.get('byteOffset', 0) + x.get('byteOffset', 0)
        stride = v.get('byteStride') or d.itemsize * k
        raw = np.lib.stride_tricks.as_strided(
            np.frombuffer(B, 'u1', offset=o),
            (x['count'], d.itemsize * k),
            (stride, 1),
        ).copy().view(d).reshape(-1, k)
        return raw

    def node_mat(d):
        if 'matrix' in d:
            return np.array(d['matrix'], dtype=float).reshape(4, 4).T
        x, y, z, w = d.get('rotation', [0, 0, 0, 1])
        M = np.eye(4)
        R = np.array([
            [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
            [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
            [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)],
        ])
        M[:3, :3] = R * np.array(d.get('scale', [1, 1, 1]), dtype=float)
        M[:3, 3] = d.get('translation', [0, 0, 0])
        return M

    noktalar = []
    ucgen_say = 0

    def gez(i, M):
        nonlocal ucgen_say
        d = g['nodes'][i]
        M2 = M @ node_mat(d)
        if 'mesh' in d:
            for p in g['meshes'][d['mesh']]['primitives']:
                if 'POSITION' not in p['attributes']:
                    continue
                v = acc_oku(p['attributes']['POSITION']).astype(float)
                v = v @ M2[:3, :3].T + M2[:3, 3]
                noktalar.append(v)
                if 'indices' in p:
                    ucgen_say += len(acc_oku(p['indices'])) // 3
                else:
                    ucgen_say += len(v) // 3
        for c in d.get('children', []):
            gez(c, M2)

    sahne = g['scenes'][g.get('scene', 0)]
    for i in sahne.get('nodes', []):
        gez(i, np.eye(4))

    if not noktalar:
        raise ValueError('GLB içinde hiç geometri bulunamadı.')
    V = np.vstack(noktalar)
    return V, ucgen_say


def izdusum_poligon(V, olcek=1.0, donus_deg=0.0, tampon=1.5, en_basit=0.6):
    """GLB noktalarından yerel (x, z) düzleminde gerçekçi 2D iz düşüm çokgeni üretir."""
    v = V * float(olcek)
    rad = math.radians(donus_deg)
    c, s = math.cos(rad), math.sin(rad)
    # Three.js rotation.y: x' = x*c + z*s, z' = -x*s + z*c
    xs = v[:, 0] * c + v[:, 2] * s
    zs = -v[:, 0] * s + v[:, 2] * c

    # Çok fazla nokta varsa 0.5 m ızgarada tekrarsızlaştırıp konkav (alpha/grid-union) iz düşüm çıkar
    hucre = max(0.5, min(2.0, max(xs.max() - xs.min(), zs.max() - zs.min()) / 40.0))
    gx = np.floor(xs / hucre).astype(int)
    gz = np.floor(zs / hucre).astype(int)
    unik = np.unique(np.c_[gx, gz], axis=0)
    if len(unik) <= 2500:
        kutular = [
            Polygon([
                (i * hucre, j * hucre),
                ((i + 1) * hucre, j * hucre),
                ((i + 1) * hucre, (j + 1) * hucre),
                (i * hucre, (j + 1) * hucre),
            ])
            for i, j in unik
        ]
        p = unary_union(kutular).buffer(tampon, join_style=2).simplify(en_basit, preserve_topology=True)
    else:
        p = MultiPoint(np.c_[xs, zs]).convex_hull.buffer(tampon, join_style=2).simplify(en_basit, preserve_topology=True)

    if p.geom_type == 'MultiPolygon':
        p = max(p.geoms, key=lambda q: q.area)
    return [[round(float(x), 2), round(float(z), 2)] for x, z in list(p.exterior.coords)[:-1]]


def demo_glb_yaz(yol, en=22.0, derinlik=22.0, yukseklik=6.0):
    """Test ve şablon amaçlı küçük, geçerli bir .glb (meydan platformu + saat kulesi kaidesi) üretir."""
    pos, nor, col, idx = [], [], [], []

    def kutu(cx, cy, cz, sx, sy, sz, rgb):
        hx, hy, hz = sx / 2, sy / 2, sz / 2
        yuzler = [
            ([(-hx, hy, -hz), (hx, hy, -hz), (hx, hy, hz), (-hx, hy, hz)], (0, 1, 0)),
            ([(-hx, -hy, hz), (hx, -hy, hz), (hx, -hy, -hz), (-hx, -hy, -hz)], (0, -1, 0)),
            ([(-hx, -hy, hz), (-hx, hy, hz), (hx, hy, hz), (hx, -hy, hz)], (0, 0, 1)),
            ([(hx, -hy, -hz), (hx, hy, -hz), (-hx, hy, -hz), (-hx, -hy, -hz)], (0, 0, -1)),
            ([(hx, -hy, hz), (hx, hy, hz), (hx, hy, -hz), (hx, -hy, -hz)], (1, 0, 0)),
            ([(-hx, -hy, -hz), (-hx, hy, -hz), (-hx, hy, hz), (-hx, -hy, hz)], (-1, 0, 0)),
        ]
        for pts, n in yuzler:
            b = len(pos) // 3
            for x, y, z in pts:
                pos.extend([cx + x, cy + y, cz + z])
                nor.extend(n)
                col.extend(rgb)
            idx.extend([b, b + 2, b + 1, b, b + 3, b + 2])

    # Zemin platformu + kule gövdesi + tepe
    kutu(0, -0.2, 0, en, 0.4, derinlik, (0.76, 0.73, 0.67))
    kutu(0, 0.25, 0, en * 0.45, 0.5, derinlik * 0.45, (0.65, 0.62, 0.56))
    kutu(0, yukseklik * 0.5 + 0.5, 0, 3.4, yukseklik, 3.4, (0.86, 0.82, 0.74))
    kutu(0, yukseklik + 1.0, 0, 3.8, 0.9, 3.8, (0.74, 0.70, 0.62))
    kutu(0, yukseklik + 2.0, 0, 2.2, 1.2, 2.2, (0.45, 0.52, 0.56))

    p_b = np.array(pos, dtype='<f4').tobytes()
    n_b = np.array(nor, dtype='<f4').tobytes()
    c_b = np.array(col, dtype='<f4').tobytes()
    i_b = np.array(idx, dtype='<u2').tobytes()
    pad4 = lambda b: b + b'\x00' * ((4 - len(b) % 4) % 4)
    p_b, n_b, c_b, i_b = map(pad4, (p_b, n_b, c_b, i_b))
    blob = p_b + n_b + c_b + i_b

    V = np.array(pos, dtype=float).reshape(-1, 3)
    o0, o1, o2, o3 = 0, len(p_b), len(p_b) + len(n_b), len(p_b) + len(n_b) + len(c_b)
    gltf = {
        'asset': {'version': '2.0', 'generator': 'yenikoy-glb-hazirla'},
        'scene': 0,
        'scenes': [{'nodes': [0]}],
        'nodes': [{'mesh': 0, 'name': 'OzelYapi'}],
        'meshes': [{'primitives': [{'attributes': {'POSITION': 0, 'NORMAL': 1, 'COLOR_0': 2}, 'indices': 3}]}],
        'buffers': [{'byteLength': len(blob)}],
        'bufferViews': [
            {'buffer': 0, 'byteOffset': o0, 'byteLength': len(p_b)},
            {'buffer': 0, 'byteOffset': o1, 'byteLength': len(n_b)},
            {'buffer': 0, 'byteOffset': o2, 'byteLength': len(c_b)},
            {'buffer': 0, 'byteOffset': o3, 'byteLength': len(i_b)},
        ],
        'accessors': [
            {'bufferView': 0, 'componentType': 5126, 'count': len(pos) // 3, 'type': 'VEC3', 'min': V.min(0).tolist(), 'max': V.max(0).tolist()},
            {'bufferView': 1, 'componentType': 5126, 'count': len(nor) // 3, 'type': 'VEC3'},
            {'bufferView': 2, 'componentType': 5126, 'count': len(col) // 3, 'type': 'VEC3'},
            {'bufferView': 3, 'componentType': 5123, 'count': len(idx), 'type': 'SCALAR'},
        ],
    }
    js_b = json.dumps(gltf, separators=(',', ':')).encode('utf8')
    js_b += b' ' * ((4 - len(js_b) % 4) % 4)
    toplam = 12 + 8 + len(js_b) + 8 + len(blob)
    os.makedirs(os.path.dirname(os.path.abspath(yol)), exist_ok=True)
    with open(yol, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, toplam))
        f.write(struct.pack('<II', len(js_b), 0x4E4F534A))
        f.write(js_b)
        f.write(struct.pack('<II', len(blob), 0x004E4942))
        f.write(blob)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('bolge', help='bölge klasörü (ör. kocaeli)')
    ap.add_argument('glb', help='eklenecek .glb dosyasının yolu')
    ap.add_argument('--id', help='kayıt kimliği (varsayılan: dosya adı)')
    ap.add_argument('--ad', help='görünen ad')
    ap.add_argument('--enlem', type=float, help='yerleştirme enlemi (harita.json o merkezine göre x,z hesaplanır)')
    ap.add_argument('--boylam', type=float, help='yerleştirme boylamı')
    ap.add_argument('--x', type=float, help='oyun içi x koordinatı (metre)')
    ap.add_argument('--z', type=float, help='oyun içi z koordinatı (metre)')
    ap.add_argument('--y-ofset', type=float, default=0.0, help='arazi kotuna eklenecek düşey kaydırma (m)')
    ap.add_argument('--donus', type=float, default=0.0, help='Y ekseni dönüşü (derece)')
    ap.add_argument('--olcek', type=float, default=1.0, help='ölçek çarpanı')
    ap.add_argument('--tampon', type=float, default=2.0, help='boolean kesim kenar tamponu (metre)')
    ap.add_argument('--arazi-kes', action='store_true', help='altındaki prosedürel araziyi boolean kesip at')
    ap.add_argument('--yol-kes', action='store_true', help='altındaki prosedürel yolları boolean kesip at')
    ap.add_argument('--bina-koru', action='store_true', help='altındaki prosedürel binaları silme')
    ap.add_argument('--agac-koru', action='store_true', help='altındaki ağaçları silme')
    ap.add_argument('--carpisma', choices=['mesh', 'kutu', 'yok'], default='mesh', help='çarpışma ve yürüme yüzeyi modu')
    ap.add_argument('--sil', action='store_true', help='belirtilen --id kaydını ozel.json içinden çıkar')
    s = ap.parse_args()

    hd = os.path.join(KOK, 'bolgeler', s.bolge)
    ozel_json = os.path.join(hd, 'ozel.json')
    liste = json.load(open(ozel_json, encoding='utf8')) if os.path.exists(ozel_json) else []

    rid = s.id or os.path.splitext(os.path.basename(s.glb))[0].lower().replace(' ', '_')
    if s.sil:
        liste = [q for q in liste if q.get('id') != rid]
        json.dump(liste, open(ozel_json, 'w', encoding='utf8'), ensure_ascii=False, indent=2)
        print(f'{rid} silindi -> {ozel_json}')
        sys.exit(0)

    if not os.path.exists(s.glb):
        sys.exit('GLB dosyası bulunamadı: ' + s.glb)

    # Koordinat hesabı
    if s.enlem is not None and s.boylam is not None:
        hj = os.path.join(hd, 'harita.json')
        if not os.path.exists(hj):
            sys.exit('Enlem/boylam çevrimi için önce harita.json üretilmeli: ' + hj)
        o = json.load(open(hj, encoding='utf8'))['o']
        kx = 111320.0 * math.cos(math.radians(o[0]))
        x = round((s.boylam - o[1]) * kx, 2)
        z = round(-(s.enlem - o[0]) * 111132.0, 2)
    elif s.x is not None and s.z is not None:
        x, z = round(s.x, 2), round(s.z, 2)
    else:
        sys.exit('--enlem/--boylam veya --x/--z verilmeli.')

    ozel_dir = os.path.join(hd, 'ozel')
    os.makedirs(ozel_dir, exist_ok=True)
    hedef_glb = os.path.join(ozel_dir, rid + '.glb')
    if os.path.abspath(s.glb) != os.path.abspath(hedef_glb):
        shutil.copy2(s.glb, hedef_glb)

    V, tri = glb_oku(hedef_glb)
    poly_yerel = izdusum_poligon(V, olcek=s.olcek, donus_deg=s.donus, tampon=s.tampon)
    poly_dunya = [[round(x + px, 2), round(z + pz, 2)] for px, pz in poly_yerel]
    olcu = (V.max(0) - V.min(0)) * s.olcek

    kayit = {
        'id': rid,
        'ad': s.ad or rid,
        'dosya': f'bolgeler/{s.bolge}/ozel/{rid}.glb',
        'x': x,
        'z': z,
        'y_ofset': s.y_ofset,
        'donus': s.donus,
        'olcek': s.olcek,
        'carpisma': s.carpisma,
        'kes': {
            'bina': not s.bina_koru,
            'agac': not s.agac_koru,
            'cimen': True,
            'yol': bool(s.yol_kes),
            'arazi': bool(s.arazi_kes),
            'tampon': s.tampon,
            'poligon': poly_dunya,
        },
    }
    if s.enlem is not None and s.boylam is not None:
        kayit['enlem'] = s.enlem
        kayit['boylam'] = s.boylam

    liste = [q for q in liste if q.get('id') != rid]
    liste.append(kayit)
    json.dump(liste, open(ozel_json, 'w', encoding='utf8'), ensure_ascii=False, indent=2)
    print(f'GLB eklendi: {rid} ({tri} üçgen, {olcu[0]:.1f}×{olcu[1]:.1f}×{olcu[2]:.1f} m) -> ({x}, {z})')
    print(f'Kesim iz düşümü: {len(poly_dunya)} köşe, arazi={kayit["kes"]["arazi"]}, yol={kayit["kes"]["yol"]}, bina={kayit["kes"]["bina"]}')
    if tri > 100000:
        print('UYARI: Üçgen sayısı 100 bini geçiyor; tarayıcı akıcılığı için modelin sadeleştirilmesi önerilir.')
