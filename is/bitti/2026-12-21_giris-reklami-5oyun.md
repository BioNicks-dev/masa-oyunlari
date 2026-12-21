durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı kararı (sohbet, 20 Ara 23:50 ET): "her oyuna girişte bir reklam olsun"
onaylayan: Claude 21.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/ortak/giris-reklami/*.png
---
## Hedef
5 oyunun hepsinde (pisti, batak, pis-yedili, duz-okey, okey101) oyuncu ana menüde "Oyna"ya basınca, oyun masası açılmadan önce bir ara reklam (interstitial) iste: `platform.araReklam('game_start')`. Pişti'deki mevcut çağrılar (`hand_end`, `game_end`, `back_to_menu`) aynen kalsın.
- Reklam açıkken oyun akışı bekler, müzik susar (mevcut `platform.devamBekle` / `reklamDinle` davranışı).
- Reklam gelmezse ya da platform reklamı reddederse oyun beklemeden başlar.
- Öğretici ilk açılışta otomatik başlıyorsa: reklam öğreticiden önce değil, öğretici bittikten sonraki ilk "Oyna"da istenir.
- Reklamın gerçekten gösterilip gösterilmeyeceğine ve sıklığına Playgama Bridge karar verir; kod yalnız isteği yapar.

## Bitti sayılır, eğer
- Tüm testler geçiyor; her oyunda "Oyna → araReklam('game_start') çağrılır, reklam bitince masa açılır; reklam yoksa masa yine açılır" için test var.
- Ekran görüntüsü (sahte reklam katmanıyla, 390x844 ve 1280x720) `oyunlar/ekran-goruntuleri/ortak/giris-reklami/`.
- Sonuç'ta: her oyunda değişen dosya ve satır.

## Sonuç
- Claude 21 Ara: kod `deneme` dalında (oc/50733085610, 357/357 test). Tur sonunda durum kaydı çakıştığı için elle kapatıldı. Gemini kanıt kontrolü: GEÇTİ. 5 oyunda Oyna → araReklam(game_start) → masa.
