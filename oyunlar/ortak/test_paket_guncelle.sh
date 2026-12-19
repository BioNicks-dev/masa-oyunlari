#!/bin/sh
# test_paket/ altındaki oyun kopyalarını güncel oyun klasörlerinden yeniler (test, kural ve ekran görüntüsü dosyaları hariç).
cd "$(dirname "$0")/.." || exit 1
for o in pisti duz-okey okey101 batak pis-yedili; do
  rm -rf "test_paket/$o"; mkdir -p "test_paket/$o"
  for f in index.html style.css tema.css okey-ortak.css ortak.css playgama-bridge.js playgama-bridge-config.json logo.svg; do [ -e "$o/$f" ] && cp "$o/$f" "test_paket/$o/"; done
  cp -R "$o/js" "$o/ses" "$o/font" "test_paket/$o/"
done
mkdir -p test_paket/font; cp ortak/font/*.woff2 ortak/font/OFL.txt test_paket/font/; cp ortak/ortak.css test_paket/ortak.css
echo "test_paket güncellendi"
