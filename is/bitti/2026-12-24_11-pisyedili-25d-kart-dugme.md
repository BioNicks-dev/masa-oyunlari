durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı planı (23 Ara 23:50 ET); Pişti, Batak, Okey ve 101 2,5D bitti ve denetimden geçti (24 Ara)
onaylayan: Claude 24.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/pis-yedili/25d-2/*.png
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; depo dışına çıkan komut (`cd /tmp`, `cd ../x`) reddediliyor ve tur bitiyor. Geçici betikler yalnız `/tmp/opencode/` altına.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- Önce kodu yaz, sonra ölç. "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Pis Yedili'ye 2,5D görünümün ikinci yarısı: kart, düğme, hareket. **Önce `2026-12-24_10-pisyedili-25d-plaka-masa` işinin kodu var mı bak (`pis-yedili/index.html`'de `gorunum-25d`); yoksa kod yazma, Sonuç'a "10. iş bekleniyor" yazıp dur.** Örnek: `oyunlar/batak/style.css` ve `oyunlar/pisti/js/main.js`.

1. **Kart:** sıcak kağıt tonu, altta 2 px kalınlık, iki katmanlı gölge. Köşe harfi ve sembolü daha kalın ve büyük; el kalabalıkken (15+ kart) de okunur. Oynanabilir, seçili ve ipucu işaretleri görünür kalır.
2. **Düğmeler:** menü, `.kartlar-dugme`, ikonlar, renk seçme ve pencere düğmeleri alt kalınlıklı, basınca 2 px iner. Kapalı düğmenin yazısı okunur.
3. **Hareket:** atılan kart -4 ile +4 derece arası açıyla, `cubic-bezier(0.34, 1.56, 0.64, 1)` ile otursun; boyutu değişmesin, inince titremesin, sonraki çizimde açısı değişmesin. Fare kartın alt kenarındayken kart inip kalkmasın.

## Dokunma
- Pişti, Batak, Okey ve 101'in görünümü. `oyunlar/ortak/` ve `kart-motoru/` kaynakları ile `pis-yedili/ortak.css` kopyası elle değiştirilmez.
- Oyun kuralı, puan, zamanlama, öğretici, ipucu, geri al, reklam mesajı. Yeni mekanik ekleme (dönüş yönü oku ve kenar flaşı bu işte YOK). Eleman `id`'leri, `data-*` ve dışa açık işlev adları aynı kalır.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor; Batak/Okey'deki 2,5D testinin Pis Yedili karşılığı eklendi.
- 320x568, 360x640, 390x844, 640x640, 667x375, 768x1024, 844x390, 1280x720'de (Türkçe ve İngilizce) binme ve taşma yok (`getBoundingClientRect`, 3 px tolerans).
- Görüntüler `oyunlar/ekran-goruntuleri/pis-yedili/25d-2/`: ana menü, oyuncu sırası ve renk seçme, 390x844 ve 1280x720; ayrıca 320x568 ve 844x390'da oyuncu sırası.

## Sonuç
- **Kart:** `oyunlar/pis-yedili/tema.css`: `#uygulama.gorunum-25d, body > .ucan` altında sıcak kağıt tonu `--kart-zemin: #fbf0d6`, sıcak kenar/çerçeve ve `--g25d-kart-kalinlik: #c9a86f`; iki katmanlı `--kart-golge` korundu. `oyunlar/pis-yedili/style.css`: kart kalınlığı/gölgesi ortak kuraldan geliyor; köşe harfi 52→60px, köşe sembolü 28→33px ve 2px konturlu (`.k-rakam`, `.k-kose-sembol`, renge göre stroke). `js/kartcizim.js`: `pip(..., sinif = '')` sınıf desteği; köşe `pip(b.renk, 30, 76, 33, 'k-kose-sembol')`. Oynanabilir (`.kart.yasal`), seçili (`.kart.yuz.secili`) ve ipucu (`.kart.ipucu`) işaretleri 2,5D'de de görünür; alt kenar şeridi 16px.
- **Düğmeler:** `oyunlar/pis-yedili/style.css`: `.dugme` (menü, modal, pas), `.ikon-dugme` (ses/müzik/menü), `.kapat` (pencere X), `.kartlar-dugme`, `.renk-secim button` ve `.geri-al-dugme` 4px alt kalınlıklı; basınca `translateY(2px)` ve kalınlık azalıyor. Kapalı düğmelerde `opacity: 1`: sarı düğmede koyu yazı, yeşil düğmede açık yazı + koyu gölge, geri al düğmesinde açık yazı okunur.
- **Hareket:** `js/main.js` `kartUc` artık 320ms `cubic-bezier(0.34, 1.56, 0.64, 1)` ile yalnız translate/rotate; `scale` kaldırıldı, boyut sabit. `style.css`: `.ucan` `transform-origin: 50% 50%`; `#uygulama.gorunum-25d .atilan-alan .kart.yerles { animation: none; }` ile inişte titreme yok. `atilanAcilar` Map'i ve `--drop-rot` sayesinde açı (-4..+4) sonraki çizimde korunuyor. Fare alt kenar şeridi `::before` ile karta bağlı.
- **Dokunma:** `oyunlar/ortak/`, `kart-motoru/` kaynakları ve `pis-yedili/ortak.css` değiştirilmedi; diğer 4 oyunun görünümü etkilenmedi. Oyun kuralı, puan, zamanlama, öğretici, ipucu, geri al, reklam mesajı, `id`/`data-*`/işlev adları korundu.
- **Testler:** `oyunlar/pis-yedili/test/gorunum-25d.test.js` içine 3 yeni test eklendi (kart, düğmeler, hareket/fare). `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')` → **447 pass, 0 fail**.
- **Playwright denetimi** (`/tmp/opencode/kontrol2.mjs`, `?hiz=0.035&tohum=1`, 3 insan hamlesi, renk paneli): 320x568, 360x640, 390x844, 640x640, 667x375, 768x1024, 844x390, 1280x720 × TR/EN = 16 senaryo, **0 hata**. Kart zemini `rgb(251, 240, 214)`, 2px kalınlık + 3 gölge katmanı, köşe harfi 60px / sembol 33 / kontur 2px, atılan kart açıları -4..+4 ve `.yerles` animasyonu `none` doğrulandı; binme/taşma/viewport taşması/JS hatası yok.
- **Ek kontrol** (`/tmp/opencode/ek_kontrol.mjs`): `#bMenu` ve `#bKartlar` basınca 2px inip bırakınca dönüyor; fare kartın alt kenarında kart yüksekliği 0.00px oynamıyor, dışarı çıkınca eski yerine dönüyor; atılan kart açısı -1.21° → sonraki çizimde -1.21° aynı.
- **Kanıt:** `oyunlar/ekran-goruntuleri/pis-yedili/25d-2/` altında 16 PNG — `ana_menu_{390x844,1280x720}_{tr,en}.png`, `oyuncu_sirasi_{320x568,390x844,844x390,1280x720}_{tr,en}.png`, `renk_secme_{390x844,1280x720}_{tr,en}.png`. Görüntüler incelendi: sıcak kağıt kartlar, kalın köşe harf/semboller, alt kalınlıklı düğmeler, okunur kapalı kartlar/renk paneli ve taşmasız yerleşim doğrulandı.
- Ajan: opencode/deepseek-v4.1-flash-free; commit/push yapılmadı.
