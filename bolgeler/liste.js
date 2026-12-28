// Oyundaki bölgeler (DLC). Yeni şehir eklemek için buraya bir satır, yanına da aynı adla bir klasör eklenir.
//   ad     görünen ad                      alt    tabelanın alt yazısı
//   kod    iki harf, online oda için       yer    [enlem, boylam], uzaklık hesabı için
//   harita harita dosyası                  ek     isteğe bağlı: bölgeye özel script
//   hazir  true olunca herkese açılır; false iken yalnızca kendi bilgisayarında görünür
//   cikis  [x, z, dışarı bakan açı]: otoban çıkışı. Yazılmazsa harita dosyasındaki kullanılır
'use strict';
const BOLGELER={
  yenikoy:{ad:'Yeniköy',alt:'Solak, Suşehri · rakım 891 m',kod:'YK',yer:[40.1748,38.1395],harita:'world.json?v=5',hazir:true,cikis:[-6918,-4064,.71]},
  ornek:{ad:'Örnek Bölge',alt:'Kopyalayıp başlamak için',kod:'OR',yer:[40.76,29.92],harita:'bolgeler/ornek/harita.json',ek:'bolgeler/ornek/ek.js',hazir:false},
};
