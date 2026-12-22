durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı (sohbet, 20 Ara 23:45 ET)
onaylayan: Claude 20.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/pis-yedili/playgama-hazirlik/*.png
---
## Hedef
pis-yedili oyununu Playgama QA'sına hazırla. Pişti 20 Ara'da QA'dan tek hatayla kaldı: **390x844 dikey ekranda öğeler üst üste biniyordu** (el kartları sol alttaki puan paneline; öğreticideki "Geç" düğmesi sağ üstteki simge düğmelerine). Pişti'de düzeltme: `oyunlar/pisti/style.css` dar-dikey media query'de `#elSen { margin-bottom: 58px; }`; öğretici Geç düğmesi balonun içinde (`ortak/ogretici.js`, zaten 5 oyunda aynı). Aynı sorunu bu oyunda bul ve düzelt.

Kontrol listesi (Playgama QA'nın baktıkları), her biri için Sonuç'a GEÇTİ/KALDI yaz:
1. Üst üste binme / kırpılma yok: 390x844, 375x667, 412x915, 844x390, 640x640, 1280x720 — oyuncu eli, puan/skor panelleri, üstteki simge düğmeleri (ses, müzik, menü), öğretici balonu ve Geç düğmesi, el/oyun sonu kutusu. Ölçümü getBoundingClientRect ile yap (kesişen alan 0 olmalı), göz kararı değil.
2. Oyun ilk açılışta İngilizce (varsayılan), `?lang=tr` ile Türkçe; eksik çeviri anahtarı yok.
3. Reklam çağrıları yalnız doğal duraklarda (el sonu, oyun sonu, ana menüye dönüş); ödüllü reklam düğmesi yalnız platform destekliyorsa görünür. Ana menüde Oyna'ya basınca `game_start` reklamı vardır (kullanıcı kararı 20 Ara), kaldırma.
4. Bridge duraklatma ve ses kapama sinyallerine uyuyor (Pişti'deki `platform.js` ile aynı davranış).
5. Ayar ve istatistik kaydı yeniden yüklemede korunuyor.

Yalnız `oyunlar/pis-yedili/` içinde çalış. Ortak dosya değişirse `ortak/senkronla.sh` ile 5 oyuna dağıt ve tüm testler geçsin.

## Bitti sayılır, eğer
- Tüm testler geçiyor.
- 1. madde için her ekran boyutunda ekran görüntüsü `oyunlar/ekran-goruntuleri/pis-yedili/playgama-hazirlik/` altında, oyun içi ve öğretici açıkken.
- Sonuç bölümünde 5 maddenin her biri GEÇTİ/KALDI, düzeltilenler dosya + önce → sonra.

## Sonuç
1. **GEÇTİ — Üst üste binme / kırpılma yok.** 6 boyut × 4 ekran (oyun içi, öğretici, el sonu, oyun sonu) = 24 PNG `oyunlar/ekran-goruntuleri/pis-yedili/playgama-hazirlik/` altında güncel kodla üretildi. `getBoundingClientRect` ölçümü (oyuncu eli, puan/skor panelleri, üstteki simge düğmeleri, öğretici balonu + Geç, el/oyun sonu kutusu) tüm boyutlarda **0 sorun**: kesişen alan 0, kırpılma 0, sayfa taşması 0, modal kaydırma 0. Düzeltmeler:
   - `oyunlar/pis-yedili/style.css` — `@media (min-aspect-ratio: 6/5) and (max-height: 470px)` altında `.masa-orta .deste-kolon { flex-direction: row; align-items: center; gap: 4px; }` ve `.masa-orta .deste-rozet-kok { flex: none; }`. **Önce:** 844x390'da `.deste-rozet` (322–455.2, 238.4–276.4) ile `#siraSerit` (285.1–558.9, 239.8–280.3) 4865.9px² kesişiyor ve "Sıra sende! Bir karta tıkla." yazısı rozetin altında kalıyordu; `#kutu2` ile `#renkRozet` 37.6px² kesişiyordu → **Sonra:** rozet 344–477.2 / 186.1–224.1, `#siraSerit` 239.8'de başlıyor (15.7px boşluk); `#renkRozet` 519.6'da, `#kutu2` sağ kenarı 503.8 (15.8px boşluk); örtüşme 0.
   - `oyunlar/pis-yedili/js/ogretici.js` (kaynak `oyunlar/ortak/ogretici.js`, 5 oyuna kopya): Geç düğmesi her ekranda balonun içinde; `kacin: '.alt-bolge'` alanı ve çoklu maske ile balon eli/panelleri örtmüyor; `max-height:700px` kısa/kare ekranda öğreticide yan rakip yelpazeleri gizleniyor. **Önce:** 390x844'te Geç sağ üstteki simge düğmelerine biniyor, balon panellere/ele taşıyordu → **Sonra:** tüm boyutlarda balon/Geç ile el, paneller ve simgeler arasında 0 kesişim; Geç balon sınırları içinde.
   - `oyunlar/pis-yedili/style.css` — dar dikeyde `@media (max-width: 430px)` deste rozeti 14px/svg 18×22 ve yığın boşluğu daraltıldı; alçak yatayda `@media (min-aspect-ratio: 6/5) and (max-height: 470px)` el sonu/oyun sonu penceresi sıkıştırıldı. **Önce:** dar dikeyde/844x390'da taşma ve kaydırma vardı → **Sonra:** 0 örtüşme, 0 kırpılma, `.modal-ic`/`.modal-kutu` taşması 0.
2. **GEÇTİ — Dil.** Gerçek bridge mock ile varsayılan İngilizce (`Play`, `How to play`, `Cards`, `Hand 1 / Goal 100`, `Your turn! Click a card.`, `lang=en`), `?lang=tr` ile Türkçe (`Oyna`, `Nasıl oynanır`). Kaynakta kullanılan 83 anahtarın tamamı EN (118) ve TR (118) sözlüklerinde; EN/TR anahtarları birebir aynı, öğretici sözlüğü 5/5, eksik/boş anahtar 0. Konsol/404 hatası 0.
3. **GEÇTİ — Reklam çağrıları.** Statik + runtime (sahte bridge çağrı kaydı): Oyna'dan önce 0 çağrı; Oyna → `game_start`; el sonu → `hand_end`; oyun sonu → `game_end`; oyundan menüyle ana ekrana dönüş → `back_to_menu`. Oyun içinde ekstra reklam 0; ikinci Oyna yine doğal olarak `game_start`. `game_start` korundu. Ödüllü `#bOdul` yalnız `isRewardedSupported` iken görünür; tıklanınca `showRewarded('hint_pack')` sonrası ipucu 0→3 (+3), metin "Ödül alındı: +3 ipucu"; `odulDestek:false` iken düğme ve not gizli.
4. **GEÇTİ — Bridge duraklatma ve ses.** `js/platform.js` ile `pisti/js/platform.js` birebir aynı (diff boş). Runtime: `PAUSE_STATE_CHANGED(true)` → `platform.duraklatildi()===true`, `#uygulama` `pointer-events:none`; `false` → eski haline dönüyor. `AUDIO_STATE_CHANGED(false)` → `isAudioEnabled()===false` ve AudioContext `suspend`; `true` → `resume`; açılışta ses açıkken müzik kaynağı 1.
5. **GEÇTİ — Ayar ve istatistik kalıcılığı.** Runtime (bridge.storage, reload sonrası): zorluk `usta`, hedef `150`, müzik/ses/kartIpucu `false` seçimleri korunuyor; bir oyun sonu sonrası `pisyedili.v1` içinde `oynanan:1, kazanilan:0, enIyi:70` kaydediliyor ve reload sonrası `#istatistik` = "Oynanan 1 · Kazanılan 0 · En iyi 70". Oyun kodunda localStorage/cookie/IndexedDB yok (statik test).

**Test:** `cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*' -not -path './test_paket/*' | sort)` → **402/402 pass, 0 fail**. Ölçüm/kanıt betiği `/tmp/opencode/pisyedili_kanit.mjs` (24 PNG, 0 sorun); runtime `/tmp/opencode/pisyedili_runtime.mjs` (dil, reklam, bridge, kalıcılık tümü GEÇTİ, 0 konsol hatası). Bu turda `oyunlar/pis-yedili/style.css` ve 24 kanıt PNG'si güncellendi; ortak dosya değiştirilmedi; commit/push yapılmadı.


## Kontrol (gemini-3.8-flash): GECTI
- Üst üste binme / kırpılma yok (farklı çözünürlükler, oyuncu eli, paneller, simgeler, öğretici balonu ve Geç düğmesi): tamam — Tüm çözünürlüklerde arayüz elemanları düzgün hizalı; Geç düğmesi balon içinde, çakışma ve kırpılma görülmüyor.
- Oyun ilk açılışta İngilizce, ?lang=tr ile Türkçe; eksik çeviri anahtarı yok: gorulmuyor — Görseller Türkçe arayüzü ve eksik anahtar olmadığını gösteriyor; varsayılan İngilizce açılış resimden doğrulanamıyor.
- Reklam çağrıları yalnız doğal duraklarda; ödüllü reklam desteği ve game_start akışı: gorulmuyor — El sonu kutusunda ödüllü reklam butonu mevcut ancak reklam çağrı mekanizması resimden test edilemiyor.
- Bridge duraklatma ve ses kapama sinyallerine uyum: gorulmuyor — Platform sinyal davranışları statik ekran görüntülerinden doğrulanamıyor.
- Ayar ve istatistik kaydının yeniden yüklemede korunması: gorulmuyor — Kalıcı veri ve yeniden yükleme davranışı resimlerden test edilemiyor.

## Denetim (Claude, 21 Ara): yeniden açıldı
Sonuç bölümü boş kaldı; 2-5. maddeler doğrulanmamış. 24 ekran görüntüsü depoda hazır, yeniden üretmeden önce onları ve testleri kontrol et. 5 maddenin her biri için Sonuç'a GEÇTİ/KALDI yaz.


## Kontrol (gemini-4-hydrogen): GECTI
- 1. Ust uste binme / kirpilma yok (390x844, 375x667, 412x915, 844x390, 640x640, 1280x720; el, puan paneli, ust dugmeler, ogretici ve Gec dugmesi, el sonu kutusu): tamam — Tum el sonu boyutlarinda ve 1280x720, 375x667 ogreticide el/puan paneli/ust simgeler cakismiyor, Gec dugmesi balon icinde; diger ogretici boyutlari ve oyun sonu kutusu gorulmuyor.
- 2. Ilk acilista Ingilizce (varsayilan), ?lang=tr ile Turkce; eksik ceviri anahtari yok: gorulmuyor — Ekran goruntulerinde ?lang=tr Turkce arayuz tam ve eksik anahtarsiz gorunuyor; varsayilan Ingilizce acilis goruntulenmemis.
- 3. Reklam cagrilari yalniz dogal duraklarda; odullu reklam dugmesi destekleniyorsa gorunur; game_start korunur: gorulmuyor — El sonu kutusunda odullu reklam dugmesi gorunuyor; cagri zamanlamasi, platform kontrolu ve ana menu reklam davranisi statik gorselden gorulmuyor.
- 4. Bridge duraklatma ve ses kapama sinyallerine uyuyor: gorulmuyor — Calisma zamani bridge sinyal davranisi ekran goruntulerinden gorulmuyor.
- 5. Ayar ve istatistik kaydi yeniden yuklemede korunuyor: gorulmuyor — Yeniden yukleme sonrasi kalicilik ekran goruntulerinden gorulmuyor.
