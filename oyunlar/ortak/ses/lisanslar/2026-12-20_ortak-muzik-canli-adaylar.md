# 2026-12-20 ortak müzik — adaylar, ölçümler ve seçim

Kaynak lisansı: **CC0 1.0** (atıf zorunlu değil). Adaylar yalnızca depo içine (`ortak/ses/aday/`) indirildi ve ölçümden sonra silindi; yalnız seçilen `muzik.ogg` kaldı.

- Kenney paketleri: github.com/CraigBuilds/kenney_assets_v2, commit `53fc78e81ee0c604fb216d289100ea1bd8516591`, `assets/Audio/Music Loops/Loops/` (Music Loops 1.1, CC0).
- OpenGameArt CC0 parçaları: `opengameart.org/sites/default/files/...` (aşağıdaki tabloda dosya adı = indirme yolu).

## Ölçüm yöntemi

`ffmpeg` (libvorbis) ile 44,1 kHz stereo float PCM'e çözüldü; numpy ile ölçüldü:

- **Ortalama (dBFS):** tüm örneklerin stereo RMS'i (`volumedetect mean_volume` ile aynı).
- **Spektral merkez (Hz):** 4096 örnekli pencerelerde genlik ağırlıklı ortalama frekans.
- **>5 kHz / >8 kHz %:** toplam genliğin bu bantlardaki payı (tiz/sertlik göstergesi).
- **BPM:** başlangıç (spectral flux) zarfının özilintisinden 90–150 aralığında.
- **Ton:** kromadan Krumhansl majör/minör şablon korelasyonu (yaklaşık).
- **Dikiş:** döngü kırılma noktasındaki (`son örnek -> ilk örnek`) sıçramanın parça içi tipik örnek farkına oranı; ~1–2 normal, büyük değer tık/boşluk.

## Ana adaylar (≥ 40 sn döngüler)

| Dosya | Kaynak | Süre (sn) | Ortalama (dBFS) | Spektral merkez (Hz) | >5 kHz % | >8 kHz % | BPM | Ton | Dikiş | Sonuç |
|---|---|---:|---:|---:|---:|---:|---:|---|---:|---|
| Loop_Minstrel_Dance_0.wav | RandomMind, Medieval: Minstrel Dance | 56,3 | -14,6 | 1671 | 10,1 | 4,8 | 129 | G# majör | 1,56 | **SEÇİLDİ** |
| Loop_Rejoicing.wav | RandomMind, Medieval: Rejoicing | 41,8 | -14,6 | 1933 | 11,4 | 5,5 | 136 | C majör | 0,00* | Elendi: BPM 136 (>130), baş/son ~20 ms sessiz (*dikiş 0 çünkü iki uç da sessiz) |
| Loop_The_Bards_Tale.wav | RandomMind, Medieval: The Bards Tale | 57,7 | -14,6 | 1112 | 4,4 | 1,8 | 110 | A minör | 1,05 | Elendi: çok karanlık (merkez 1112 Hz, donuk/baygın riski), minör |
| Loop_Kings_Feast_0.wav | RandomMind, Medieval: King's Feast | 80,7 | -23,2 | 1349 | 7,0 | 3,4 | 108 | A# minör | 4,31 | Elendi: dikişte sıçrama yüksek (4,31), minör, seviye düşük |
| Loop_The_Old_Tower_Inn.wav | RandomMind, Medieval: The Old Tower Inn | 50,0 | -19,8 | 1764 | 13,6 | 6,8 | 92 | F majör | 16,77 | Elendi: dikişte belirgin tık (16,77), tempo yavaş (92) |
| crowded_pub_2025.ogg | Bobjt, Crowded Pub | 42,5 | -15,2 | 3583 | 40,2 | 31,9 | 112 | A majör | 0,26 | Elendi: tiz oranı yüksek (>8 kHz %31,9; tırmalayıcı riski) |
| banana_track.ogg | skrjablin, Banana Track | 123,8 | -15,1 | 2784 | 21,5 | 12,1 | 129 | F majör | 0,08 | Elendi: uzun ve neşeli ama tempo ölçümü 129 (başka ölçümde 86), dikiş iyi; tiz oranı adaydan yüksek |
| keep_dream.ogg | congusbongus, Keep your dream alive! | 73,4 | -18,3 | 3018 | 20,5 | 12,5 | 103 | A minör | 2,69 | Elendi: chiptune, tiz oranı yüksek, minör, dikiş orta |
| flowerbed_fields.ogg | Zane Little Music, Flowerbed Fields | 105,9 | -21,9 | 4590 | 41,3 | 23,8 | 144 | D minör | 1,17 | Elendi: çok hızlı (144), çok tiz |
| desert_theme.wav | Wolfgang_, Desert Theme | 39,7 | -26,5 | 3835 | 30,7 | 19,0 | 144 | F majör | 0,99 | Elendi: 40 sn altı, hızlı, tiz |
| headinthesand.ogg | congusbongus, Head in the Sand | 38,4 | -27,7 | 1668 | 11,9 | 5,5 | 99 | C majör | 0,39 | Elendi: 40 sn altı |

