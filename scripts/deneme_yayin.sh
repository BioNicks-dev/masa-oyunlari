#!/usr/bin/env bash
# 'deneme' dalindaki 5 oyunu tek sayfa olarak Cloudflare Pages'e koyar: https://masa-oyunlar.pages.dev
# Gerekli: CLOUDFLARE_API_TOKEN (Cloudflare Pages: Edit izni), CLOUDFLARE_ACCOUNT_ID. URL (depo okuma).
set -u
D=$(mktemp -d); S=$(mktemp -d)
git clone -q --depth 1 --branch deneme "$URL" "$D" || { echo "deneme dali yok"; exit 0; }
cp "$D/oyunlar/deneme_index.html" "$S/index.html" 2>/dev/null || cp oyunlar/deneme_index.html "$S/index.html"
for g in pisti batak pis-yedili duz-okey okey101; do
  cp -r "$D/oyunlar/$g" "$S/$g"
  find "$S/$g" \( -name 'ekran_*' -o -name '*.md' -o -name '*.sh' -o -name package.json -o -name '_*.html' \) -delete
  rm -rf "$S/$g/test" "$S/$g/node_modules"
done
echo "$(cd "$D" && git log -1 --format='%h %ci')" > "$S/surum.txt"
npx -y wrangler@3 pages project create masa-oyunlar --production-branch deneme >/dev/null 2>&1 || true
npx -y wrangler@3 pages deploy "$S" --project-name masa-oyunlar --branch deneme --commit-dirty=true 2>&1 | tail -5
