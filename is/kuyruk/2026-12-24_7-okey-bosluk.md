durum: yapiliyor:oc-51573987770
deneme: 1
oncelik: normal
uygun: kod
kaynak: Claude denetimi (24 Ara): Okey 2,5D görünümü (deneme 20dc37f) iyi, üç binme kaldı
onaylayan: Claude 24.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/duz-okey/25d-bosluk/*.png
---
## Hedef
Yalnız `oyunlar/duz-okey/style.css` ve gerekirse `duz-okey/js/main.js`'teki yerleşim ölçüleri. 2,5D görünümün renkleri, taşları, ıstakası ve plakaları aynen kalır; yalnız şu üç binmeyi düzelt.

1. **Yatay telefon (844x390, 667x375), en önemlisi:** plakalar iki satır yer kaplıyor (altta taş sayısı ayrı satırda) ve üst şeritte fazla yükseklik yiyor. Orta masa 60 px'e sıkışıyor: atılan taşlar, deste ve gösterge minicik kalıyor, `#siraSerit` yazısının üstüne biniyor. Çözüm: bu ekranda (yükseklik 460 px ve altı) rakip plakaları tek satır olsun, taş sayısı ve "D" plakanın YANINDA dursun, üst boşluklar küçülsün. Atılan taş ve gösterge en az 2,5D öncesi boyunda olsun (karşılaştırma: `git show 1ea02cf:oyunlar/duz-okey/...`), `#siraSerit` hiçbir şeyle çakışmasın ve yazısı tam okunsun.
2. **390x844:** "Gösterge" / "Indicator" ve "Okey" etiketleri alttaki atık taşlarının altına giriyor. Orta grup (deste + sayaç + gösterge) atık köşeleriyle çakışmayacak yükseklikte ve ortada dursun; etiketler tam okunsun.
3. **320x568:** deste sol üst atık taşına (`#pile2`) 8 px biniyor. Araya en az 4 px boşluk.

## Dokunma
101 Okey ve diğer oyunlar; ortak dosyalar (`okey-motoru/`, `ortak/`); oyun kuralı; `id` ve `data-*`.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor.
- 320x568, 360x640, 390x844, 640x640, 667x375, 768x1024, 844x390, 1280x720'de (Türkçe ve İngilizce, 2 tur oynandıktan sonra) `.plaka`, `.say-tas`, `.dagitici`, `.atik-bolge`, `.deste`, `.deste-rozet`, `.gosterge-yer`, `.el-yelpaze`, `#siraSerit`, `.kucuk-dugme`, `.ikon-dugme`, `#istaka` kutuları birbirine binmiyor (`getBoundingClientRect`, 3 px tolerans), ekran dışına taşmıyor, adlar kesilmiyor.
- Görüntüler `oyunlar/ekran-goruntuleri/duz-okey/25d-bosluk/`: 844x390, 667x375, 390x844 ve 320x568'de iki tur sonrası.
- İş 45 dakikaya sığmalı: önce 1. maddeyi bitir, ölçümü kısa bir betikle yap, sonucu bu dosyaya yaz.

## Sonuç
