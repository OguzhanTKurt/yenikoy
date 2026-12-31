# Yeniköy

Sivas'ın Suşehri ilçesinde, Solak'a bağlı Yeniköy'de geçen, tarayıcıda oynanan açık dünya oyunu. Harita gerçek yükseklik ve yol verisiyle birebir ölçekte.

Oyna: https://sivas.oguzhankurt.online

## Bilgisayarında dene

Depoyu indir ve `test.bat` dosyasına çift tıkla (Mac ve Linux: `./test.sh`). Kurulum gerekmez.

Oyun tarayıcıda açılır; haritayı, yürümeyi, bütün arabaları, görevleri, menüleri ve şehirleri kendi kendine dener. Sorun varsa sağdaki listede kırmızı görünür, yanında dosya ve satır numarası yazar. Bitince `Oyunu aç` düğmesiyle aynı yerden oynarsın.

Bilgisayarında PHP varsa online oyun da çalışır, yoksa yalnız o kısım atlanır.

## Klasörler

| Yer | İçinde ne var |
| --- | --- |
| `index.html` | Sayfa, arayüz ve stiller |
| `js/` | Oyunun kendisi. `game.js` ana döngü ve görevler, `core.js` arazi, yol, ağaç, `araba.js` arabalar, `usta.js` motor ustası ve modifiye, `evler.js` evler, `online.js` online, `bolge.js` şehir değiştirme |
| `bolgeler/` | Şehirler. Her şehir bir klasör, listesi `liste.js` |
| `world.json`, `chars.json` | Yeniköy haritası, insan modelleri |
| `oda.php`, `kayit.php` | Online odalar, hesaba kayıt |
| `modeller/` | Dosyadan gelen araba modelleri |
| `araclar/` | Harita ve model hazırlama, paketleme |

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

3. `test.bat` ile aç, listenin altındaki `Dene: Kocaeli` düğmesine bas.

4. Kendi yapılarını, insanlarını ve görevlerini `bolgeler/kocaeli/ek.js` içine yaz. Başlamak için `bolgeler/ornek/ek.js` dosyasını kopyala; en çok lazım olan işlevler başında yazıyor.

`hazir:false` olan şehir sitede görünmez, yalnızca kendi bilgisayarında çıkar. Bitince `true` yapılır.

## Araba modeli ekle

`.glb` dosyasını oyunun okuduğu biçime çevir, çıkan adı `js/araba.js` içindeki arabaya `model:'ad'` diye yaz:

```
python3 araclar/model_yap.py model.glb ad --on 9.32 --arka -8.85 --teker-y 1.67
```

Sayılar tekerlek merkezlerinin modeldeki yeridir. 10-30 bin üçgen idealdir, tekerlekleri oyun kendisi takar.

## Katkı

Kendi dalında çalış, bitince pull request aç. `main` dalı siteye konan sürümdür. Git komutları adım adım: [KATKI.md](KATKI.md)

- Oyunda gerçek marka logosu kullanma; modelin, sesin ya da görselin paylaşılabilir olduğundan emin ol ve kaynağını yaz.
- Göndermeden önce `test.bat` çalıştır, kırmızı kalmasın. Bir de telefon boyutunda bak.

## Kaynaklar

Yollar ve yapılar © OpenStreetMap katkıcıları (ODbL). Yükseklik: Terrain Tiles (SRTM). İnsan modelleri: MakeHuman (CC0). Steyşın, Hatchback, Sedan, Arazi aracı ve Hibrit modelleri: arkadaşlarımızın çizimi, izinleriyle. Üç boyut: three.js (MIT).
