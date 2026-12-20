durum: bitti
oncelik: normal
uygun: kod
kanit: oyunlar/ekran-goruntuleri/duz-okey/r4/*.png
---
## Hedef
Kullanıcı notu (20 Ara 00:46 ET): "Okey yazıları çok sönük kalmış; diğer oyunların yanında görselde çok sönükleşmiş."
Yalnız `oyunlar/duz-okey/` (101'e dokunma; kullanıcı ikisini karıştırma dedi). Ortak `okey-motoru`/`okey-ortak.css` değişirse 101 testleri de geçmeli.

1. Referans: Pişti logosu ve menüsü (`oyunlar/pisti/logo.svg`, `pisti/style.css`) — parlak dolgu, kalın koyu kontur, gölge/parlama. Okey logosu (Lilita One, 3. turda eklendi) aynı canlılıkta olsun: doygun parlak dolgu (altın/sarı ya da Okey'in tema renginin parlak tonu), belirgin kalın kontur, hafif dış gölge. Menüde ve kapakta aynı logo.
2. Okey menü ve oyun içi yazıları (düğmeler, başlıklar, sayaç/HUD, el sonu metinleri) diğer 4 oyunla aynı kontrast seviyesinde olsun: soluk/gri/yarı saydam metin rengi kalmasın, zemine karşı net okunsun.
3. Ekran görüntüleri: menü, oyun içi, el sonu — 390x844 ve 1280x720 — `oyunlar/ekran-goruntuleri/duz-okey/r4/`. Bir tanesinde Pişti menüsüyle yan yana karşılaştırma.

## Bitti sayılır, eğer
Tüm testler geçiyor; ekran görüntüleri yerinde; Sonuç'ta değiştirilen renk/kontur değerleri (önce → sonra).

## Sonuç
- Logo (`oyunlar/duz-okey/logo.svg`): altın gradyan `#fffbc4 → #ffd62e → #ff9a08` (3 durak) → `#fffce0 → #ffe94d (0.24) → #ffc91f (0.58) → #ff8a00` (4 durak, daha doygun); kontur `stroke-width="4"` → `"7"` (`stroke="#4a2208"`, `stroke-linejoin="round"`, `paint-order="stroke fill"`); alt gölge kopyası `opacity .38 / translate(0,4)` → `.46 / translate(0,4.8)`; ayrıca `feGaussianBlur stdDeviation="2.4"` altın hâle (`#ffd21f`, `.55`). Kapak üretici (`kapak/uret.py` → `OKEY_LOGO_PATH`) aynı `logo.svg` dosyasını kullanıyor; menü ve kapak tek kaynak.
- Yazı değişkenleri (`oyunlar/duz-okey/style.css :root`): `--yazi-soluk` `#d8efe0` → `#f2fbf5`; `--panel-zemin` `rgba(8,20,14,.62)` → `rgba(5,16,10,.84)`; `--panel-kenar` `rgba(255,255,255,.14)` → `rgba(255,255,255,.30)`; `--serit-zemin` `rgba(8,16,12,.7)` → `rgba(4,14,9,.88)`; `--modal-zemin` `rgba(14,26,20,.94)` → `rgba(9,20,14,.97)`; `--modal-cizgi` `.18` → `.26`; `--altin` `#ffc83a` → `#ffd24a`; `--altin-acik` `#ffe58a` → `#ffe98a`; `--yazi-golge` `rgba(0,0,0,.75)/.45` → `rgba(0,0,0,.9)/.55`.
- Menü/düğmeler: `#ana .istatistik`, `#ana .marka` rengi `#f2fbf5` → `#fff` (gölge güçlendirildi); yeşil/altın düğme yazı gölgesi `rgba(0,0,0,.3)` → `.5` + `0 0 3px .35`.
- Pasif düğmeler: `.dugme:disabled` `opacity:.45` → `opacity:1; filter:saturate(.55) brightness(.86)`; `.kucuk-dugme:disabled` `.4` → `1` + `saturate(.55) brightness(.82)`; `.kucuk-dugme.pasif` `.55` → `1`; `.ikon-dugme:disabled` `.45` → `1` + `saturate(.45) brightness(.88)` (yarı saydam metin kalmadı).
- HUD/masa/el sonu: `.oyuncu-kutu .ad` `.88rem` (+ ≤420px `.78rem`) → `1rem` (plaka adları 14px); `.alt` `.88rem` → `.92rem`; `.say-tas` `.88rem`, zemin `#1f6f5c`, kenar `#8fd6bd` → `.95rem` + 800, zemin `#17624f`, kenar `#c8f3e5`; `.el-metin` `.9rem` → `1rem`; `.gosterge-yer .gm span` `14px` → `15px` + 800; `.sira-serit` `1.02rem` → `1.05rem`; mobil `.kucuk-dugme` `.88rem` (14px) → `1rem` (16px, padding `6px 8px`); `.modal-kutu h2` ve `.tablo th` `#ffd24a` → `#ffe98a`; `.ozet`/`.tablo td` saf beyaz; `.not` `#f2fbf5`.
- Testler: `oyunlar/` içinde `node --test $(find . -name '*.test.js' -not -path '*/node_modules/*')` → 325/325 geçti; `duz-okey/test/logo.test.js` parlak gradyan + `stroke-width="7"` doğrulamasıyla güncellendi. 101 dosyalarına dokunulmadı.
- Kanıtlar (`oyunlar/ekran-goruntuleri/duz-okey/r4/`): `menu_390x844.png`, `menu_1280x720.png`, `oyun_390x844.png`, `oyun_1280x720.png`, `elsonu_390x844.png`, `elsonu_1280x720.png`, `karsilastirma_pisti_390x844.png` (yeni Okey menüsü ↔ Pişti menüsü), `once_sonra_menu_390x844.png`, `once_sonra_oyun_390x844.png`.
