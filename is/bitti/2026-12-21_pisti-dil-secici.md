durum: bitti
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
- Değişen dosyalar:
  - `oyunlar/pisti/index.html`: Ayarlar'a `Dil / Language` satırı ve `data-ayar="dil"` (English / Türkçe) segmenti eklendi (önce yoktu).
  - `oyunlar/pisti/js/dil.js`: `dilSec(secim, portalDil)` eklendi; oyuncu seçimi `tr/en` ise o, değilse portal dili döner. `dilAd` metni EN/TR sözlüğe eklendi.
  - `oyunlar/pisti/js/main.js`: kayda `ayar.dil: null` eklendi; açılışta `dilSec(kayit.ayar.dil, platform.dil())` kullanılıyor; seçimde `kayit.ayar.dil = v`, `dilAyarla(v)`, `sayfayiCevir()`, `desteR.dilYenile()` ve dinamik metinler (`anaCiz`, `kurallarCiz`, `demoKur`) yenileniyor; deste rozeti `dil: aktifDil` okuyor.
  - `oyunlar/pisti/test/dil.test.js` (yeni): seçim > portal dili, seçim yoksa portal dili, geçersiz seçimde portal diline düşme ve ayar kaydı/UI bağlantısı testleri.
- Test: `cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*' -not -path './test_paket/*')` → 335 test, 335 geçti, 0 kaldı.
- Ekran görüntüleri (`oyunlar/ekran-goruntuleri/pisti/dil-secici/`):
  - `ayarlar_390x844.png`: 390x844 dikey Ayarlar ekranı (portal dili TR, `?lang=tr`); altta `Dil` satırı, `English` ve seçili `Türkçe` görünüyor.
  - `ayarlar_1280x720.png`: 1280x720 yatay Ayarlar ekranı; aynı dil seçici satırı, taşma/örtüşme yok.
  - `ana_menu_ingilizce_390x844.png`: `?lang=tr` ile açılıp Ayarlar'da `English` seçildikten sonra ana menü; başlıklar `Play / How to play / Rules / Settings`, demo ve istatistik İngilizce.
  - `ana_menu_ingilizce_1280x720.png`: aynı akışın 1280x720 yatay görünümü.
  - Doğrulama: seçim `pisti.v1` kaydında `ayar.dil: "en"` olarak saklandı; sayfa `?lang=tr` ile yeniden yüklendiğinde portal dili yerine kayıtlı seçim (`en`) kullanıldı.
- Claude 21 Ara: kod `deneme` dalında (oc/50733085610, 357/357 test). Tur sonunda durum kaydı çakıştığı için elle kapatıldı.
