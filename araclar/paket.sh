#!/bin/sh
# Siteye yüklenecek zip: bash araclar/paket.sh 16   (sayı her sürümde artar, tarayıcılar eski dosyayı kullanmasın)
set -e
V=${1:?sürüm numarası yaz, örneğin: bash araclar/paket.sh 17}
cd "$(dirname "$0")/.."
rm -rf paket yenikoy.zip && mkdir paket
cp -r index.html gizlilik.html yenikoy.webmanifest world.json chars.json kayit.php oda.php js img modeller bolgeler paket/
cd paket
perl -pi -e "s#((?:js|bolgeler)/[a-z]+\.js)\"#\$1?v=$V\"#g" index.html
rm -rf js/test.js bolgeler/ornek bolgeler/*/*.png bolgeler/*/*.md bolgeler/*/onemli_yapilar.json
perl -pi -e "s#fetch\('chars.json'\)#fetch('chars.json?v=3')#" js/rig.js
zip -qr -9 ../yenikoy.zip . && cd .. && rm -rf paket
ls -l yenikoy.zip
