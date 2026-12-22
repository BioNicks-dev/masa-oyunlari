durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı (sohbet, 20 Ara 23:45 ET)
onaylayan: Claude 20.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/duz-okey/playgama-hazirlik/*.png
---
## Hedef
duz-okey oyununu Playgama QA'sına hazırla. Pişti 20 Ara'da QA'dan tek hatayla kaldı: **390x844 dikey ekranda öğeler üst üste biniyordu** (el kartları sol alttaki puan paneline; öğreticideki "Geç" düğmesi sağ üstteki simge düğmelerine). Pişti'de düzeltme: `oyunlar/pisti/style.css` dar-dikey media query'de `#elSen { margin-bottom: 58px; }`; öğretici Geç düğmesi balonun içinde (`ortak/ogretici.js`, zaten 5 oyunda aynı). Aynı sorunu bu oyunda bul ve düzelt.

Kontrol listesi (Playgama QA'nın baktıkları), her biri için Sonuç'a GEÇTİ/KALDI yaz:
1. Üst üste binme / kırpılma yok: 390x844, 375x667, 412x915, 844x390, 640x640, 1280x720 — oyuncu eli, puan/skor panelleri, üstteki simge düğmeleri (ses, müzik, menü), öğretici balonu ve Geç düğmesi, el/oyun sonu kutusu. Ölçümü getBoundingClientRect ile yap (kesişen alan 0 olmalı), göz kararı değil.
2. Oyun ilk açılışta İngilizce (varsayılan), `?lang=tr` ile Türkçe; eksik çeviri anahtarı yok.
3. Reklam çağrıları yalnız doğal duraklarda (el sonu, oyun sonu, ana menüye dönüş); ödüllü reklam düğmesi yalnız platform destekliyorsa görünür. Ana menüde Oyna'ya basınca `game_start` reklamı vardır (kullanıcı kararı 20 Ara), kaldırma.
4. Bridge duraklatma ve ses kapama sinyallerine uyuyor (Pişti'deki `platform.js` ile aynı davranış).
5. Ayar ve istatistik kaydı yeniden yüklemede korunuyor.

Yalnız `oyunlar/duz-okey/` içinde çalış. Ortak dosya değişirse `ortak/senkronla.sh` ile 5 oyuna dağıt ve tüm testler geçsin.

## Bitti sayılır, eğer
- Tüm testler geçiyor.
- 1. madde için her ekran boyutunda ekran görüntüsü `oyunlar/ekran-goruntuleri/duz-okey/playgama-hazirlik/` altında, oyun içi ve öğretici açıkken.
- Sonuç bölümünde 5 maddenin her biri GEÇTİ/KALDI, düzeltilenler dosya + önce → sonra.

## Sonuç
1. **GEÇTİ — Üst üste binme / kırpılma yok.** 6 boyut × 4 ekran (oyun içi, öğretici, el sonu, oyun sonu) = 24 PNG + ek uç genişlikler `oyun_ici_360x640.png` ve `oyun_ici_430x932.png` = 26 PNG `oyunlar/ekran-goruntuleri/duz-okey/playgama-hazirlik/` altında. `getBoundingClientRect` ölçümüne üst şerit metinleri (`#kutu0`, `.ad-metin`, `.puan`, `.say-tas`, `#elNo`), geri al düğmesi ve simge düğmeleri dahil; 360–430 px taraması 844 px yükseklikte 1 px, 667 px yükseklikte 5 px adımla TR+EN yapıldı: kesişen alan 0, kırpılma 0, modal taşması/kaydırması 0. Düzeltmeler:
   - **Denetim düzeltmesi (22 Ara)** — `oyunlar/duz-okey/style.css`: `@media (max-width: 430px)` altında `#masa.geri-acik .ust-serit` grid düzeni (`grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: "bilgi ikonlar" "geri geri"; gap: 4px 6px`), `.el-bilgi` bilgi, `.ikonlar` ikonlar, `.geri-al-dugme` geri alanında. Önce: 390x844'te `#elNo` 127–153.9 px iken `#bGeriAl` 141.5–256 px (12.4 px kesişim), 360–406 px'te üst şerit sıkışıyordu → Sonra: `El 1` ile `Geri al (reklam)` kesişimi 0; 360–430 px'te tüm üst şerit metinleri tam okunur.
   - **Denetim düzeltmesi (22 Ara)** — `oyunlar/duz-okey/style.css`: `@media (max-width: 370px)` altında rakip plakalarında padding/gap daraltıldı, `.ad` 13 px, `.say-tas` min 20 px. Önce: 360x640'ta `Mehmet Abi` → `Mehmet A…` kırpılıyordu → Sonra: adlar tam görünür.
   - `oyunlar/duz-okey/js/main.js`: `geriAlDugmeCiz()` artık `#masa` üzerinde `geri-acik` sınıfını açıp kapatıyor (`$('#masa')?.classList.toggle('geri-acik', goster)`).
   - `oyunlar/duz-okey/style.css`: `@media (max-width: 420px)` altında `#masa.geri-acik .ust-serit` gap 6px, `.el-bilgi .av-kap` gizli, `.geri-al-dugme` padding 4px 7px / font .72rem, `.ikonlar` gap 6px, `.ikon-dugme` 36×36, svg 20×20. Önce: 390x844'te `#kutu0`–`#bGeriAl` kesişiyor, 375x667'de taşıyordu → Sonra: 0 kesişme/taşma.
   - `oyunlar/duz-okey/style.css`: `@media (max-height: 460px) and (orientation: landscape)` ile modal sıkıştırıldı (`#modal` padding 6px; `.modal-kutu` `min(94vw, 680px)`, `max-height: calc(100% - 2px)`, padding 8px 14px 10px; h2 1.25rem; rozet/kapat 30px; `.kazanan-dizi` `--mw: 16px`; `.ozet` 2 sütun 13px/1.25; düğmeler 38/34px). Önce: 844x390 el sonu içeriği 418px > 351px kutu, oyun sonu taşıyordu → Sonra: ikisi de kaydırmadan sığıyor.
2. **GEÇTİ — Dil.** Gerçek bridge mock ile varsayılan İngilizce (`Play`, `How to play`), `?lang=tr` ile Türkçe (`Oyna`, `Nasıl oynanır`); tüm `data-i` ve `t('...')` anahtarları mevcut, eksik çeviri 0. (Sahte test bridge'i `tr` varsayılanlıdır; bu bir hata değildir.)
3. **GEÇTİ — Reklam çağrıları.** Statik + runtime doğrulama: `game_start@gercekOyun` (Oyna'da, korundu), `hand_end@elSonuModal`, `game_end@oyunSonuModal` (`#bDevam` sonrası), `back_to_menu@anaGit`; oyun içinde ekstra reklam 0. Ödüllü `#bOdul` yalnız platform destekliyorken görünür, tıklanınca yalnız rewarded sonrası +3 ipucu verir; destek yokken gizli. `hand_end` HIZLI test modunda atlandığı için çağrı konumu statik testle doğrulandı.
4. **GEÇTİ — Bridge duraklatma ve ses.** Runtime: pause gelince `#uygulama`/oyun `pointer-events: none`, devam edince eski haline dönüyor; ses kapatma `muzikDuraklat` ile kaynak sayısını 0'a indiriyor, açmada yeniden başlıyor. Davranış `ortak/js/platform.js` ile aynı; ortak dosya değiştirilmedi, senkron gerekmedi.
5. **GEÇTİ — Ayar ve istatistik kalıcılığı.** Runtime: ayar değişikliği reload sonrası korunuyor; bir el/oyun sonrası istatistik reload sonrası `Oynanan 1 · Kazanılan 1` olarak duruyor. Depolama anahtarı `duzokey.v2`; localStorage/cookie/IndexedDB dışı ek kayıt yok.

**Test:** `cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*' -not -path './test_paket/*' | sort)` → **402/402 pass, 0 fail** (`oyunlar/duz-okey/test/uyum.test.js` içinde 430 px grid ve 370 px ad kuralı denetimleri dahil). Düzen/kanıt betiği `/tmp/opencode/kanit.mjs`; 26 PNG ve 360–430 px TR+EN ölçüm taraması doğrulandı. Bu denetim turunda yalnız `oyunlar/duz-okey/style.css`, `oyunlar/duz-okey/test/uyum.test.js` ve kanıt klasörü değişti; commit/push yapılmadı.

## Denetim (Claude, 21 Ara): yeniden açıldı
390x844 oyun içinde "Geri al (reklam)" düğmesi üst şeritteki "El 1" yazısının üstüne biniyor (kanit: oyun_ici_390x844.png). Düzelt; 360-430 px genişliklerde düğme görünürken yazı tam okunsun. Ölçüme üst şerit metinlerini de kat. Ekran görüntülerini yenile, Sonuç'a yaz.


## Kontrol (gemini-3.8-flash): GECTI
- Üst üste binme ve kırpılma kontrolü (390x844, 375x667, 412x915, 844x390, 640x640, 1280x720): tamam — Tüm ekran boyutlarında ıstaka, skor panelleri, üst düğmeler, öğretici balonu ('Geç' düğmesi içeride) ve el sonu kutusu sorunsuz, çakışma yok.
- İlk açılışta varsayılan İngilizce ve ?lang=tr dil desteği: gorulmuyor — Görüntüler Türkçe arayüzü gösteriyor; varsayılan İngilizce açılış ve URL parametresi statik resimlerden doğrulanamıyor.
- Reklam çağrılarının doğal duraklarda olması ve ödüllü reklam kuralı: gorulmuyor — El sonu kutusunda ödüllü reklam butonu görülüyor ancak reklam tetikleme mantığı ve platform desteği resimden doğrulanamıyor.
- Bridge duraklatma ve ses kapatma sinyallerine uyum: gorulmuyor — Platform bridge olayları ve sinyal tepkileri ekran görüntülerinden test edilemez.
- Ayar ve istatistiklerin yeniden yüklemede korunması: gorulmuyor — Kalıcı veri ve localStorage davranışı resimlerden doğrulanamıyor.
