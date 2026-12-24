durum: bitti
deneme: 1
oncelik: normal
uygun: kod
kaynak: Playgama kalite testi (storage:save): sayfa yenilenince ilerleme sürmeli; Pişti ve Batak'ta yapıldı
onaylayan: Claude 24.12 (kullanıcı: bütün oyunlar yayına hazırlansın)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/*/yarim-mac/*_1280x720.png
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; depo dışına çıkan komut (`cd /tmp`, `cd ../x`) reddediliyor ve tur bitiyor. Geçici betikler yalnız `/tmp/opencode/` altına.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- Önce kodu yaz, sonra ölç. "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Okey ve 101 Okey: yarım kalan maç sayfa yenilenince **son biten elden** sürsün. Aynısı Batak'ta var, onu örnek al: `oyunlar/batak/js/mantik.js` (`macKaydi`, `macGecerli`, `macSurdur`), `oyunlar/batak/js/main.js` (`kayit.mac` geçen yerler), `oyunlar/batak/js/dil.js` (`devam` metni), `oyunlar/batak/test/yarim-mac.test.js`. Uygulanacak klasör: `oyunlar/duz-okey/` ve `oyunlar/okey101/`.

1. Her el bitip skor yazılınca `kayit.mac` doldurulur ve saklanır (skorlar, el no, dağıtıcı, ayarlar; elin ortası saklanmaz). Pencere açılmadan ÖNCE saklanır.
2. Ana menüde kayıt varsa Oyna düğmesi "Devam" / "Resume" yazar ve maç kaldığı elden sürer: skorlar, el no ve dağıtıcı aynı kalır.
3. Kayıt silinir: maç bitince, oyuncu oyunun ortasında ana menüye dönünce, maç kuralını değiştiren bir ayar (ör. zorluk) değişince. Bozuk ya da eski biçimli kayıt yok sayılır, oyun hata vermeden yeni maç açar.
4. Öğretici kayıt yazmaz ve silmez.

## Dokunma
- Görünüm, oyun kuralı, puan, ipucu, geri al, reklam yerleri. Pişti ve Batak kodu. Ortak kaynaklar (`ortak/`, `okey-motoru/`, `kart-motoru/`). Var olan kayıt anahtarları ve `id`'ler aynı kalır.

## Bitti sayılır, eğer
- `oyunlar/duz-okey/` ve `oyunlar/okey101/` için Batak'takinin karşılığı `yarim-mac.test.js` eklendi: kaydet → JSON'a çevir → geri yükle → skor, el no ve dağıtıcı aynı; bozuk kayıt reddediliyor.
- Tarayıcıda denendi: bir el bitir, sayfayı yenile, düğme "Devam" yazıyor, basınca skorlar aynı.
- 5 oyunun tüm testleri geçiyor. Test silinmedi, atlanmadı.

## Sonuç
- `oyunlar/duz-okey/js/mantik.js` ve `oyunlar/okey101/js/mantik.js`: Batak'taki karşılığı eklendi — `macKaydi(oyun)` (skorlar, el no, dağıtıcı, ayarlar; biten/başlamamış maç ve el ortası için `null`), `macGecerli(m)` (şekil + zorluk/el sayısı + skor dizisi doğrulaması; bozuk/eski biçim reddedilir), `macSurdur(m, tohum)` (aynı skor, el no ve dağıtıcıyla yeni oyun).
- `oyunlar/duz-okey/js/main.js` ve `oyunlar/okey101/js/main.js`: her el bitince el sonu penceresinden ÖNCE `kayit.mac = macKaydi(oyun); sakla()`; maç bitince `macKaydi` null döndürüp kaydı temizler. Ana menüde `kayit.mac` varsa `#bOyna` metni `devamEt` ile "Devam"/"Resume" olur; açılışta bozuk/ayarla uyuşmayan kayıt yok sayılır. Oyun ortasında ana menüye dönüş (`anaGit`) ve kural değiştiren ayar (duz-okey: zorluk; okey101: zorluk + elSayisi) kaydı siler. Öğretici kayıt yazmaz/silmez (`egitimDonusu` koruması; `egitimOyna` içinden ana menüye dönüşte mac korunur).
- `oyunlar/duz-okey/test/yarim-mac.test.js` ve `oyunlar/okey101/test/yarim-mac.test.js`: kaydet → JSON → geri yükle → skor/el no/dağıtıcı aynı; biten maç saklanmaz; bozuk kayıt reddedilir testleri eklendi.
- Tarayıcı denemesi (Chromium headless + sahte Bridge, ilk el `?hizli=2&ogretici=0&tohum=5` ile botlara oynatıldı, sonra `?ogretici=0&tohum=5` ile sayfa yenilendi): iki oyunda da bir el bitirilip sayfa yenilendi; Oyna düğmesi "Devam" yazdı, basınca skorlar aynı kaldı (duz-okey 20/18/19/18, okey101 202/202/237/46), el no 1→2 ve dağıtıcı 2→3 ilerledi, JS hatası yok. Görüntüler: `oyunlar/ekran-goruntuleri/duz-okey/yarim-mac/` ve `oyunlar/ekran-goruntuleri/okey101/yarim-mac/` (el sonu, menüde "Devam", devam sonrası oyun, skor tablosu; ayrıca 390x844 menü).
- `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')` → 453 test, 453 pass, 0 fail (95.3 sn). Kanıt: ekran görüntüleri + test çıktısı.
- Ajan: opencode/deepseek-v4.1-flash-free; commit/push yapılmadı.
