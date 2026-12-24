durum: yapiliyor:oc-51614104577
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
