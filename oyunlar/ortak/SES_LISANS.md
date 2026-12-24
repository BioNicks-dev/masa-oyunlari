# Ses dosyaları: kaynak ve lisans

Hepsi **CC0 1.0** (atıf zorunlu değil): efektler Kenney (kenney.nl) paketlerinden, `muzik.ogg` RandomMind'ın OpenGameArt CC0 parçasından. Paketlerin/lisansların kendi lisans dosyaları `ses/lisanslar/` altında.
Kenney dosyaları GitHub'daki yansılardan, `muzik.ogg` ise OpenGameArt'taki CC0 sayfasından indirildi.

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
| muzik.ogg | Loop_Minstrel_Dance_0.wav → ogg (56,3 sn, ~102 kbps, 44,1 kHz stereo; -10,1 dB kazançla eski ortalama seviyeye normalize) | Medieval: Minstrel Dance (RandomMind; CC0 1.0) | opengameart.org/content/medieval-minstrel-dance : /sites/default/files/Loop_Minstrel_Dance_0.wav |
| zar.ogg | diceThrow2.ogg (0,65 sn) | Casino Audio 1.0 | github.com/CraigBuilds/kenney_assets_v2 : assets/Audio/Casino Audio/Audio/ |

Doğrulama notu: `muzik.ogg` (RandomMind, Medieval: Minstrel Dance döngü sürümü) SHA-256 `c4ce7c26c95fd86ae0c1664b7d15116931d9dd9bd7b0a6729fc79c094e181a34`; kaynak `Loop_Minstrel_Dance_0.wav` SHA-256 `0b6d0447f4cd8c5023fee0f24b77b0d5a5ff53f9f9da13f0905783d82c84ccee`. Aday ölçümleri ve seçim gerekçesi `ses/lisanslar/2026-12-20_ortak-muzik-canli-adaylar.md` içinde.
Eski `muzik_1.ogg` (Retro Comedy, ~6 sn) ve `muzik_2.ogg` (Retro Beat, ~15 sn) kaldırıldı: farklı tempolu iki kısa parçanın dönüşümlü çalması müzikte ani hızlanma/yavaşlama hissi veriyordu.
Casino (zar dahil)/Interface/Jingles dosyaları, paketlerin tam kopyasını (License.txt ile) tutan depodan geldi; aynı özet karşılaştırması yapılamadı.

Kulakla dinlenmedi: özellikle `kaybet.ogg` ve `pisti.ogg` seçimlerinin uygunluğu (ruh hali) doğrulanmadı.
`tikla.ogg` (click_001, 100 ms, spektral merkez ~3,9 kHz) "alarm" hissi verdiği için click_002 (10 ms, ~1,0 kHz) ile değiştirildi; `uyari.ogg` yalnız geçersiz hamlede ve `UYARI_SEVIYE = 0.45` ile kısık çalar. Seçim ölçütü kulakla değil, süre/spektral merkez/yüksek frekans oranı ölçümüyle yapıldı.

2026-12-17 r3 turu: `kart_topla.ogg` ve `kazan.ogg` kullanıcı geri bildirimiyle değiştirildi (eski sesler uyarı/coşkusuz algılandı). Adaylar, ölçümler ve lisans notu `ses/lisanslar/2026-12-17_ses-r3tur-adaylar.md` içinde; seçilen iki dosya RMS 0,15'e eşitlenerek ogg (Vorbis) olarak yeniden kodlandı. `uyari.ogg` yalnız geçersiz hamlede çalacak şekilde okey101 ceza olayından kaldırıldı.

2026-12-20 canlı müzik turu: `muzik.ogg`, Kenney Retro Mystic (48 sn, 81 BPM, G majör) yerine RandomMind "Medieval: Minstrel Dance" döngü sürümüyle (56,3 sn, 129 BPM, G# majör) değiştirildi. Dosya -10,1 dB kazançla eski ortalama seviyeye (-24,7 dBFS) normalize edilip libvorbis q3 ile kodlandı; `MUZIK_SEVIYE` 0.22→0.32, `MUZIK_LOWPASS` 2500→5000 Hz yapıldı. Adaylar/ölçümler `ses/lisanslar/2026-12-20_ortak-muzik-canli-adaylar.md` içinde. Kulakla dinlenmedi; seçim ölçümle yapıldı.
