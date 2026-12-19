#!/usr/bin/env bash
# Her isin son adimi (if: always()): sonucu ortak-beyin/durum/<depo>__<is>.json'a yazar.
# Basarisiz, iptal ya da zaman asimi olsa da calisir; kendisi hata verirse isi bozmaz.
# Kullanim: bash scripts/durum_yaz.sh "<job.status>" ["kisa not"]
# Ortam: ORTAK_TOKEN (yalniz ortak-beyin'e yazabilen anahtar), GH_TOKEN (github.token)
set -u
SONUC="${1:-bilinmiyor}"; NOT="${2:-}"
if [ -z "${ORTAK_TOKEN:-}" ]; then echo "durum: ORTAK_TOKEN yok, atlandi"; exit 0; fi
DEPO="${GITHUB_REPOSITORY#*/}"; IS="${GITHUB_WORKFLOW// /-}"
BAS=$(gh api "repos/$GITHUB_REPOSITORY/actions/runs/$GITHUB_RUN_ID" --jq .run_started_at 2>/dev/null || true)
# Izin yoksa gh hata metni dondurur; yalniz ISO zaman kabul edilir
[[ "$BAS" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}T ]] || BAS=""
YOL="durum/${DEPO}__${IS}.json"
API="https://api.github.com/repos/BioNicks-dev/ortak-beyin/contents/$YOL"
for deneme in 1 2 3; do
  SHA=$(curl -s -H "Authorization: Bearer $ORTAK_TOKEN" "$API" | python3 -c 'import sys,json
try: print(json.load(sys.stdin).get("sha",""))
except Exception: print("")')
  GOVDE=$(SONUC="$SONUC" NOT="$NOT" BAS="$BAS" SHA="$SHA" DEPO="$DEPO" IS="$IS" python3 - <<'E'
import base64, datetime, json, os
e = os.environ
icerik = {"depo": e["DEPO"], "is": e["IS"], "sonuc": e["SONUC"], "not": e["NOT"],
          "olay": e.get("GITHUB_EVENT_NAME", ""), "bas": e["BAS"] or None,
          "bit": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
          "kayit": f'{e["GITHUB_SERVER_URL"]}/{e["GITHUB_REPOSITORY"]}/actions/runs/{e["GITHUB_RUN_ID"]}'}
g = {"message": f'durum: {e["DEPO"]}/{e["IS"]} {e["SONUC"]}',
     "content": base64.b64encode(json.dumps(icerik, ensure_ascii=False, indent=1).encode()).decode()}
if e["SHA"]:
    g["sha"] = e["SHA"]
print(json.dumps(g))
E
)
  KOD=$(curl -s -o /tmp/durum_cevap -w '%{http_code}' -X PUT -H "Authorization: Bearer $ORTAK_TOKEN" -d "$GOVDE" "$API")
  if [ "$KOD" = 200 ] || [ "$KOD" = 201 ]; then echo "durum yazildi: $YOL ($SONUC)"; exit 0; fi
  echo "durum yazilamadi (HTTP $KOD), deneme $deneme"; sleep $((deneme * 5))
done
exit 0
