durum: yapiliyor:oc-51614104577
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
