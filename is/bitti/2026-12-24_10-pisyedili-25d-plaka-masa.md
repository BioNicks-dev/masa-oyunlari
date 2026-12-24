durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı planı (23 Ara 23:50 ET); Pişti, Batak, Okey ve 101 2,5D bitti ve denetimden geçti (24 Ara)
onaylayan: Claude 24.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/pis-yedili/25d-1/*.png
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; depo dışına çıkan komut (`cd /tmp`, `cd ../x`) reddediliyor ve tur bitiyor. Geçici betikler yalnız `/tmp/opencode/` altına.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- Önce kodu yaz, sonra ölç. "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Pis Yedili'ye (`oyunlar/pis-yedili/`) simgesiz 2,5D görünümün birinci yarısı: isim plakası ve masa. Örnek: `oyunlar/batak/` (`index.html`, `js/main.js`'teki `kutuHtml` ve `.plaka`, `style.css`). Yalnız CSS/DOM/SVG.

1. `pis-yedili/index.html`'de `#uygulama`'ya `gorunum-25d` sınıfı.
2. **Plaka (oyuncu sayısı kaçsa hepsi):** `kutuHtml`'deki `.av` ve `avatarSvg` kalkar; yüz, simge, emoji konmaz. Yerine Batak'taki plaka: `Rıza • 42` (ad ve skor). Kart sayısı (`.kart-say`) plakanın köşesinde kalır, adı ve skoru kapatmaz. Kapalı kart yelpazesi (`yelpazeHtml`) ve zorluk bilgisi kalır. Sıra kimdeyse plakası altın parlar. Adlar hiçbir ekranda kesilmez, gerekirse iki satıra iner.
3. **Çapa:** `hedefKutu` ve `oynaAnim` çağrısı `#kutuN .av` elemanının yerini okuyor. Yüz kalkınca bunlar plakaya (`#kutuN .plaka`) bağlansın; rakibin attığı ve çektiği kart plakadan çıksın, sol üst köşeden (0,0) değil. Öğreticinin `.av` hedefi varsa o da.
4. Kullanılmayan `avatarSvg`, `KOLTUK[].tur` yüz kodu, `.av*` stilleri ve `--avatar-*` değişkenleri silinir.
5. **Masa:** sıcak hardal/terakota, ana renk `#b86b24`; `.masa-yuzey`'deki mor tonlar ve diğer mor zeminler (menü, panel, pencere, şerit) buna uyar. Doku, köşe karartması ve ahşap kenar kalır. Zemin açık olduğu için yazılar koyu panel üstünde dursun ve okunsun; altın düğmeler ile altın sıra parlaması zeminden ayrılsın (koyu kenar ya da gölge).
6. **Gömülü alan:** ortadaki deste ve atılan kartların altında içe gölgeli koyu alan; seçilen renk işareti üstte ve görünür kalır.

## Dokunma
- Pişti, Batak, Okey ve 101'in görünümü. `oyunlar/ortak/` ve `kart-motoru/` kaynakları ile `pis-yedili/ortak.css` kopyası elle değiştirilmez.
- Oyun kuralı, puan, zamanlama, öğretici, ipucu, geri al, reklam mesajı. Yeni mekanik ekleme (dönüş yönü oku ve kenar flaşı bu işte YOK). Eleman `id`'leri, `data-*` ve dışa açık işlev adları aynı kalır.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor. `gorunum-25d` listesini denetleyen testlere Pis Yedili eklendi. Yeni test: Pis Yedili kaynağında `avatarSvg` ve `.av` seçicisi yok. Test silinmedi, atlanmadı.
- 320x568, 360x640, 390x844, 640x640, 667x375, 768x1024, 844x390, 1280x720'de (Türkçe ve İngilizce, birkaç tur oynandıktan sonra) plakalar, kart sayıları, yelpazeler, deste, atılan kart, renk seçme paneli, düğmeler ve el birbirine binmiyor, sayfa taşmıyor (`getBoundingClientRect`, 3 px tolerans; kart sayısı kendi plakasının köşesine binebilir).
- Görüntüler `oyunlar/ekran-goruntuleri/pis-yedili/25d-1/`: 390x844, 320x568, 844x390, 1280x720'de oyuncu sırası.

## Sonuç
- `oyunlar/pis-yedili/index.html`: `#uygulama` üzerine `gorunum-25d` eklendi.
- `oyunlar/pis-yedili/js/main.js`: `kutuHtml`'deki avatar/`.av` kaldırıldı; tüm oyuncularda isim plakası (`.plaka-kap` > `.plaka-sar` > `.plaka`; ad, ayraç, puan) ve köşede `.kart-say` var. Kapalı kart yelpazesi, zorluk bilgisi ve rakip sıra parlaması korundu. `hedefKutu` ve `oynaAnim` çapası `#kutuN .plaka` oldu; öğretici hedefi de plakaya bağlı.
- `oyunlar/pis-yedili/js/kartcizim.js`: `avatarSvg`/`AVATAR` kaldırıldı. `oyunlar/pis-yedili/js/dil.js` yorumu temizlendi. Kaynakta `avatarSvg`, `.av`, `KOLTUK` ve `--avatar-*` kalmadı.
- `oyunlar/pis-yedili/tema.css`: sıcak hardal/terakota palet (`#b86b24` zemin, koyu sıcak paneller); mor zeminler ve avatar değişkenleri kaldırıldı; açık zeminde yazılar koyu panellerde, altın düğmeler koyu kenar/gölgeyle ayrışıyor.
- `oyunlar/pis-yedili/style.css`: plaka, altın sıra parlaması, koyu gömülü `.yigin-alan::before`, `.renk-rozet` (z-index 5), koyu deste rozeti ve sıcak düğme kenarları eklendi; avatar stilleri kaldırıldı. `.kart-say` `translate(80%, -15%)`; dar dikeyde sağ taraf aynalanıyor (`translate(-80%, -15%)`). Geri al düğmesi sıcak koyu/altın palete alındı; `ortak.css`'teki mor `#2e239e` gölge id'li kurallarla ezildi.
- Responsive: `max-width:400px` dikeyde geri al düğmesi `top:122px` (390px EN üst plaka çakışması); yatay kısa ekranda `.sira-serit` küçültüldü; `max-width:340px` bloğu dosya sonunda 320x568 için yan plaka/atılan kart/renk rozeti ve rozet/şerit çakışmalarını giderdi.
- `oyunlar/pis-yedili/ortak.css`, `oyunlar/ortak/` ve `kart-motoru/` elle değiştirilmedi. Oyun kuralı, puan, zamanlama, öğretici, ipucu, geri al, reklam ve `id`/`data-*`/işlev adları korundu.
- Testler: `oyunlar/pis-yedili/test/gorunum-25d.test.js` eklendi; `arayuz.test.js`, `batak/test/gorunum-25d.test.js`, `pisti/test/gorunum-25d.test.js` beklentileri güncellendi. `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')` → 444 pass, 0 fail.
- Playwright denetimi (`/tmp/opencode/kontrol.mjs`, `?hiz=0.035&tohum=1`, öğretici açık, 3 insan hamlesi, gerekirse 11 oynanıp renk seçildi; renk modalı ve seçim doğrulandı): 320x568, 360x640, 390x844, 640x640, 667x375, 768x1024, 844x390, 1280x720 × TR/EN = 16 senaryo, 0 hata. `getBoundingClientRect` 3 px toleransla plaka, kart sayısı (kendi plakası hariç), yelpaze, deste, atılan kart, renk rozeti, renk paneli, düğmeler, el ve şerit çakışmıyor; sayfa/viewport taşması ve JS hatası yok; adlar kesilmiyor/sarmıyor.
- Kanıt: `oyunlar/ekran-goruntuleri/pis-yedili/25d-1/` altında 8 PNG — `oyuncu_sirasi_{320x568,390x844,844x390,1280x720}_{tr,en}.png`. Görüntüler incelendi: plakalar/sayaçlar, koyu gömülü alan, renk işareti, altın sıra parlaması, geri al düğmesi ve dar/yatay yerleşim okunur; TR/EN dil doğrulandı.
- Ajan: opencode/deepseek-v4.1-flash-free; commit/push yapılmadı.
