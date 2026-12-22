durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı (sohbet, 20 Ara 23:45 ET)
onaylayan: Claude 20.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/batak/playgama-hazirlik/*.png
---
## Hedef
batak oyununu Playgama QA'sına hazırla. Pişti 20 Ara'da QA'dan tek hatayla kaldı: **390x844 dikey ekranda öğeler üst üste biniyordu** (el kartları sol alttaki puan paneline; öğreticideki "Geç" düğmesi sağ üstteki simge düğmelerine). Pişti'de düzeltme: `oyunlar/pisti/style.css` dar-dikey media query'de `#elSen { margin-bottom: 58px; }`; öğretici Geç düğmesi balonun içinde (`ortak/ogretici.js`, zaten 5 oyunda aynı). Aynı sorunu bu oyunda bul ve düzelt.

Kontrol listesi (Playgama QA'nın baktıkları), her biri için Sonuç'a GEÇTİ/KALDI yaz:
1. Üst üste binme / kırpılma yok: 390x844, 375x667, 412x915, 844x390, 640x640, 1280x720 — oyuncu eli, puan/skor panelleri, üstteki simge düğmeleri (ses, müzik, menü), öğretici balonu ve Geç düğmesi, el/oyun sonu kutusu. Ölçümü getBoundingClientRect ile yap (kesişen alan 0 olmalı), göz kararı değil.
2. Oyun ilk açılışta İngilizce (varsayılan), `?lang=tr` ile Türkçe; eksik çeviri anahtarı yok.
3. Reklam çağrıları yalnız doğal duraklarda (el sonu, oyun sonu, ana menüye dönüş); ödüllü reklam düğmesi yalnız platform destekliyorsa görünür. Ana menüde Oyna'ya basınca `game_start` reklamı vardır (kullanıcı kararı 20 Ara), kaldırma.
4. Bridge duraklatma ve ses kapama sinyallerine uyuyor (Pişti'deki `platform.js` ile aynı davranış).
5. Ayar ve istatistik kaydı yeniden yüklemede korunuyor.

Yalnız `oyunlar/batak/` içinde çalış. Ortak dosya değişirse `ortak/senkronla.sh` ile 5 oyuna dağıt ve tüm testler geçsin.

## Bitti sayılır, eğer
- Tüm testler geçiyor.
- 1. madde için her ekran boyutunda ekran görüntüsü `oyunlar/ekran-goruntuleri/batak/playgama-hazirlik/` altında, oyun içi ve öğretici açıkken.
- Sonuç bölümünde 5 maddenin her biri GEÇTİ/KALDI, düzeltilenler dosya + önce → sonra.

## Sonuç

- **1. Üst üste binme / kırpılma: GEÇTİ.** 6 boyutun hepsinde (`390x844`, `375x667`, `412x915`, `844x390`, `640x640`, `1280x720`) `getBoundingClientRect` ile ölçüldü:
  - Oyun içi (`oyun_ici_*`): oyuncu eli, bilgi/skor panelleri, üst simge düğmeleri, Geri al düğmesi arasında `overlaps: []`, `clip: []`, `textOver: []`.
  - Öğretici açık (`ogretici_*`, 1. adım): balon ile el/paneller arasında `overlaps: []`, `clip: []`, `Geç` balonun içinde (`gecInBubble: true`).
  - El sonu (`el_sonu_*`, "Tur bitti") ve oyun sonu (`oyun_sonu_*`, "Oyun bitti"): kutu içeriği taşmıyor/kırpılmıyor, gerçek çakışma yok.
  - Kanıt: `oyunlar/ekran-goruntuleri/batak/playgama-hazirlik/` altında 24 PNG'nin tamamı güncel kodla üretildi; tüm boyutlar doğrulandı.
- **2. Dil: GEÇTİ.** Gerçek bridge mock ile varsayılan açılış `lang:"en"` (`Play / How to play / Settings`, `Played 0 · Won 0 · Best 0`); `?lang=tr` ile `lang:"tr"` (`Oyna / Nasıl oynanır / Ayarlar`, `Oynanan 0 · Kazanılan 0 · En iyi 0`). Başlık `Batak`; eksik çeviri anahtarı yok.
- **3. Reklam çağrıları: GEÇTİ.** Sahte bridge ile: oyun öncesi reklam yok; `#bOyna` sonrası `game_start` geliyor. 3 ellik oyun sonunda çağrılar `["game_start","hint_pack","hand_end","hand_end","game_end"]` (el sonları `hand_end`, oyun sonu `game_end`; `hint_pack` Geri al'ın ödüllü reklamı). Gerçek bridge'de `rewarded:false` iken Geri al gizli; destekliyorsa ilk hamleden sonra görünüp tıklanınca `showRewarded` çağırıyor ve geri alma sonrası gizleniyor.
- **4. Bridge duraklatma/ses sinyalleri: GEÇTİ.** Duraklatınca `pointer-events: none`, `platform.duraklatildi() === true`; bırakınca `false`. Ses kapatma/açma sinyalleri `sesKapali` durumunu sırasıyla `true/false` yapıyor; davranış Pişti `platform.js` ile aynı.
- **5. Ayar ve istatistik kaydı: GEÇTİ.** `zorluk:"usta"`, `ses:false` gibi ayarlar `batak.v1` kaydına yazıldı; sayfa yenilendikten sonra kayıt birebir aynı (`ayar` ve `istatistik.oynanan:1` korunuyor), UI seçili ayarı (`usta`) ve `sesKapali:true` durumunu gösteriyor.
- **Düzeltilen dosyalar (önce → sonra):**
  - `oyunlar/batak/index.html`: Geri al düğmesi `#masa` içinde mutlak konumdan `.bar` içine, bilgi kutusu ile simge düğmelerinin arasına taşındı; dar ekranda üst öğelerle çakışması bitti.
  - `oyunlar/batak/style.css`: `.k-ust` `justify-self:center; width:max-content` yapılarak başlık/üst satır genişliği düzeltildi; eski `#masa > .geri-al-dugme` absolute ve dikey `+128px` kuralları kaldırıldı, `.bar .geri-al-dugme` flex öğesi yapıldı; `max-width:440px` altında 30x30 kompakt `↶` ikon.
  - `oyunlar/ortak/ogretici.js` ve 5 oyun kopyası (`pisti`, `batak`, `pis-yedili`, `okey101`, `duz-okey`; `duz-okey`'in ekstra `.mesaj` CSS'i korundu): `sigdir` fallback'i hedef ile `kacin` arasındaki dikey aralığı bölüp en geniş parçayı seçiyor; balon artık koz gibi dar boşluklarda alt/üst kenara sıkışıp kırpılmıyor.
  - `oyunlar/ortak/test/ogretici.test.js`: hedef ile el arasındaki boşluğa sığma regresyon testi eklendi.
- **Testler:** `cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*' -not -path './test_paket/*' | sort)` → **375 test, 375 geçti, 0 kaldı**.