## Kenney Music Loops (hepsi < 40 sn olduğu için elendi; ölçüm yine de yapıldı)

| Dosya | Süre (sn) | Ortalama (dBFS) | Spektral merkez (Hz) | >5 kHz % | >8 kHz % | BPM | Ton |
|---|---:|---:|---:|---:|---:|---:|---|
| Polka_Train.ogg | 16,0 | -18,0 | 3653 | 34,2 | 23,7 | 120 | A minör |
| Swinging_Pants.ogg | 24,2 | -17,5 | 3114 | 32,2 | 23,6 | 152 | C majör |
| Cheerful_Annoyance.ogg | 12,0 | -15,7 | 3298 | 30,7 | 20,8 | 152 | G minör |
| Farm_Frolics.ogg | 10,7 | -18,2 | 3632 | 38,8 | 26,8 | 92 | A minör |
| Alpha_Dance.ogg | 14,8 | -17,8 | 4091 | 38,6 | 26,9 | 129 | F majör |
| Time_Driving.ogg | 8,0 | -18,4 | 3829 | 36,5 | 26,3 | 120 | G majör |

## Seçim gerekçesi

`Loop_Minstrel_Dance_0.wav` (RandomMind, CC0) seçildi:

- **40 sn üstü tek parça:** 56,3 sn; 16 sn'lik döngüleri tekrarlamaya gerek yok.
- **Tempo:** 129 BPM (100–130 aralığında; eski parça 81 BPM idi → belirgin canlılık).
- **Ton:** G# majör (neşeli); Krumhansl korelasyonu majör lehine.
- **Tiz yok:** spektral merkez 1671 Hz, >5 kHz %10,1, >8 kHz %4,8. Eski parçada bu oran %21,7 / %13,8 idi; yeni parça tiz açıdan daha yumuşak.
- **Dikiş:** 1,56 (tık yok, baş/son aktif; döngüye uygun).
- **Tema:** Ortaçağ tavern/minstrel dansı — kahvehane/masa oyunu havasına uygun.
- **Lisans:** CC0 1.0.

## `muzik.ogg` üretimi

Kaynak WAV (`Loop_Minstrel_Dance_0.wav`, SHA-256 `0b6d0447f4cd8c5023fee0f24b77b0d5a5ff53f9f9da13f0905783d82c84ccee`) → `ffmpeg` libvorbis `-q:a 3`, 44,1 kHz stereo, `-10,1 dB` kazanç (ortalama seviye eski `muzik.ogg` ile aynı -24,7 dBFS olsun diye).

Çıktı `muzik.ogg`: 56,3 sn, 719.285 bayt, ortalama -24,7 dBFS, tepe -11,1 dBFS, spektral merkez 1617 Hz, >5 kHz %9,7, >8 kHz %4,5, 129 BPM, G# majör, dikiş 1,10.
SHA-256 `c4ce7c26c95fd86ae0c1664b7d15116931d9dd9bd7b0a6729fc79c094e181a34`.

Efektler müziğin üstünde kalsın diye dosya eski ortalama seviyeye çekildi; `MUZIK_SEVIYE` 0.22 → 0.32 (+3,2 dB) ve `MUZIK_LOWPASS` 2500 → 5000 Hz açıldı.
