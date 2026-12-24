#!/usr/bin/env bash
# Bir isin turdan sonraki durumunu belirler. Kullanim: is_durum.sh <is dosyasi> <ajan cikis kodu>
# bitti: ajan "durum: bitti" yazdi, ya da normal bitip (kod 0) Sonuc bolumunu doldurdu ama durumu degistirmeyi unuttu.
# Aksi halde sira; 2. denemeden sonra "takildi".
F="$1"; KOD="$2"
[ -f "$F" ] || exit 0
# 21 Ara: "(deneme N: ...)" gibi akis notlari sonuc sayilmaz; bos Sonuc ile "bitti" kabul edilmez
SONUC=$(awk '/^## Sonu/{s=1;next} /^## /{s=0} s' "$F" | grep -v '^(' | tr -d '[:space:]')
if grep -q "^durum: takildi" "$F"; then echo "takildi (ajan yazdi): $F"; exit 0; fi
if { [ -n "$SONUC" ] && grep -q "^durum: bitti" "$F"; } || { [ "$KOD" = 0 ] && [ -n "$SONUC" ] && grep -q "^durum: yapiliyor" "$F"; }; then
  sed -i "0,/^durum: .*/s//durum: bitti/" "$F"
  mkdir -p is/bitti; git mv "$F" is/bitti/ 2>/dev/null || mv "$F" is/bitti/
  echo "is/bitti/$(basename "$F")" >> "${BITEN:-/tmp/biten.txt}"; echo "bitti: $F"; exit 0
fi
N=$(grep -m1 "^deneme:" "$F" | sed 's/[^0-9]//g'); N=$(( ${N:-0} + 1 )); sed -i "/^deneme:/d" "$F"
D=bekliyor; [ "$N" -ge 2 ] && D=takildi
[ "$KOD" = 125 ] && D=takildi   # ayni turda iki kez hareketsiz kaldi: bekletme, denetciye birak
sed -i "0,/^durum: .*/s//durum: $D\ndeneme: $N/" "$F"
[ "$KOD" = 124 ] && echo "(deneme $N: 45 dk sure doldu)" >> "$F"
[ "$KOD" = 125 ] && echo "(deneme $N: ajan iki kez 10 dk hareketsiz kaldi, durduruldu)" >> "$F"
echo "bitmedi -> $D: $F"
