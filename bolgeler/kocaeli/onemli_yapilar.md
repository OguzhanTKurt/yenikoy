# Kocaeli — Önemli Yapılar ve Manuel İyileştirme Raporu

Toplam **675** önemli/özel yapı tespit edildi (Tramvay parçası: 90, Tramvay durağı: 29).

Aşağıdaki yapılar prosedürel dikdörtgen bloklarla tam temsil edilemeyen, özel `.glb` modeliyle değiştirildiğinde haritanın gerçekçiliğini en çok artıracak öncelikli bölgelerdir.

### Bir bölgeyi GLB ile değiştirme komutu
```bash
python3 araclar/glb_hazirla.py kocaeli /yol/model.glb --enlem ENLEM --boylam BOYLAM --arazi-kes --tampon 2.5
```
*(Sadece bina değiştirmek ve arazinin kalmasını istiyorsan `--arazi-kes` bayrağını kaldır; kendi zemini/meydanı/tüneli olan sahne parçaları için `--arazi-kes` ekle.)*

## Büyük / Tarihi Cami (103)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P1 | **Yeni Cuma Camii** | `40.762733, 29.931065` | `1354.5, -81.4` | 36×41 m (1030 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Orhan Cami** | `40.768509, 29.919703` | `396.6, -723.3` | 29×18 m (440 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Fevziye Cami** | `40.762626, 29.925584` | `892.4, -69.6` | 24×21 m (489 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Seka Hastane Cami** | `40.764547, 29.901376` | `-1148.7, -283.1` | 26×24 m (592 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Yenidoğan Cami** | `40.767261, 29.90422` | `-909.0, -584.7` | 24×28 m (506 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Gültepe Merkez Cami** | `40.772817, 29.910848` | `-350.1, -1202.1` | 20×17 m (356 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Eren Camii** | `40.764759, 29.938812` | `2007.8, -306.7` | 44×23 m (996 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Mübeccel Bulut Cami** | `40.778029, 29.924636` | `812.5, -1781.3` | 31×30 m (913 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Fevziye Camii Musalla Taşı** | `40.762631, 29.925786` | `909.5, -70.1` | 2×1 m (1 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Fuar Cami** | `40.761103, 29.938361` | `1969.7, 99.7` | 27×22 m (597 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Mehmet ali Paşa Camii** | `40.766752, 29.953509` | `3247.0, -528.1` | 44×34 m (1441 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Zincirlikuyu Camii** | `40.771281, 29.949623` | `2919.3, -1031.4` | 40×31 m (1172 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Büyük / Tarihi Cami (443, -2356)** | `40.783204, 29.920259` | `443.4, -2356.5` | 35×18 m (567 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Tepe Üstü Cami** | `40.781008, 29.932543` | `1479.2, -2112.4` | 27×19 m (522 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Battal Gazi Cami** | `40.766607, 29.881091` | `-2859.1, -512.0` | 30×21 m (622 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Merkez Yeşil Camii** | `40.765812, 29.947236` | `2718.1, -423.6` | 22×20 m (430 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Yeni Sanayi Camii** | `40.746546, 29.949945` | `2946.5, 1717.4` | 34×24 m (749 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Fatih Camii** | `40.773964, 29.951831` | `3105.4, -1329.6` | 24×23 m (558 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Büyük / Tarihi Cami (3010, -1832)** | `40.778489, 29.9507` | `3010.1, -1832.5` | 28×17 m (472 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Mimar Sinan Camii** | `40.771824, 29.957292` | `3565.9, -1091.8` | 26×24 m (630 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Hasan Ağa Camii** | `40.768618, 29.95873` | `3687.2, -735.4` | 19×30 m (541 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Ayaztepe Cami** | `40.789681, 29.946403` | `2647.8, -3076.2` | 35×21 m (739 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Büyük / Tarihi Cami (-3736, -683)** | `40.768147, 29.870686` | `-3736.4, -683.1` | 24×20 m (479 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Büyük / Tarihi Cami (916, -3981)** | `40.797826, 29.925874` | `916.9, -3981.4` | 26×26 m (660 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| P1 | **Vezirçiftliği Ulu Cami** | `40.742751, 29.95893` | `3704.0, 2139.2` | 34×23 m (715 m²) | Özel avlu, çoklu kubbe/minare detayı için özel GLB veya düzenleme önerilir. |
| | *... ve 78 yapı daha (`onemli_yapilar.json` içinde)* | | | | |

