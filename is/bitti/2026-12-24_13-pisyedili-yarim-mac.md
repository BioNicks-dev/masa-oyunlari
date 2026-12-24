durum: bitti
oncelik: normal
uygun: kod
kaynak: Playgama kalite testi (storage:save): sayfa yenilenince ilerleme sürmeli; Pişti ve Batak'ta yapıldı
onaylayan: Claude 24.12 (kullanıcı: bütün oyunlar yayına hazırlansın)
claude-denetimi: bekliyor
kanit: test çıktısı
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; depo dışına çıkan komut (`cd /tmp`, `cd ../x`) reddediliyor ve tur bitiyor. Geçici betikler yalnız `/tmp/opencode/` altına.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- Önce kodu yaz, sonra ölç. "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Pis Yedili: yarım kalan maç sayfa yenilenince **son biten elden** sürsün. Aynısı Batak'ta var, onu örnek al: `oyunlar/batak/js/mantik.js` (`macKaydi`, `macGecerli`, `macSurdur`), `oyunlar/batak/js/main.js` (`kayit.mac` geçen yerler), `oyunlar/batak/js/dil.js` (`devam` metni), `oyunlar/batak/test/yarim-mac.test.js`. Uygulanacak klasör: `oyunlar/pis-yedili/`.

1. Her el bitip skor yazılınca `kayit.mac` doldurulur ve saklanır (skorlar, el no, dağıtıcı, ayarlar; elin ortası saklanmaz). Pencere açılmadan ÖNCE saklanır.
2. Ana menüde kayıt varsa Oyna düğmesi "Devam" / "Resume" yazar ve maç kaldığı elden sürer: skorlar, el no ve dağıtıcı aynı kalır.
3. Kayıt silinir: maç bitince, oyuncu oyunun ortasında ana menüye dönünce, maç kuralını değiştiren bir ayar (ör. zorluk) değişince. Bozuk ya da eski biçimli kayıt yok sayılır, oyun hata vermeden yeni maç açar.
4. Öğretici kayıt yazmaz ve silmez.

## Dokunma
- Görünüm, oyun kuralı, puan, ipucu, geri al, reklam yerleri. Pişti ve Batak kodu. Ortak kaynaklar (`ortak/`, `okey-motoru/`, `kart-motoru/`). Var olan kayıt anahtarları ve `id`'ler aynı kalır.

## Bitti sayılır, eğer
- `oyunlar/pis-yedili/` için Batak'takinin karşılığı `yarim-mac.test.js` eklendi: kaydet → JSON'a çevir → geri yükle → skor, el no ve dağıtıcı aynı; bozuk kayıt reddediliyor.
- Tarayıcıda denendi: bir el bitir, sayfayı yenile, düğme "Devam" yazıyor, basınca skorlar aynı.
- 5 oyunun tüm testleri geçiyor. Test silinmedi, atlanmadı.

## Sonuç
- `oyunlar/pis-yedili/js/mantik.js`: Batak'taki karşılığı eklendi — `macKaydi(oyun)` (el no, skorlar, dağıtıcı, hedef; biten/başlamamış maç için `null`), `macGecerli(m)` (şekil + hedef + skor dizisi doğrulaması; bozuk/eski biçim reddedilir), `macSurdur(m, tohum)` (aynı el no, skor ve dağıtıcıyla yeni oyun).
- `oyunlar/pis-yedili/js/main.js`: her el bitince el sonu penceresinden ÖNCE `kayit.mac = macKaydi(oyun); sakla()`; maç bitince `macKaydi` null döndürüp kaydı temizler. Ana menüde `kayit.mac` varsa `#bOyna` metni "Devam"/"Resume" olur; açılışta bozuk/uyumsuz kayıt yok sayılır. Oyun ortasında ana menüye dönüş (`anaGit`) ve kural değiştiren ayar (`zorluk` ya da `hedef`) kaydı siler. Öğretici kayıt yazmaz/silmez (menüden öğretici çıkışında `kayitKoru`).
- `oyunlar/pis-yedili/test/yarim-mac.test.js`: kaydet → JSON → geri yükle → el no/skorlar/dağıtıcı/hedef aynı; biten maç saklanmaz; bozuk kayıt reddedilir testleri eklendi.
- Tarayıcı denemesi (Chromium headless + sahte Bridge, `hiz=0.1&tohum=5`): bir el bitirilip sayfa yenilendi; düğme "Devam" yazdı, basınca skorlar/el no/dağıtıcı aynı kaldı (elNo 1, toplam 70/48/0/4, dağıtıcı 3). Ana menüye dönüş, bozuk kayıt ve zorluk değişimi kaydı sildi/yok saydı; öğreticiyi Geç ile bitirmek kaydı korudu. JS hatası yok.
- `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')` → 453 test, 453 pass, 0 fail (94.5 sn). Kanıt: test çıktısı.
- Ajan: opencode/deepseek-v4.1-flash-free; commit/push yapılmadı.
