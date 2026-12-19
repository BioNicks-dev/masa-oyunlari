# Ses dosyaları: kaynak ve lisans

Hepsi Kenney (kenney.nl) paketlerinden, lisans **CC0 1.0** (atıf zorunlu değil). Paketlerin kendi lisans dosyaları `ses/lisanslar/` altında.
Sitelere (kenney.nl, opengameart vb.) gidilmedi; dosyalar GitHub'daki yansılardan alındı.

| Dosya (ortak/ses/) | Özgün dosya | Paket | Alındığı yer (GitHub) |
|---|---|---|---|
| kart_dagit.ogg | cardFan1.ogg | Casino Audio 1.0 | github.com/CraigBuilds/kenney_assets_v2 : assets/Audio/Casino Audio/Audio/ |
| kart_cevir.ogg | cardSlide1.ogg | Casino Audio 1.0 | aynı |
| kart_oyna.ogg | cardPlace1.ogg | Casino Audio 1.0 | aynı |
| kart_topla.ogg | confirmation_003.ogg (0,322 sn, yükselen parlak çan; el/kart alındı) | Interface Sounds 1.0 | github.com/CraigBuilds/kenney_assets_v2 : assets/Audio/Interface Sounds/Audio/ |
| tikla.ogg | click_002.ogg (10 ms, alçak frekanslı yumuşak tık; seçim/onay) | Interface Sounds 1.0 | github.com/CraigBuilds/kenney_assets_v2 : assets/Audio/Interface Sounds/Audio/ |
| uyari.ogg | error_008.ogg (139 ms, yumuşak uyarı; yalnız geçersiz hamle) | Interface Sounds 1.0 | aynı |
| pisti.ogg | jingles-steel_05.ogg | Music Jingles 1.1 | github.com/CraigBuilds/kenney_assets_v2 : assets/Audio/Music Jingles/Audio (Steeldrum)/ |
| kazan.ogg | maximize_005.ogg (0,526 sn, yükselen parlak süpürme; kazanç/coşku) | Interface Sounds 1.0 | github.com/CraigBuilds/kenney_assets_v2 : assets/Audio/Interface Sounds/Audio/ |
| kaybet.ogg | jingles-saxophone_06.ogg | Music Jingles 1.1 | aynı : Audio (Saxophone)/ |
| muzik.ogg | Retro Mystic.ogg (48 sn, 64 kbps; olduğu gibi, yeniden kodlanmadı) | Music Loops 1.1 | github.com/W-Cooke/Rat-Rescue : Assets/Sound/Music/ |
| zar.ogg | diceThrow2.ogg (0,65 sn) | Casino Audio 1.0 | github.com/CraigBuilds/kenney_assets_v2 : assets/Audio/Casino Audio/Audio/ |

Doğrulama notu: `muzik.ogg` (Retro Mystic) SHA-256 özeti `1029ae3ee21f1fb9e78acfabe2866768ea364abd1f571f4e82c717ecd52a9a4a`; `github.com/series-ai/jam-ready-assets` içindeki `kenney-music-loops/audio/Retro/Retro Mystic.ogg` Git LFS işaretçisindeki özetle birebir aynı (aynı depoda Kenney'nin CC0 `License.txt` dosyası var).
Eski `muzik_1.ogg` (Retro Comedy, ~6 sn) ve `muzik_2.ogg` (Retro Beat, ~15 sn) kaldırıldı: farklı tempolu iki kısa parçanın dönüşümlü çalması müzikte ani hızlanma/yavaşlama hissi veriyordu.
Casino (zar dahil)/Interface/Jingles dosyaları, paketlerin tam kopyasını (License.txt ile) tutan depodan geldi; aynı özet karşılaştırması yapılamadı.

Kulakla dinlenmedi: özellikle `kaybet.ogg` ve `pisti.ogg` seçimlerinin uygunluğu (ruh hali) doğrulanmadı.
`tikla.ogg` (click_001, 100 ms, spektral merkez ~3,9 kHz) "alarm" hissi verdiği için click_002 (10 ms, ~1,0 kHz) ile değiştirildi; `uyari.ogg` yalnız geçersiz hamlede ve `UYARI_SEVIYE = 0.45` ile kısık çalar. Seçim ölçütü kulakla değil, süre/spektral merkez/yüksek frekans oranı ölçümüyle yapıldı.

2026-12-17 r3 turu: `kart_topla.ogg` ve `kazan.ogg` kullanıcı geri bildirimiyle değiştirildi (eski sesler uyarı/coşkusuz algılandı). Adaylar, ölçümler ve lisans notu `ses/lisanslar/2026-12-17_ses-r3tur-adaylar.md` içinde; seçilen iki dosya RMS 0,15'e eşitlenerek ogg (Vorbis) olarak yeniden kodlandı. `uyari.ogg` yalnız geçersiz hamlede çalacak şekilde okey101 ceza olayından kaldırıldı.