## Tarihi / Anıt / Kule (84)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P1 | **Atatürk Anıtı** | `40.762713, 29.919012` | `338.3, -79.2` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Saat Kulesi** | `40.762843, 29.919607` | `388.4, -93.7` | 5×5 m (21 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **İzmit Saat Kulesi** | `40.76284, 29.919606` | `388.4, -93.3` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **SEKA Kağıt Fabrikası Kulesi** | `40.764683, 29.909011` | `-504.9, -298.2` | 7×7 m (50 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (556, -189)** | `40.763705, 29.921595` | `556.0, -189.4` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Akçakoca Bey Anıtı** | `40.766361, 29.92076` | `485.6, -484.6` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Canfeda Hatun Çeşmesi** | `40.76856, 29.919369` | `368.4, -729.0` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Savaş Uçağı** | `40.759851, 29.903759` | `-947.8, 238.8` | 18×13 m (96 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (882, -63)** | `40.76257, 29.92547` | `882.8, -63.3` | 3×2 m (6 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Milli Direniş Anıtı** | `40.762402, 29.925695` | `901.8, -44.7` | 3×2 m (5 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Milli Kimlik ve Direniş Anıtı** | `40.762343, 29.925716` | `903.6, -38.2` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Çerkes Sürgünü Anıtı** | `40.762321, 29.926217` | `945.8, -35.7` | 3×1 m (4 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Kabaran Çeşme** | `40.768412, 29.92764` | `1065.8, -712.5` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **İzmit Mustafa Kemal Atatürk Anıtı** | `40.762263, 29.932403` | `1467.4, -29.2` | 25×7 m (139 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Kıbrıs Barış Harekatı Anıtı** | `40.765391, 29.929963` | `1261.6, -376.9` | 5×2 m (8 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Mehmet Bey Çeşmesi** | `40.763609, 29.930998` | `1348.9, -178.8` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (1254, -1280)** | `40.773521, 29.929873` | `1254.1, -1280.4` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (1181, -1537)** | `40.775836, 29.92901` | `1181.3, -1537.6` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **17 Ağustor Deprem Anıtı** | `40.76594, 29.94072` | `2168.6, -437.8` | 4×4 m (9 m²) | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (2263, -711)** | `40.768403, 29.941848` | `2263.8, -711.6` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (2281, -716)** | `40.768444, 29.94206` | `2281.6, -716.1` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (2899, -1045)** | `40.771405, 29.949393` | `2899.9, -1045.2` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (2918, -1054)** | `40.771487, 29.949614` | `2918.5, -1054.4` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (2994, -1841)** | `40.77857, 29.950518` | `2994.8, -1841.5` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| P1 | **Tarihi / Anıt / Kule (3009, -1849)** | `40.778646, 29.950691` | `3009.3, -1849.9` | Nokta / Anıt | İkonik siluet; prosedürel kutu ile temsil edilemez, özel GLB önerilir. |
| | *... ve 59 yapı daha (`onemli_yapilar.json` içinde)* | | | | |

