// Oyundaki bölgeler (DLC). Yeni şehir eklemek için buraya bir satır, yanına da aynı adla bir klasör eklenir.
//   ad     görünen ad                      alt    tabelanın alt yazısı
//   kod    iki harf, online oda için       yer    [enlem, boylam], uzaklık hesabı için
//   harita harita dosyası                  ek     isteğe bağlı: bölgeye özel script
//   hazir  true olunca herkese açılır; false iken yalnızca kendi bilgisayarında görünür
//   cikis  [x, z, dışarı bakan açı]: otoban çıkışı. Yazılmazsa harita dosyasındaki kullanılır
//   basla  [x, z, açı]: doğrudan açılışta başlangıç konumu (isteğe bağlı)
//   varis  [x, z, açı]: araçla gelince başlangıç konumu (isteğe bağlı)
//   gise   [x, z, dışarı bakan açı]: ikinci otoban çıkışı (isteğe bağlı)
//   gir    çıkış ve giriş ayrı yollardaysa giriş yolunun sağa uzaklığı (m)
//   agir   true: büyük bölge; 3 GB altı telefonda açılmaz, açılırken çökerse Yeniköy'e dönülür
//   harita, ek adreslerindeki ?v= sayısı dosya değişince artırılır; yoksa tarayıcı eskisini gösterir
//   guney  haritanın güney kenarı (z, m); yazılmazsa 7000. Harita dosyası da bu boyda olmalı
//   otogar {ad, x, z}: şehirlerarası otobüs durağı (isteğe bağlı)
'use strict';
const BOLGELER={
  yenikoy:{ad:'Yeniköy',alt:'Solak, Suşehri · rakım 891 m',kod:'YK',yer:[40.1748,38.1395],harita:'world.json?v=5',hazir:true,cikis:[-6918,-4064,.71],otogar:{ad:'Suşehri Otogarı'}},
  kocaeli:{ad:'Kocaeli',alt:'İzmit Körfezi · Akçaray · Başiskele',kod:'KC',yer:[40.7620,29.9150],harita:'bolgeler/kocaeli/harita.json?v=27',ek:'bolgeler/kocaeli/ek.js?v=27',ozel:'bolgeler/kocaeli/ozel.json',hazir:true,agir:true,guney:9000,gir:17,basla:[1320,-75,1.57],varis:[4937,-1864,2.74],gise:[4926,-1802,-.38],otogar:{ad:'İzmit Otogarı',x:4994,z:-1567},duraklar:[{ad:'KOSTÜ',x:-2572,z:7072}],yerler:[[-2600,7030,'KOSTÜ',90],[-2534,7028,'Fika Kahve',30]]},
  ornek:{ad:'Örnek Bölge',alt:'Kopyalayıp başlamak için',kod:'OR',yer:[40.76,29.92],harita:'bolgeler/ornek/harita.json',ek:'bolgeler/ornek/ek.js',hazir:false},
};
