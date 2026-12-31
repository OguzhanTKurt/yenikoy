#!/usr/bin/env python3
"""Seçili harita alanındaki özel/önemli yapıları tarar ve GLB ile iyileştirme raporu üretir.

Prosedürel dikdörtgen kutularla iyi temsil edilemeyen ikonik, tarihi, devasa veya karmaşık yapıları
(saat kulesi, tarihi konaklar, büyük camiler, stadyum, hastane, üniversite, AVM, otogar/gar,
marina/iskele, kritik köprülü kavşaklar, büyük fabrikalar) öncelik sırasıyla çıkarır.
"""
import json, math, os
from shapely.geometry import Point, Polygon, box

X0, X1, Y0, Y1 = -7000, 25000, -7000, 11000


def _sinifla(tags, area):
    """OSM etiketleri ve taban alanına göre önem derecesi (1=kritik, 2=yüksek, 3=orta) ve kategori."""
    ad = tags.get('name') or tags.get('name:tr') or ''
    hist = tags.get('historic', '')
    tour = tags.get('tourism', '')
    am = tags.get('amenity', '')
    bt = tags.get('building', '')
    lei = tags.get('leisure', '')
    mm = tags.get('man_made', '')
    shop = tags.get('shop', '')
    rail = tags.get('railway', '')

    if hist in ('monument', 'castle', 'memorial', 'palace', 'tower', 'clock_tower', 'archaeological_site') or mm in ('clock_tower', 'tower', 'lighthouse'):
        return 1, 'Tarihi / Anıt / Kule', 'İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir.'
    if tour in ('museum', 'attraction') and (ad or area > 200):
        return 1, 'Müze / Turistik Yapı', 'Özgün cephe ve çevre düzenlemesi gerektirir.'
    if lei == 'stadium' or bt == 'stadium':
        return 1, 'Stadyum / Spor Kompleksi', 'Eğrisel tribün/çatı yapısı nedeniyle özel GLB gerekir.'
    if bt in ('train_station', 'transportation') or rail == 'station' or am == 'bus_station':
        return 1, 'Gar / Otogar / Ulaşım Merkezi', 'Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli.'
    if am == 'hospital' or bt == 'hospital':
        return 1, 'Hastane Kompleksi', 'Çok bloklu kompleks yapı; standart kutularla bölünük kalır.'
    if am in ('university', 'college') or bt == 'university':
        return 2, 'Üniversite / Kampüs', 'Geniş kampüs ve özgün fakülte binaları.'
    if shop == 'mall' or bt == 'mall' or (bt in ('retail', 'commercial') and area > 3500):
        return 1, 'AVM / Büyük Ticaret Merkezi', f'{int(area)} m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli.'
    if (bt == 'mosque' or am == 'place_of_worship') and (area > 450 or any(k in ad.lower() for k in ('fevziye', 'yeni cuma', 'pertev', 'orhan', 'merkez', 'ulu'))):
        return 1, 'Büyük / Tarihi Cami', 'Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir.'
    if am in ('townhall', 'courthouse', 'theatre', 'arts_centre', 'conference_centre') or bt in ('civic', 'public'):
        if ad or area > 1200:
            return 2, 'Kamu / Kültür / Kongre Binası', 'Temsili şehir yapısı; özgün cephe detayı kazandırır.'
    if mm == 'pier' or lei == 'marina':
        return 2, 'Kıyı / Marina / İskele', 'Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur.'
    if bt in ('industrial', 'factory', 'warehouse', 'hangar') and area > 6000:
        return 2, 'Büyük Sanayi Tesisi / Fabrika', f'{int(area)} m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir.'
    if area > 4500 and bt:
        return 2, 'Çok Büyük / Karmaşık Bina', f'{int(area)} m² taban alanı; dikdörtgen yaklaşımla şekli bozulur.'
    return None


