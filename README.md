# Yeniköy

Sivas'ın Suşehri ilçesinde, Solak'a bağlı Yeniköy'de geçen, tarayıcıda oynanan açık dünya oyunu. Harita gerçek yükseklik ve yol verisiyle birebir ölçekte.

Oyna: https://sivas.oguzhankurt.online

## Bilgisayarında çalıştır

Derleme yok, kurulacak paket yok. Depoyu indir, klasörün içinde:

```
php -S localhost:8000
```

Sonra `http://localhost:8000` adresini aç. PHP yoksa `python -m http.server 8000` de olur; yalnız online oyun ve Google ile giriş çalışmaz.

## Klasörler

| Yer | İçinde ne var |
| --- | --- |
| `index.html` | Sayfa, arayüz ve stiller |
| `js/` | Oyunun kendisi. `game.js` ana döngü ve görevler, `core.js` arazi, yol, ağaç, `araba.js` arabalar, `evler.js` evler, `online.js` online, `bolge.js` şehir değiştirme |
| `bolgeler/` | Şehirler. Her şehir bir klasör, listesi `liste.js` |
| `world.json`, `chars.json` | Yeniköy haritası, insan modelleri |
| `oda.php`, `kayit.php` | Online odalar, hesaba kayıt |
| `araclar/` | Harita üretme ve paketleme |

## Yeni şehir ekle

Oyuncu arabayla otoban çıkışına gelir, listeden şehri seçer, oraya geçer. Yeniköy'ün koduna dokunman gerekmez.

1. Haritayı üret. Sayılar başlangıç noktasının enlemi ve boylamı:

   ```
   pip install numpy scipy shapely pillow
   python3 araclar/bolge_yap.py kocaeli 40.7654 29.9408
   ```

   Yollar, yapılar, göller, deniz ve dağlar gerçek veriden gelir, `bolgeler/kocaeli/harita.json` dosyasına yazılır. Harita 32 x 18 km'dir.

2. `bolgeler/liste.js` dosyasına bir satır ekle:

   ```js
   kocaeli:{ad:'Kocaeli',alt:'İzmit Körfezi',kod:'KE',yer:[40.7654,29.9408],harita:'bolgeler/kocaeli/harita.json',ek:'bolgeler/kocaeli/ek.js',hazir:false},
   ```

3. `http://localhost:8000/?bolge=kocaeli` adresinden gez.

4. Kendi yapılarını, insanlarını ve görevlerini `bolgeler/kocaeli/ek.js` içine yaz. Başlamak için `bolgeler/ornek/ek.js` dosyasını kopyala; en çok lazım olan işlevler başında yazıyor.

`hazir:false` olan şehir sitede görünmez, yalnızca kendi bilgisayarında çıkar. Bitince `true` yapılır.

## Katkı

Kendi dalında çalış, bitince pull request aç. `main` dalı siteye konan sürümdür.

- Oyunda gerçek marka logosu kullanma; modelin, sesin ya da görselin paylaşılabilir olduğundan emin ol ve kaynağını yaz.
- Göndermeden önce bilgisayarda bir de telefon boyutunda dene.

## Kaynaklar

Yollar ve yapılar © OpenStreetMap katkıcıları (ODbL). Yükseklik: Terrain Tiles (SRTM). İnsan modelleri: MakeHuman (CC0). Üç boyut: three.js (MIT).