## Hastane Kompleksi (39)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P1 | **Kocaeli Devlet Hastanesi** | `40.76738, 29.938875` | `2013.1, -597.9` | 229×162 m (29619 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Kocaeli Entegre Sağlık Kampüsü** | `40.782726, 29.958707` | `3685.2, -2303.3` | 1052×656 m (387022 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. (Karmaşık poligon, dikdörtgen doluluk %56.) |
| P1 | **Kocaeli Şehir Hastanesi** | `40.782984, 29.960088` | `3801.6, -2332.0` | 357×180 m (47512 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Kocaeli Üniversitesi Tıp Fakültesi Hastanesi** | `40.824965, 29.91881` | `321.3, -6997.5` | 298×328 m (72582 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **SEKA Devlet Hastanesi** | `40.763826, 29.900089` | `-1257.2, -203.0` | 163×108 m (17269 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Kocaeli Üniversitesi Araştırma ve Uygulama Hastanesi/Tanı Merkezi** | `40.825193, 29.918572` | `301.2, -7022.7` | 239×148 m (18683 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. (Karmaşık poligon, dikdörtgen doluluk %52.) |
| P1 | **Kocaeli Şehir Hastanesi Fiziksel Tıp ve Rehabilitasyon (FTR)** | `40.783863, 29.955036` | `3375.7, -2429.7` | 180×75 m (10561 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Hastane Kompleksi (2065, -593)** | `40.767341, 29.9395` | `2065.7, -593.6` | 133×86 m (6304 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. (Karmaşık poligon, dikdörtgen doluluk %55.) |
| P1 | **B Blok** | `40.783465, 29.959066` | `3715.5, -2385.4` | 128×130 m (6376 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. (Karmaşık poligon, dikdörtgen doluluk %38.) |
| P1 | **Akademi Hastanesi** | `40.759505, 29.975814` | `5127.6, 277.3` | 116×61 m (6931 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **A Blok** | `40.7829, 29.961353` | `3908.3, -2322.6` | 132×124 m (6152 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. (Karmaşık poligon, dikdörtgen doluluk %37.) |
| P1 | **Özel Konak Hastanesi** | `40.764033, 29.965773` | `4281.0, -226.0` | 59×114 m (5833 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Özel Atakent Cihan Hastanesi** | `40.769944, 29.96122` | `3897.1, -882.8` | 122×66 m (4901 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. (Karmaşık poligon, dikdörtgen doluluk %60.) |
| P1 | **Hastane Kompleksi (-1257, -204)** | `40.763841, 29.900085` | `-1257.6, -204.6` | 83×24 m (1735 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Hastane Kompleksi (-1297, -240)** | `40.764166, 29.899617` | `-1297.1, -240.7` | 41×62 m (1560 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. (Karmaşık poligon, dikdörtgen doluluk %62.) |
| P1 | **KOÜ Tıp Fakültesi D Blok** | `40.824761, 29.920299` | `446.8, -6974.7` | 108×59 m (6074 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Hastane Kompleksi (-1201, -189)** | `40.763707, 29.900755` | `-1201.1, -189.7` | 73×20 m (1136 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Hastane Kompleksi (2038, -632)** | `40.767693, 29.939171` | `2038.1, -632.6` | 57×32 m (1485 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Hastane Kompleksi (-1308, -219)** | `40.763978, 29.899478` | `-1308.8, -219.8` | 27×16 m (439 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Hastane Kompleksi (-1325, -162)** | `40.763462, 29.899277` | `-1325.7, -162.4` | 16×10 m (165 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Hastane Kompleksi (4271, -216)** | `40.763945, 29.96566` | `4271.5, -216.2` | 77×36 m (2030 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Hastane Kompleksi (2061, -639)** | `40.767753, 29.939448` | `2061.4, -639.4` | 24×4 m (82 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **VM Medical Park** | `40.758651, 29.980382` | `5512.8, 372.2` | 98×29 m (2806 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| P1 | **Gölcük Necati Çelik İhsaniye Semt Polikliniği** | `40.705859, 29.840457` | `-6285.2, 6239.0` | 112×78 m (5281 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. (Karmaşık poligon, dikdörtgen doluluk %60.) |
| P1 | **42 Evler Aile Sağlığı Merkezi** | `40.758725, 29.950543` | `2996.8, 364.0` | 26×17 m (313 m²) | Çok bloklu kompleks yapı; standart kutularla bölünük kalır. |
| | *... ve 14 yapı daha (`onemli_yapilar.json` içinde)* | | | | |

## AVM / Büyük Ticaret Merkezi (32)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P1 | **Symbol AVM** | `40.758225, 29.979533` | `5441.2, 419.5` | 256×157 m (28310 m²) | 28309 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **Eski Real AVM Binası** | `40.763533, 29.949171` | `2881.2, -170.3` | 142×187 m (21467 m²) | 21466 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **Eski Carrefour AVM Binası** | `40.760005, 29.943599` | `2411.4, 221.7` | 146×137 m (17828 m²) | 17828 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **Kipa Alışveriş Merkezi** | `40.757937, 29.848911` | `-5572.4, 451.5` | 146×148 m (18908 m²) | 18908 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **NCity AVM** | `40.759849, 29.934429` | `1638.2, 239.0` | 193×85 m (12195 m²) | 12194 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (5290, 321)** | `40.759105, 29.977741` | `5290.1, 321.8` | 161×103 m (13315 m²) | 13315 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (2779, 892)** | `40.753968, 29.947959` | `2779.0, 892.6` | 99×100 m (8406 m²) | 8405 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **Solin Efe Ticaret Merkezi** | `40.745503, 29.96053` | `3838.9, 1833.3` | 116×82 m (7817 m²) | 7816 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **Dolphin Center AVM** | `40.764159, 29.940119` | `2118.0, -240.0` | 73×83 m (5826 m²) | 5826 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **Belediye İş Hanı** | `40.76341, 29.925786` | `909.4, -156.7` | 81×61 m (3551 m²) | 3551 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (2541, 735)** | `40.755377, 29.945144` | `2541.6, 736.0` | 99×51 m (4503 m²) | 4502 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (2389, 54)** | `40.761506, 29.94334` | `2389.6, 54.9` | 160×23 m (3687 m²) | 3687 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (2575, 817)** | `40.754645, 29.945549` | `2575.8, 817.4` | 112×33 m (3591 m²) | 3591 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (2668, 882)** | `40.754061, 29.946649` | `2668.5, 882.3` | 112×32 m (3592 m²) | 3592 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (2689, 921)** | `40.753707, 29.946893` | `2689.1, 921.6` | 88×56 m (3591 m²) | 3590 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **Arasta Park AVM** | `40.766734, 29.97692` | `5220.9, -526.1` | 103×54 m (5381 m²) | 5381 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **ÖZÜER Mobilya AVM** | `40.761866, 29.958956` | `3706.2, 14.9` | 82×53 m (2744 m²) | 2743 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. (Karmaşık poligon, dikdörtgen doluluk %63.) |
| P1 | **Ekcan Plaza** | `40.759679, 29.975089` | `5066.5, 257.9` | 79×60 m (3878 m²) | 3878 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (7378, 725)** | `40.755468, 30.002509` | `7378.5, 725.9` | 121×48 m (5795 m²) | 5795 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (7354, 842)** | `40.754416, 30.002219` | `7354.1, 842.8` | 118×49 m (5747 m²) | 5746 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **Kocaeli Üniversitesi Tekno Park A.Ş.** | `40.703596, 29.884306` | `-2588.0, 6490.6` | 88×89 m (5387 m²) | 5386 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (3903, 2915)** | `40.735763, 29.961299` | `3903.8, 2915.8` | 98×40 m (3611 m²) | 3611 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (7324, 983)** | `40.75315, 30.00187` | `7324.6, 983.5` | 116×48 m (5600 m²) | 5600 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (7399, 1000)** | `40.752998, 30.002757` | `7399.4, 1000.4` | 43×117 m (5021 m²) | 5020 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| P1 | **AVM / Büyük Ticaret Merkezi (7430, 859)** | `40.754267, 30.003131` | `7430.9, 859.4` | 117×43 m (4999 m²) | 4998 m² geniş/karmaşık taban alanı; cam cephe ve giriş meydanı özel işlenmeli. |
| | *... ve 7 yapı daha (`onemli_yapilar.json` içinde)* | | | | |

## Gar / Otogar / Ulaşım Merkezi (16)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P1 | **Gar / Otogar / Ulaşım Merkezi (-1320, -97)** | `40.762881, 29.899342` | `-1320.2, -97.9` | 253×28 m (6982 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Gölcük Otobüs Terminali** | `40.7103, 29.839854` | `-6336.0, 5745.5` | 106×167 m (10820 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. (Karmaşık poligon, dikdörtgen doluluk %61.) |
| P1 | **Gar / Otogar / Ulaşım Merkezi (-5151, -7)** | `40.762069, 29.853897` | `-5152.0, -7.7` | 231×132 m (7717 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. (Karmaşık poligon, dikdörtgen doluluk %25.) |
| P1 | **İzmit Garı** | `40.76181, 29.917688` | `226.7, 21.1` | 58×32 m (1573 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Gar / Otogar / Ulaşım Merkezi (258, 65)** | `40.761415, 29.918062` | `258.2, 65.0` | 70×28 m (1094 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. (Karmaşık poligon, dikdörtgen doluluk %55.) |
| P1 | **İzmit** | `40.761394, 29.917699` | `227.6, 67.4` | Nokta / Anıt | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Batı Terminali** | `40.762941, 29.911498` | `-295.3, -104.5` | Nokta / Anıt | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Kırkikievler** | `40.762027, 29.945477` | `2569.7, -3.0` | Nokta / Anıt | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Kocaeli Şehirlerarası Otobüs Terminali** | `40.776101, 29.974229` | `4994.0, -1567.1` | Nokta / Anıt | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Gar / Otogar / Ulaşım Merkezi (-6334, 5740)** | `40.710347, 29.839873` | `-6334.5, 5740.3` | 88×45 m (2441 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. (Karmaşık poligon, dikdörtgen doluluk %61.) |
| P1 | **Safiport Güvenlik** | `40.754168, 29.837665` | `-6520.6, 870.4` | 34×15 m (505 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Derince İstasyon** | `40.754562, 29.834052` | `-6825.3, 826.5` | 39×16 m (556 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Derince** | `40.75434, 29.834333` | `-6801.6, 851.3` | Nokta / Anıt | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Köseköy** | `40.748898, 30.006211` | `7690.7, 1456.0` | Nokta / Anıt | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Büyükderbent Tren İstasyonu** | `40.709945, 30.110287` | `16466.0, 5785.0` | 33×10 m (286 m²) | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |
| P1 | **Büyük Derbent** | `40.710229, 30.110344` | `16470.8, 5753.4` | Nokta / Anıt | Peronlar, sundurma ve geniş meydan bağlantısı özel işlenmeli. |

## Müze / Turistik Yapı (15)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P1 | **Seka Mehmet Ali Kağıtçı Kağıt Müzesi** | `40.762388, 29.908091` | `-582.6, -43.1` | 327×209 m (37677 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. (Karmaşık poligon, dikdörtgen doluluk %55.) |
| P1 | **Kocaeli Etnografya ve Arkeoloji Müzesi** | `40.762531, 29.915893` | `75.3, -59.1` | 53×31 m (1397 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **TCG Gayret** | `40.76015, 29.916764` | `148.7, 205.6` | 118×12 m (1163 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Eski İzmit Tren Garı** | `40.761971, 29.916287` | `108.5, 3.2` | 49×10 m (470 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **TCG Hızırreis** | `40.760138, 29.916619` | `136.5, 207.0` | 84×5 m (302 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Atatürk, Redif ve Etnografya Müzesi** | `40.764014, 29.921356` | `535.9, -223.8` | 53×13 m (533 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Kasr-ı Hümayün Av Köşkü** | `40.763093, 29.920608` | `472.9, -121.4` | 20×18 m (318 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Gayret Gemi Müzesi** | `40.760384, 29.916833` | `154.5, 179.6` | Nokta / Anıt | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Kasr-ı Hümayun Saray Müzesi** | `40.763044, 29.920616` | `473.5, -116.0` | Nokta / Anıt | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Seka Kağıt Müzesi Dokümantasyon Merkezi** | `40.760711, 29.906586` | `-709.4, 143.3` | Nokta / Anıt | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Sanatçı Ali Efendi Konağı Etnografya Müzesi** | `40.768098, 29.924699` | `817.8, -677.7` | 15×12 m (177 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Thököly İmre Anı Evi** | `40.761973, 29.90005` | `-1260.6, 3.0` | Nokta / Anıt | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **Santa Barbara Kutsal alanı (Hristiyan)** | `40.775768, 29.928849` | `1167.7, -1530.0` | 4×2 m (10 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **İzmit Deprem Farkındalık ve Anma Müzesi** | `40.782313, 29.951547` | `3081.5, -2257.4` | 30×16 m (462 m²) | Özgün cephe ve çevre düzenlemesi gerektirir. |
| P1 | **İzmit Deprem Anma ve Farkındalık Müzesi** | `40.782594, 29.9537` | `3263.1, -2288.7` | Nokta / Anıt | Özgün cephe ve çevre düzenlemesi gerektirir. |

## Stadyum / Spor Kompleksi (2)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P1 | **KOU stadyum** | `40.814302, 29.920109` | `430.8, -5812.4` | 180×94 m (15135 m²) | Eğrisel tribün/çatı yapısı nedeniyle özel GLB gerekir. |
| P1 | **Cephanelik Stadyumu** | `40.782321, 29.9548` | `3355.8, -2258.3` | 121×85 m (10197 m²) | Eğrisel tribün/çatı yapısı nedeniyle özel GLB gerekir. |

## Çok Büyük / Karmaşık Bina (156)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P2 | **Çok Büyük / Karmaşık Bina (5789, -129)** | `40.763162, 29.983659` | `5789.1, -129.1` | 530×108 m (51146 m²) | 51146 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Modern Hayvan Satış ve Kurban Kesim Alanı proje alanı** | `40.804847, 29.844148` | `-5974.1, -4761.7` | 444×188 m (58976 m²) | 58975 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (9115, -1090)** | `40.771809, 30.02311` | `9115.5, -1090.1` | 282×124 m (34468 m²) | 34467 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (10076, 12)** | `40.761886, 30.034504` | `10076.2, 12.6` | 572×113 m (41198 m²) | 41198 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. (Karmaşık poligon, dikdörtgen doluluk %63.) |
| P2 | **Çok Büyük / Karmaşık Bina (10392, 325)** | `40.759074, 30.038253` | `10392.3, 325.1` | 261×267 m (43824 m²) | 43823 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. (Karmaşık poligon, dikdörtgen doluluk %62.) |
| P2 | **Çok Büyük / Karmaşık Bina (10308, 47)** | `40.761569, 30.03726` | `10308.6, 47.9` | 337×120 m (29841 m²) | 29841 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (10908, 1009)** | `40.752917, 30.044373` | `10908.3, 1009.4` | 331×154 m (41308 m²) | 41308 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Posco Assan Demir Çelik** | `40.776551, 30.045109` | `10970.4, -1617.1` | 748×132 m (69559 m²) | 69558 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (11041, -2639)** | `40.785751, 30.045952` | `11041.4, -2639.5` | 682×254 m (88979 m²) | 88979 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. (Karmaşık poligon, dikdörtgen doluluk %51.) |
| P2 | **Çok Büyük / Karmaşık Bina (2295, -258)** | `40.764329, 29.942228` | `2295.8, -258.8` | 170×163 m (20012 m²) | 20011 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (-3046, 5778)** | `40.71, 29.878865` | `-3046.8, 5778.9` | 210×118 m (22991 m²) | 22991 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (-2913, 5593)** | `40.711668, 29.880445` | `-2913.6, 5593.5` | 225×129 m (22221 m²) | 22220 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Zırhlı Gross** | `40.75428, 29.965277` | `4239.2, 858.0` | 160×125 m (19463 m²) | 19463 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (9375, -1072)** | `40.77165, 30.026191` | `9375.3, -1072.4` | 202×131 m (22407 m²) | 22406 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (11531, -1498)** | `40.775482, 30.051759` | `11531.1, -1498.3` | 111×290 m (22584 m²) | 22583 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (-3554, 347)** | `40.758872, 29.872843` | `-3554.6, 347.6` | 152×103 m (15629 m²) | 15628 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (-4161, 4037)** | `40.725667, 29.865649` | `-4161.2, 4037.7` | 199×88 m (17468 m²) | 17468 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (2297, 228)** | `40.759945, 29.942251` | `2297.7, 228.4` | 156×105 m (13676 m²) | 13676 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (10279, -1004)** | `40.771042, 30.03692` | `10279.9, -1004.9` | 110×181 m (18123 m²) | 18123 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Yüksek Güvenlikli Adli Psikiyatri Hastane** | `40.780583, 29.959946` | `3789.7, -2065.2` | 192×130 m (12798 m²) | 12797 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. (Karmaşık poligon, dikdörtgen doluluk %51.) |
| P2 | **Çok Büyük / Karmaşık Bina (13836, 1284)** | `40.750441, 30.079099` | `13836.3, 1284.6` | 162×132 m (19735 m²) | 19735 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Seka Film Platosu** | `40.763265, 29.906635` | `-705.3, -140.6` | 206×78 m (8336 m²) | 8335 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. (Karmaşık poligon, dikdörtgen doluluk %52.) |
| P2 | **Arkoc Maden Makinaları** | `40.710757, 29.896231` | `-1582.6, 5694.8` | 120×106 m (12334 m²) | 12334 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (-3655, 355)** | `40.758805, 29.871649` | `-3655.2, 355.1` | 140×79 m (10093 m²) | 10092 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| P2 | **Çok Büyük / Karmaşık Bina (9259, -1053)** | `40.77148, 30.02482` | `9259.6, -1053.5` | 185×107 m (14131 m²) | 14131 m² taban alanı; dikdörtgen yaklaşımla şekli bozulur. |
| | *... ve 131 yapı daha (`onemli_yapilar.json` içinde)* | | | | |

## Büyük Sanayi Tesisi / Fabrika (119)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P2 | **Büyük Sanayi Tesisi / Fabrika (4280, 2696)** | `40.737733, 29.965769` | `4280.7, 2696.8` | 268×142 m (30465 m²) | 30464 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (5994, 677)** | `40.7559, 29.986095` | `5994.5, 678.0` | 417×102 m (32246 m²) | 32245 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Ford Otosan** | `40.723494, 29.858501` | `-4763.8, 4279.2` | 251×139 m (30195 m²) | 30194 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (5513, 3660)** | `40.729065, 29.980393` | `5513.8, 3660.2` | 302×172 m (34360 m²) | 34359 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Ford Otosan** | `40.723092, 29.85505` | `-5054.8, 4323.9` | 328×268 m (72770 m²) | 72770 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Ford Otosan** | `40.720376, 29.858111` | `-4796.7, 4625.7` | 462×239 m (108252 m²) | 108251 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (6967, 816)** | `40.754653, 29.997635` | `6967.5, 816.5` | 247×490 m (84003 m²) | 84002 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (7150, -659)** | `40.767931, 29.999801` | `7150.2, -659.1` | 287×229 m (56658 m²) | 56658 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Ford Otosan** | `40.72121, 29.847926` | `-5655.5, 4533.1` | 366×350 m (107265 m²) | 107264 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (7217, 1009)** | `40.752918, 30.000595` | `7217.1, 1009.3` | 345×108 m (31373 m²) | 31373 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Ford Otosan** | `40.717067, 29.851594` | `-5346.2, 4993.5` | 510×332 m (141930 m²) | 141930 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Ford Otosan** | `40.718635, 29.847909` | `-5656.9, 4819.2` | 256×138 m (30704 m²) | 30704 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (11127, 874)** | `40.754134, 30.046972` | `11127.4, 874.1` | 149×329 m (45009 m²) | 45008 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (3947, 3143)** | `40.73371, 29.961818` | `3947.5, 3143.9` | 118×209 m (23648 m²) | 23648 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (11632, 5050)** | `40.716556, 30.052958` | `11632.2, 5050.3` | 390×324 m (105102 m²) | 105102 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (12247, 3714)** | `40.728576, 30.060254` | `12247.4, 3714.5` | 235×216 m (35205 m²) | 35205 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (4741, 3498)** | `40.730523, 29.971238` | `4741.9, 3498.1` | 254×133 m (24140 m²) | 24139 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (11859, 5254)** | `40.714714, 30.055658` | `11859.8, 5255.0` | 454×190 m (64801 m²) | 64801 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Winsa** | `40.72925, 30.057915` | `12050.2, 3639.5` | 144×203 m (27700 m²) | 27699 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (5818, 623)** | `40.75639, 29.98401` | `5818.7, 623.4` | 101×232 m (22008 m²) | 22007 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (6650, -686)** | `40.768179, 29.993872` | `6650.3, -686.7` | 226×103 m (22168 m²) | 22168 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Ford Otosan** | `40.722108, 29.858665` | `-4750.0, 4433.2` | 248×118 m (21345 m²) | 21344 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (4361, 2554)** | `40.739017, 29.966722` | `4361.0, 2554.1` | 466×65 m (18710 m²) | 18709 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. (Karmaşık poligon, dikdörtgen doluluk %61.) |
| P2 | **Büyük Sanayi Tesisi / Fabrika (-2726, 5836)** | `40.709477, 29.882668` | `-2726.1, 5837.0` | 177×152 m (19809 m²) | 19808 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| P2 | **Büyük Sanayi Tesisi / Fabrika (6859, -361)** | `40.765256, 29.996351` | `6859.2, -361.8` | 201×101 m (20148 m²) | 20148 m² dev endüstriyel tesis; silo/baca/hangar düzeni özel işlenebilir. |
| | *... ve 94 yapı daha (`onemli_yapilar.json` içinde)* | | | | |

## Üniversite / Kampüs (47)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P2 | **Kocaeli Üniversitesi Umuttepe Yerleşkesi** | `40.818985, 29.919776` | `402.7, -6332.8` | 1405×1762 m (1440754 m²) | Geniş kampüs ve özgün fakülte binaları. (Karmaşık poligon, dikdörtgen doluluk %58.) |
| P2 | **Kocaeli Üniversitesi Diş Hekimliği Fakültesi** | `40.707774, 29.975199` | `5075.8, 6026.2` | 160×230 m (32298 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Kocaeli Üniversitesi Arslanbey Yerleşkesi** | `40.710412, 30.026131` | `9370.2, 5733.1` | 1087×992 m (556320 m²) | Geniş kampüs ve özgün fakülte binaları. (Karmaşık poligon, dikdörtgen doluluk %51.) |
| P2 | **Kocaeli Üniversitesi Atçılık Meslek Yüksekokulu** | `40.744166, 30.023488` | `9147.4, 1981.9` | 298×135 m (26620 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Kocaeli Üniversitesi Kartepe Yerleşkesi** | `40.707844, 30.100891` | `15673.8, 6018.4` | 370×219 m (48585 m²) | Geniş kampüs ve özgün fakülte binaları. (Karmaşık poligon, dikdörtgen doluluk %59.) |
| P2 | **Kocaeli Üniversitesi Anıtpark Kampüsü** | `40.765884, 29.939775` | `2089.0, -431.6` | 96×67 m (6135 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Mimarlık ve Tasarım Fakültesi** | `40.766012, 29.939624` | `2076.2, -445.9` | 70×21 m (1258 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Sosyal Tesisler** | `40.821136, 29.92749` | `1053.2, -6571.9` | 94×75 m (4961 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Kocaeli Üniversitesi Nuh Çimento Prof. Dr. Baki Komşuoğlu Meslek Yüksekokulu** | `40.751137, 30.054495` | `11761.8, 1207.2` | 174×68 m (9256 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Güzel Sanatlar Fakültesi** | `40.765898, 29.940203` | `2125.1, -433.2` | 47×21 m (832 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Tıp Fakültesi Laboratuvar Binası/ Sağlık Bilimleri Enstitüsü** | `40.816698, 29.912517` | `-209.4, -6078.7` | 117×32 m (3173 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Kocaeli Üniversitesi İlahiyat Fakültesi** | `40.812676, 29.920271` | `444.4, -5631.7` | 110×28 m (2570 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Eğitim Fakültesi** | `40.821917, 29.924833` | `829.1, -6658.7` | 53×71 m (2798 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **İktisadi ve İdari Bilimler Fakültesi** | `40.822523, 29.924163` | `772.6, -6726.1` | 75×56 m (2829 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Teknoloji Fakültesi** | `40.821764, 29.920023` | `423.5, -6641.6` | 59×51 m (2508 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Kocaeli Üniversitesi Hastanesi C Blok Kögem** | `40.823555, 29.917505` | `211.2, -6840.7` | 68×64 m (2655 m²) | Geniş kampüs ve özgün fakülte binaları. (Karmaşık poligon, dikdörtgen doluluk %61.) |
| P2 | **Kocaeli Üniversitesi Spor Bilimleri Fakültesi** | `40.816892, 29.919282` | `361.0, -6100.2` | 68×68 m (1953 m²) | Geniş kampüs ve özgün fakülte binaları. (Karmaşık poligon, dikdörtgen doluluk %42.) |
| P2 | **İletişim Fakültesi** | `40.823113, 29.92341` | `709.1, -6791.6` | 55×69 m (2528 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Kocaeli Üniversitesi Tıp Fakültesi** | `40.82417, 29.918261` | `274.9, -6909.0` | 67×57 m (2586 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Kocaeli Üniversitesi Sağlık Bilimleri Fakültesi** | `40.816735, 29.911583` | `-288.1, -6082.8` | 57×44 m (1842 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Sosyal Tesisler** | `40.821402, 29.928901` | `1172.1, -6601.5` | 63×56 m (2313 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Fen - Edebiyat Fakültesi A Blok** | `40.82089, 29.920456` | `460.1, -6544.5` | 52×54 m (2144 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Kocaeli Üniversitesi Rektörlüğü** | `40.822451, 29.92215` | `602.9, -6718.1` | 87×38 m (2237 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Hukuk Fakültesi** | `40.821613, 29.926122` | `937.7, -6625.0` | 39×61 m (2029 m²) | Geniş kampüs ve özgün fakülte binaları. |
| P2 | **Prof. Dr Baki Komsuoğlu Kültür ve Kongre Merkezi** | `40.822353, 29.920843` | `492.7, -6707.2` | 43×62 m (1858 m²) | Geniş kampüs ve özgün fakülte binaları. |
| | *... ve 22 yapı daha (`onemli_yapilar.json` içinde)* | | | | |

## Kamu / Kültür / Kongre Binası (46)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P2 | **Alev Alatlı Kütüphanesi** | `40.760594, 29.937201` | `1871.9, 156.2` | 202×35 m (5657 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Kocaeli Adliyesi** | `40.763555, 29.939821` | `2092.8, -172.8` | 137×50 m (4883 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Kocaeli Büyükşehir Belediyesi** | `40.760347, 29.933033` | `1520.5, 183.7` | 60×90 m (2832 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. (Karmaşık poligon, dikdörtgen doluluk %51.) |
| P2 | **Sabancı Kültür Merkezi** | `40.76054, 29.931744` | `1411.8, 162.3` | 59×40 m (1966 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **İzmit Halk Eğitim Merkezi** | `40.764355, 29.921234` | `525.6, -261.7` | 54×23 m (957 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **TCDD İzmit 11 Bölge Bakım Müdürlüğü** | `40.761996, 29.912349` | `-223.6, 0.4` | 30×12 m (352 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Kocaeli İl Ambulans Servisi Başhekimliği** | `40.755532, 29.950589` | `3000.8, 718.8` | 53×76 m (2694 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Kocaeli Büyükşehir Belediyesi Zabıta Dairesi Başkanlığı ve Ulaşım Dairesi Başkanlığı** | `40.763985, 29.896996` | `-1518.0, -220.6` | 15×94 m (1395 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **İl Sosyal Hizmetler Müdürlüğü Aile Danışma Bürosu** | `40.763592, 29.916093` | `92.1, -176.9` | 11×9 m (96 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **İSU Genel Müdürlüğü** | `40.764041, 29.895649` | `-1631.6, -226.8` | 47×29 m (1257 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **İzmit Belediyesi** | `40.764744, 29.929843` | `1251.5, -305.0` | 35×37 m (939 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **İzmit Meteoroloji Müdürlüğü** | `40.766708, 29.91754` | `214.1, -523.2` | 24×15 m (326 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **İzmit Halk Kütüphanesi** | `40.763762, 29.92386` | `747.1, -195.8` | 33×23 m (496 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **K.B.B. Deniz Ulaşım Şube Müdürlüğü** | `40.760665, 29.92313` | `685.5, 148.4` | 20×14 m (231 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Turgut Mahallesi Muhtarlığı** | `40.768597, 29.915419` | `35.4, -733.1` | 16×9 m (133 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **İzmit Belediyesi Aso Müdürlüğü** | `40.772923, 29.908531` | `-545.5, -1213.9` | 40×22 m (614 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Sosyal Güvenlik Kurumu (SGK)** | `40.761953, 29.928201` | `1113.1, 5.2` | 21×16 m (347 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **ULAŞIM DAİRESİ BAŞKANLIĞI** | `40.764472, 29.897134` | `-1506.4, -274.7` | 14×41 m (574 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Gültepe Muhtarlığı** | `40.772326, 29.912861` | `-180.3, -1147.5` | 13×17 m (215 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Fatih Muhtarlığı** | `40.770824, 29.908209` | `-572.6, -980.7` | 11×9 m (90 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **İzmit Orman İşletme Müdürlüğü** | `40.767307, 29.941082` | `2199.2, -589.8` | 30×29 m (504 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Süleyman Demirel Kültür Merkezi** | `40.76582, 29.975828` | `5128.8, -424.5` | 60×40 m (2379 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **KBB Barınma. Konaklama ve Sosyal Yardım Merkezi** | `40.762463, 29.871612` | `-3658.3, -51.5` | 30×13 m (384 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Cumhuriyet Mahallesi Muhtarlığı** | `40.761946, 29.87644` | `-3251.2, 6.0` | 8×6 m (42 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| P2 | **Aile ve Sosyal Hizmetler İl Müdürlüğü** | `40.764934, 29.95969` | `3768.1, -326.1` | 22×15 m (289 m²) | Temsili şehir yapısı; özgün cephe detayı kazandırır. |
| | *... ve 21 yapı daha (`onemli_yapilar.json` içinde)* | | | | |

## Kıyı / Marina / İskele (16)

| Öncelik | Yapı Adı | Enlem, Boylam | Oyun `(x, z)` | Ölçü / Alan | Not |
| :---: | --- | --- | --- | --- | --- |
| P2 | **Kıyı / Marina / İskele (-2780, 5087)** | `40.716221, 29.882021` | `-2780.7, 5087.5` | 268×158 m (10966 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. (Karmaşık poligon, dikdörtgen doluluk %25.) |
| P2 | **Ford Otosan Rıhtım** | `40.729452, 29.855811` | `-4990.7, 3617.1` | 356×67 m (7310 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. (Karmaşık poligon, dikdörtgen doluluk %30.) |
| P2 | **Kıyı / Marina / İskele (-250, 237)** | `40.759861, 29.912026` | `-250.7, 237.7` | 116×19 m (1804 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (-436, 334)** | `40.758987, 29.909824` | `-436.4, 334.9` | 50×22 m (750 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (-402, 297)** | `40.759326, 29.910224` | `-402.7, 297.2` | 54×34 m (615 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (155, 154)** | `40.760606, 29.916842` | `155.4, 154.9` | 39×5 m (105 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (-1126, 404)** | `40.758356, 29.901635` | `-1126.9, 405.0` | 79×16 m (831 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (-527, 351)** | `40.758836, 29.908739` | `-527.9, 351.6` | 32×7 m (230 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (-1396, 430)** | `40.758124, 29.898435` | `-1396.7, 430.8` | 56×19 m (746 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (-2352, 4951)** | `40.717443, 29.887099` | `-2352.6, 4951.7` | 20×18 m (361 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (-6897, 4355)** | `40.722812, 29.833194` | `-6897.6, 4355.1` | 57×7 m (407 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (20402, 4937)** | `40.717572, 30.156969` | `20402.1, 4937.4` | 21×15 m (316 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (22411, 4211)** | `40.724104, 30.180795` | `22411.0, 4211.4` | 77×31 m (1291 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. (Karmaşık poligon, dikdörtgen doluluk %54.) |
| P2 | **Kıyı / Marina / İskele (20931, 5492)** | `40.712574, 30.16325` | `20931.7, 5492.8` | 39×8 m (140 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (20956, 5494)** | `40.712561, 30.163547` | `20956.8, 5494.3` | 35×8 m (113 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
| P2 | **Kıyı / Marina / İskele (21005, 5500)** | `40.712507, 30.164123` | `21005.3, 5500.2` | 8×33 m (99 m²) | Deniz üstü iskele/rıhtım detayları özel modelle çok daha gerçekçi olur. |
