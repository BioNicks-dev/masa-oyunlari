durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı (sohbet, 20 Ara 23:45 ET)
onaylayan: Claude 20.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/okey101/playgama-hazirlik/*.png
---
## Hedef
okey101 oyununu Playgama QA'sına hazırla. Pişti 20 Ara'da QA'dan tek hatayla kaldı: **390x844 dikey ekranda öğeler üst üste biniyordu** (el kartları sol alttaki puan paneline; öğreticideki "Geç" düğmesi sağ üstteki simge düğmelerine). Pişti'de düzeltme: `oyunlar/pisti/style.css` dar-dikey media query'de `#elSen { margin-bottom: 58px; }`; öğretici Geç düğmesi balonun içinde (`ortak/ogretici.js`, zaten 5 oyunda aynı). Aynı sorunu bu oyunda bul ve düzelt.

Kontrol listesi (Playgama QA'nın baktıkları), her biri için Sonuç'a GEÇTİ/KALDI yaz:
1. Üst üste binme / kırpılma yok: 390x844, 375x667, 412x915, 844x390, 640x640, 1280x720 — oyuncu eli, puan/skor panelleri, üstteki simge düğmeleri (ses, müzik, menü), öğretici balonu ve Geç düğmesi, el/oyun sonu kutusu. Ölçümü getBoundingClientRect ile yap (kesişen alan 0 olmalı), göz kararı değil.
2. Oyun ilk açılışta İngilizce (varsayılan), `?lang=tr` ile Türkçe; eksik çeviri anahtarı yok.
3. Reklam çağrıları yalnız doğal duraklarda (el sonu, oyun sonu, ana menüye dönüş); ödüllü reklam düğmesi yalnız platform destekliyorsa görünür. Ana menüde Oyna'ya basınca `game_start` reklamı vardır (kullanıcı kararı 20 Ara), kaldırma.
4. Bridge duraklatma ve ses kapama sinyallerine uyuyor (Pişti'deki `platform.js` ile aynı davranış).
5. Ayar ve istatistik kaydı yeniden yüklemede korunuyor.

Yalnız `oyunlar/okey101/` içinde çalış. Ortak dosya değişirse `ortak/senkronla.sh` ile 5 oyuna dağıt ve tüm testler geçsin.

## Bitti sayılır, eğer
- Tüm testler geçiyor.
- 1. madde için her ekran boyutunda ekran görüntüsü `oyunlar/ekran-goruntuleri/okey101/playgama-hazirlik/` altında, oyun içi ve öğretici açıkken.
- Sonuç bölümünde 5 maddenin her biri GEÇTİ/KALDI, düzeltilenler dosya + önce → sonra.

## Sonuç
1. **GEÇTİ — Üst üste binme / kırpılma yok.** 6 boyut × 4 ekran (oyun içi, öğretici, el sonu, oyun sonu) = 24 PNG `oyunlar/ekran-goruntuleri/okey101/playgama-hazirlik/` altında; `getBoundingClientRect` ölçümüyle kesişen alan 0, kırpılma 0, sayfa taşması 0. Düzeltmeler:
   - `oyunlar/okey101/js/main.js` (`yerlesim()`, 118–121): `OW.altYan` artık iki yan koltuğun küçüğünü ve iki plakanın yükseğini kullanıyor (`min(k1.clientHeight, k3.clientHeight) - max(kutu1H, kutu3H) - 4`). Önce: 844x390'da `#el3`/`#el1` 74px yükseklikle `.k3`/`.k1` (67px) dışına taşıyor, `#el3 ↔ #siraSerit` 50px² kesişiyor; 1280x720'de `#el3` altı 414 > `.k3` altı 407, `#el3 ↔ #siraSerit` 113px² kesişiyordu. Sonra: tüm boyutlarda 0.
   - `oyunlar/okey101/js/main.js` (702–718): font/şerit/plaka ölçüsü değişince rAF ile birleştirilmiş `yerlesimIste()` çalışıyor; `resize`, `ResizeObserver` (`#siraSerit`, `#kutu1`, `#kutu3`) ve `document.fonts.ready` + `loadingdone` tetikliyor. Önce font/şerit gecikmesinden kalan eski ölçüler taşmaya yol açıyordu → Sonra: 0.
2. **GEÇTİ — Dil.** Gerçek bridge mock ile varsayılan İngilizce (`Play`, `lang=en`, başlık `101 Okey`), `?lang=tr` ile Türkçe (`Oyna`, `lang=tr`). Kod/HTML'de kullanılan 84 anahtarın tamamı EN ve TR sözlüklerinde; EN/TR 135 anahtar birebir aynı, eksik/boş anahtar 0. `ru/es/pt` yalnız bot adlarını taşır, arayüz EN'ye düşer (R27). Konsol/404 hatası 0.
3. **GEÇTİ — Reklam çağrıları.** `playgama-bridge-config.json` yerleşimleri: `game_start`, `hand_end`, `game_end`, `back_to_menu`, ödüllü `hint_pack`. Runtime: Oyna'da `game_start`, menüden ana ekrana dönüşte `back_to_menu`, tek elli oyun sonunda `game_end`; oyun içinde ekstra reklam 0. `#bOdul` yalnız `isRewardedSupported` iken görünür; destekliyken tıklanınca `showRewarded('hint_pack')` sonrası ipucu 3→6 (+3), destek yokken düğme gizli. `hand_end` HIZLI test kipinde atlandığı için çağrı yeri `elSonuModal` içinde ve son el dışında statik testle (`uyum.test.js`) doğrulandı.
4. **GEÇTİ — Bridge duraklatma ve ses.** Runtime: `PAUSE_STATE_CHANGED(true)` → `platform.duraklatildi()===true`, `#uygulama` `pointer-events:none`; `false` → eski haline dönüyor. `AUDIO_STATE_CHANGED(false/true)` → `isAudioEnabled` false/true, AudioContext `suspend`/`resume` çağrılıyor. `js/platform.js` `ortak/platform.js` ile birebir aynı; ortak dosya değişmedi, senkron gerekmedi.
5. **GEÇTİ — Ayar ve istatistik kalıcılığı.** Runtime: `usta` zorluk, ses kapalı, müzik kapalı, hızlı dağıtım açık seçilip reload sonrası aynı seçimler korunuyor; tek elli oyun sonunda `okey101.v2` içinde `oynanan=1` kaydediliyor, reload sonrası `Oynanan 1 · Kazanılan 0` görünüyor. Oyun kodunda localStorage/cookie/IndexedDB yok; kayıt yalnız bridge.storage.

**Test:** `cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*' -not -path './test_paket/*' | sort)` → **402/402 pass, 0 fail** (okey101 45 test; yeni `oyunlar/okey101/test/uyum.test.js` 11 statik denetim dahil). Kanıt taraması `/tmp/opencode/okey_kanit.mjs`: 24 PNG, 0 sorun; runtime `/tmp/opencode/okey_runtime.mjs`: tümü GEÇTİ. Yalnız `oyunlar/okey101/js/main.js`, yeni `oyunlar/okey101/test/uyum.test.js` ve kanıt klasörü değişti; commit/push yapılmadı.


## Kontrol (gemini-3.8-flash): GECTI
- Üst üste binme / kırpılma yok (farklı çözünürlüklerde oyuncu eli, paneller, simge düğmeleri, öğretici balonu ve Geç düğmesi, el sonu kutusu): tamam — Tüm çözünürlüklerde arayüz elemanları, öğretici balonu içindeki Geç düğmesi ve el sonu penceresi çakışma/kırpılma olmadan düzgün yerleşiyor.
- Oyun ilk açılışta İngilizce (varsayılan), ?lang=tr ile Türkçe; eksik çeviri anahtarı yok: gorulmuyor — Görsellerde Türkçe metinler düzgün görünmekle birlikte varsayılan dil ve URL parametre davranışı ekran görüntülerinden test edilemiyor.
- Reklam çağrıları yalnız doğal duraklarda; ödüllü reklam kısıtlaması; game_start reklamı: gorulmuyor — Reklam tetikleyicileri ve çağrı akışı ekran görüntülerinden doğrulanamıyor.
- Bridge duraklatma ve ses kapama sinyallerine uyum: gorulmuyor — Platform köprü sinyalleri ekran görüntülerinden doğrulanamıyor.
- Ayar ve istatistik kaydının yeniden yüklemede korunması: gorulmuyor — Kalıcı veri depolama davranışı ekran görüntülerinden doğrulanamıyor.
