durum: iptal
oncelik: gece
uygun: gorsel
---
## Hedef
Batak: OpenCode'un yaptığı 3. tur düzeltmelerini gerçek tarayıcıda oynayarak kontrol et (`ANTIGRAVITY.md`).

## Ön koşul
`is/bitti/2026-12-17_batak-r3tur.md` var ve sonunda "Kontrol ... KALDI" yok.

## Senaryo
Oyunu aç (`batak/index.html`), öğreticiyi baştan sona oyna, sonra bir eli sonuna kadar oyna. Aşağıdaki her maddenin göründüğü anda ekran görüntüsü al.

## Kullanıcının notu (bunlara bak)
Batak 3. tur kullanıcı notları (16 Ara 21:43 ET). Yalnız `oyunlar/batak/` ve gerekiyorsa `oyunlar/ortak/` (ortak değişiklik ise `ortak/senkronla.sh` ile 5 oyuna dağıt).

1. **Öğretici = örnek oyun.** Öğretici, önceden yazılmış (sabit tohumlu) gerçek bir el üzerinden oynansın: anlatılan hamle ekranda gerçekten olsun (ihale → koz seçimi → birkaç el oynanır → el kazanılır). Öğretici bitince normal yeni el başlasın (öğreticinin eli oyuna sayılmaz).
2. **Öğretici kutusu kartları kapatmasın.** Oyuncunun alttaki eli her adımda tamamen görünür kalmalı (R8 "bitti" denmişti, kullanıcı hâlâ kapattığını gördü). Kutu üstte ya da ortada, elin üstünde boşlukta dursun; dar ekranda (360x640, 390x844) da.
3. **Kesin eller ("Elleri aç") yavaşlasın.** Basınca: kalan kartlar birlikte masaya açılır → ~1,5–2 sn bekle (oyuncu görsün) → kartlar toplanır, alınan el sayısı sayaçta tek tek artar → R17 kutlaması (açılan el sayısına göre büyür) → sonra el sonu ekranı. Şu an oyun anında bitiyor.
4. El alınınca çalan ses: bkz. `2026-12-17_ortak-ses-r3tur.md` (bu iş ses dosyası seçmez).

## Sonuç

İptal (Claude, 24 Ara; kullanıcı eski "3. tur" görsel işlerinin temizlenmesini istedi): Batak'ın görünümü 24 Ara'da değişti (PR #2), yeni 2,5D görünüm de gelecek. Kontrol yapılmadı; yeni görünümün kendi kontrolü olacak.