def onemli_yapilari_bul(ad, lat0, lon0, el, P):
    """OSM öğelerinden önemli yapı listesini çıkarır ve öncelik + alana göre sıralar."""
    B = box(X0 + 100, Y0 + 100, X1 - 100, Y1 - 100)
    kx = 111320.0 * math.cos(math.radians(lat0))
    bulunan = []
    gorulen = set()

    for e in el:
        t = e.get('tags', {})
        if not t:
            continue
        if e['type'] == 'way' and e.get('geometry') and len(e['geometry']) >= 4:
            pts = [P(q) for q in e['geometry'] if q]
            if len(pts) < 4:
                continue
            q = Polygon(pts).buffer(0)
            if q.is_empty or not B.contains(q.centroid):
                continue
            area = float(q.area)
            sonuc = _sinifla(t, area)
            if not sonuc:
                continue
            c = list(q.minimum_rotated_rectangle.exterior.coords)
            if len(c) == 5:
                w = math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1])
                d = math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1])
                # Karmaşıklık oranı: gerçek alan / dikdörtgen alan (<0.65 ise L/U/karmaşık şekil)
                dik_alan = max(1.0, w * d)
                doluluk = area / dik_alan
            else:
                w = d = math.sqrt(area)
                doluluk = 1.0
            cx, cy = float(q.centroid.x), float(q.centroid.y)
        elif e['type'] == 'node' and 'lat' in e and 'lon' in e:
            cx, cy = P(e)
            if not B.contains(Point(cx, cy)):
                continue
            area = 0.0
            w = d = 0.0
            doluluk = 1.0
            sonuc = _sinifla(t, 0.0)
            if not sonuc:
                continue
        else:
            continue

        oncelik, kategori, neden = sonuc
        isim = t.get('name') or t.get('name:tr') or f'{kategori} ({int(cx)}, {int(-cy)})'
        # Aynı ada/yakın konuma sahip tekrarları birleştir
        anahtar = (isim.lower().strip(), int(cx // 120), int(cy // 120))
        if anahtar in gorulen:
            continue
        gorulen.add(anahtar)

        enlem = round(lat0 + cy / 111132.0, 6)
        boylam = round(lon0 + cx / kx, 6)
        if doluluk < 0.65 and area > 800:
            neden += f' (Karmaşık poligon, dikdörtgen doluluk %{int(doluluk * 100)}.)'

        bulunan.append({
            'ad': isim,
            'kategori': kategori,
            'oncelik': oncelik,
            'x': round(cx, 1),
            'y': round(cy, 1),
            'z': round(-cy, 1),
            'enlem': enlem,
            'boylam': boylam,
            'en': round(w, 1),
            'boy': round(d, 1),
            'alan': round(area),
            'kat': t.get('building:levels', ''),
            'neden': neden,
        })

    # Öncelik -> merkeze yakınlık & alan sıralaması
    bulunan.sort(key=lambda o: (o['oncelik'], -min(o['alan'], 30000) / 5000.0 + math.hypot(o['x'], o['y']) / 6000.0))
    return bulunan


def rapor_yaz(hd, bolge_ad, yapilar, trams_say, durak_say):
    """onemli_yapilar.json ve okunaklı onemli_yapilar.md dosyalarını yazar."""
    json_yol = os.path.join(hd, 'onemli_yapilar.json')
    with open(json_yol, 'w', encoding='utf8') as f:
        json.dump(yapilar, f, ensure_ascii=False, indent=2)

    md_yol = os.path.join(hd, 'onemli_yapilar.md')
    gruplar = {}
    for y in yapilar:
        gruplar.setdefault(y['kategori'], []).append(y)

    satirlar = [
        f'# {bolge_ad.capitalize()} — Önemli Yapılar ve Manuel İyileştirme Raporu',
        '',
        f'Toplam **{len(yapilar)}** önemli/özel yapı tespit edildi (Tramvay parçası: {trams_say}, Tramvay durağı: {durak_say}).',
        '',
        'Aşağıdaki yapılar prosedürel dikdörtgen bloklarla tam temsil edilemeyen, özel `.glb` modeliyle değiştirildiğinde haritanın gerçekçiliğini en çok artıracak öncelikli bölgelerdir.',
        '',
        '### Bir bölgeyi GLB ile değiştirme komutu',
        '```bash',
        f'python3 araclar/glb_hazirla.py {bolge_ad} /yol/model.glb --enlem ENLEM --boylam BOYLAM --arazi-kes --tampon 2.5',
        '```',
        '*(Sadece bina değiştirmek ve arazinin kalmasını istiyorsan `--arazi-kes` bayrağını kaldır; kendi zemini/meydanı/tüneli olan sahne parçaları için `--arazi-kes` ekle.)*',
        '',
    ]

    for kat, liste in sorted(gruplar.items(), key=lambda kv: (min(x['oncelik'] for x in kv[1]), -len(kv[1]))):
        satirlar.append(f'## {kat} ({len(liste)})')
        satirlar.append('')
        satirlar.append('| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |')
        satirlar.append('| :---: | --- | --- | --- | --- | --- |')
        for o in liste[:25]:
            olcu = f"{o['en']:.0f}×{o['boy']:.0f} m ({o['alan']} m²)" if o['alan'] > 0 else 'Nokta / Anıt'
            satirlar.append(f"| P{o['oncelik']} | **{o['ad']}** | `{o['enlem']}, {o['boylam']}` | `{o['x']}, {o['z']}` | {olcu} | {o['neden']} |")
        if len(liste) > 25:
            satirlar.append(f'| | *... ve {len(liste) - 25} yapı daha (`onemli_yapilar.json` içinde)* | | | | |')
        satirlar.append('')

    with open(md_yol, 'w', encoding='utf8') as f:
        f.write('\n'.join(satirlar))
    print(f'önemli yapılar raporu yazıldı: {md_yol} ({len(yapilar)} yapı)')
    return md_yol, json_yol
