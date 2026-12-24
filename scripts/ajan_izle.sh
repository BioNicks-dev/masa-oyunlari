#!/usr/bin/env bash
# Ajani calistirir ve izler. Kullanim: ajan_izle.sh <log> <komut...>
# 24 Ara (kullanici: "takilmasini neden goremedik, ilerde olmasin"): ucretsiz model 3 kez hic cikti vermeden 45 dk bekledi, tur bitene kadar gorunmuyordu.
# - Cikti canli yazilir (Actions sayfasinda izlenir).
# - HAREKETSIZ saniye boyunca ne cikti ne dosya degisikligi varsa ajan durdurulur: cikis kodu 125.
# - TOPLAM saniye dolarsa: cikis kodu 124 (timeout ile ayni).
LOG="$1"; shift
HAREKETSIZ=${HAREKETSIZ:-600}; TOPLAM=${TOPLAM:-2700}; ARALIK=${ARALIK:-20}
: > "$LOG"
setsid "$@" > "$LOG" 2>&1 < /dev/null &
P=$!
tail -n +1 -f --pid="$P" "$LOG" | sed -u 's/^::/ ::/' &   # "::" ile baslayan ajan satiri Actions komutu sayilmasin
T=$!
iz() { stat -c %s "$LOG"; find oyunlar is /tmp/opencode -type f -newer "$DAMGA" -not -path '*/node_modules/*' -printf '%T@ %p\n' 2>/dev/null | sort | cksum; }
DAMGA=$(mktemp); BAS=$SECONDS; SON=$SECONDS; ESKI=$(iz); KOD=
while kill -0 "$P" 2>/dev/null; do
  sleep "$ARALIK"; YENI=$(iz)
  [ "$YENI" != "$ESKI" ] && { ESKI=$YENI; SON=$SECONDS; }
  if [ $((SECONDS - SON)) -ge "$HAREKETSIZ" ]; then KOD=125; elif [ $((SECONDS - BAS)) -ge "$TOPLAM" ]; then KOD=124; else continue; fi
  kill -0 "$P" 2>/dev/null || { KOD=; break; }
  kill -TERM -- "-$P" 2>/dev/null; sleep 3; kill -KILL -- "-$P" 2>/dev/null; break
done
wait "$P" 2>/dev/null; G=$?
wait "$T" 2>/dev/null; rm -f "$DAMGA"
exit "${KOD:-$G}"
