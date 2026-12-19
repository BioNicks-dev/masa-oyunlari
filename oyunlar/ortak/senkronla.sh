#!/bin/sh
# Ortak dosyaları 5 oyun klasörüne kopyalar (TEK KAYNAK: ortak/). Okey motoru için ayrıca: node okey-motoru/sync.mjs
#   platform.js, ses.js -> <oyun>/js/ ; playgama-bridge.js, ortak.css -> <oyun>/ ; font/ -> <oyun>/font/ ;
#   ogretici.js, zar.js, deste.js, kutlama.js -> <oyun>/js/ ; ses/*.ogg -> <oyun>/ses/ (ortak/ses'te olmayan eski .ogg silinir)
# playgama-bridge-config.json her oyunun kendi klasöründedir (burada dokunulmaz).
cd "$(dirname "$0")/.." || exit 1
for o in pisti batak pis-yedili duz-okey okey101; do
  mkdir -p "$o/js" "$o/font" "$o/ses"
  cp ortak/platform.js "$o/js/platform.js"
  cp ortak/ses.js "$o/js/ses.js"
  cp ortak/ogretici.js ortak/zar.js ortak/deste.js ortak/kutlama.js "$o/js/"
  cp ortak/bridge/playgama-bridge.js "$o/playgama-bridge.js"
  cp ortak/ortak.css "$o/ortak.css"
  cp ortak/font/*.woff2 ortak/font/OFL.txt "$o/font/"
  for f in "$o"/ses/*.ogg; do [ -e "ortak/ses/$(basename "$f")" ] || rm -f "$f"; done
  cp ortak/ses/*.ogg "$o/ses/"
done
for o in pisti batak pis-yedili; do cp kart-motoru/kart.js "$o/js/motor/kart.js"; done
node okey-motoru/sync.mjs
echo "senkron tamam: platform, ses, ortak.css, font, ogretici/zar/deste/kutlama, ses/*.ogg"
