durum: yapiliyor:oc-50950023539
deneme: 1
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
(deneme 1: 45 dk sure doldu)
