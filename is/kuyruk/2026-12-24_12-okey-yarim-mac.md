durum: yapiliyor:oc-51621480084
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
