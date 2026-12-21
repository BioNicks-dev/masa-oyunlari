durum: yapiliyor:oc-50730384039
oncelik: normal
uygun: kod
kaynak: kullanıcı (sohbet, 20 Ara 23:45 ET)
onaylayan: Claude 20.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/pisti/dil-secici/*.png
---
## Hedef
Pişti: Ayarlar ekranına dil seçici ekle (Türkçe / English). Kullanıcı Playgama sayfasında İngilizceyi seçtiği halde oyun Türkçe açılıyor; oyun dili şu an yalnız `platform.dil()` (Bridge `platform.language`) ile geliyor.
- Seçim yoksa: dil eskisi gibi portaldan (Bridge) gelir.
- Oyuncu seçtiyse: seçim kayıtta (Bridge storage, mevcut ayar kaydının yanında) saklanır ve portal dilinden önce gelir; yeniden yüklemede korunur.
- Seçince sayfa metinleri, bot adları, deste rozeti anında yenilenir (`dilAyarla` + `sayfayiCevir` + `desteR.dilYenile`).
- Yalnız `oyunlar/pisti/` içinde çalış. Ortak dosyalar (`ogretici.js`, `deste.js`) değişmesin.

## Bitti sayılır, eğer
- Tüm testler geçiyor (`cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*' -not -path './test_paket/*')`), dil seçimi için yeni bir test var (seçim > portal dili; seçim yoksa portal dili).
- Ekran görüntüleri `oyunlar/ekran-goruntuleri/pisti/dil-secici/`: Ayarlar ekranı 390x844 ve 1280x720; `?lang=tr` ile açılıp English seçilince ana menü İngilizce (Play / How to play / Rules / Settings).
- Sonuç bölümünde: değişen dosyalar (önce → sonra), hangi görüntüde ne görülüyor.

## Sonuç
