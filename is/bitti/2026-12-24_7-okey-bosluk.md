durum: bitti
oncelik: normal
uygun: kod
kaynak: Claude denetimi (24 Ara): Okey 2,5D görünümü (deneme 20dc37f) iyi, üç binme kaldı
onaylayan: Claude 24.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/duz-okey/25d-bosluk/*.png
---
## Önce oku: önceki iki tur neden yarıda kaldı
Depo klasörünün dışına çıkan komut (`cd /tmp`, `cd ../pisti`) otomatik reddediliyor ve tur o anda bitiyor. Bu yüzden:
- Hep depo kökünde kal, `cd` kullanma. Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- Geçici betikleri yalnız `/tmp/opencode/` altına yaz. `/tmp`'nin başka yerine kurulum yapma.
- Önce CSS'i yaz, sonra ölç. Ara özet yazıp durma; "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Yalnız `oyunlar/duz-okey/style.css`. Neden: taş sayısı rozeti plakanın altında ayrı satırda durduğu için üst şerit büyüyor, orta masa eziliyor.

1. Aşağıdaki kuralları dosyanın EN SONUNA ekle. Tarayıcıda denendi: 844x390, 667x375, 360x640 ve 390x844'teki bütün binmeleri çözüyor.
```css
@media (max-height: 460px) {
  #uygulama.gorunum-25d .plaka-kap { flex-direction: row; gap: 5px; }
  #uygulama.gorunum-25d .plaka, #uygulama.gorunum-25d .plaka-serit .plaka { font-size: .8rem; padding: 2px 7px 3px; }
}
@media (max-width: 460px) and (max-aspect-ratio: 6/5) {
  #uygulama.gorunum-25d .plaka-serit .plaka-kap .alt { position: absolute; right: -6px; bottom: -7px; z-index: 2; }
}
```
2. 320x568'de deste hâlâ sol üst atık taşına (`#pile2`) 9x4 px biniyor. Yalnız dar ve kısa dikey ekranda (`max-width: 340px`) deste grubunu sağa ya da aşağı kaydır ya da desteyi biraz küçült; arada en az 4 px kalsın.

## Dokunma
101 Okey ve diğer oyunlar; ortak dosyalar (`okey-motoru/`, `ortak/`); JS; renkler, taşlar, ıstaka.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor.
- 320x568, 360x640, 390x844, 640x640, 667x375, 768x1024, 844x390, 1280x720'de `.atik-bolge`, `.deste`, `.deste-rozet`, `.gosterge-yer`, `.el-yelpaze`, `#siraSerit`, düğmeler ve `#istaka` birbirine binmiyor (`getBoundingClientRect`, 3 px tolerans). Taş sayısı rozeti kendi plakasının köşesine binebilir ama adı ve skoru kapatmaz.
- Görüntüler `oyunlar/ekran-goruntuleri/duz-okey/25d-bosluk/`: 844x390, 667x375, 390x844 ve 320x568.

## Sonuç
- `oyunlar/duz-okey/style.css` sonuna verilen iki `@media` bloğu eklendi (kısa yatayda `plaka-kap` tek satır ve küçük plaka; dar dikeyde taş sayısı rozeti plakanın köşesinde).
- 320x568 için `@media (max-width: 340px)` altında `#uygulama.gorunum-25d .deste-grup { transform: translateY(10px); }` eklendi; `#pile2` ile `#deste` arasındaki dikey boşluk 6,3 px (≥4 px), çakışma yok.
- 320x568, 360x640, 390x844, 640x640, 667x375, 768x1024, 844x390, 1280x720 boyutlarında (tr/en; dağıtım sonrası ve taş çekme sonrası) `.atik-bolge`, `.deste`, `.deste-rozet`, `.gosterge-yer`, `.el-yelpaze`, `#siraSerit`, düğmeler ve `#istaka` arasında 3 px toleransı aşan çakışma yok; sayfa taşmıyor.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')` → 433/433 geçti.
- Kanıtlar: `oyunlar/ekran-goruntuleri/duz-okey/25d-bosluk/844x390.png`, `667x375.png`, `390x844.png`, `320x568.png`.
- Ajan: opencode/deepseek-v4.1-flash-free; commit/push yapılmadı.


## Kontrol (gemini-4-hydrogen): GECTI
- 1. max-height: 460px ve max-width: 460px media sorgulari ile plaka ve rozet duzenlemeleri: tamam — 667x375 ve 844x390 goruntulerinde plakalar yatay ve kucuk gorunuyor, rozet yaninda duruyor; 320x568 ve 390x844 goruntulerinde .plaka-serit rozetleri sag alt kosede konumlanmis (CSS dosya sirasi goruntuden dogrudan gorulmuyor).
- 2. 320x568 ekraninda deste ile sol ust atik tasi (#pile2) arasindaki binmenin giderilmesi ve en az 4 px bosluk birakilmasi: tamam — 320x568 goruntusunde deste grubu #pile2 kutusunun altinda konumlanmis, ust uste binme yok ve arada belirgin bosluk goruluyor.
