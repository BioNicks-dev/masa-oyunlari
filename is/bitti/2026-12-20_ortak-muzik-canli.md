durum: bitti
oncelik: normal
uygun: kod
---
## Hedef
**ÖNEMLİ (20 Ara 1. deneme reddedildi):** Çalışma klasörünün DIŞINA çıkan her komut otomatik reddediliyor (`/tmp`, `cd ..`, `~`, mutlak yol). İndirme, açma ve ölçümün hepsini depo içinde yap: `oyunlar/ortak/ses/aday/` (iş bitince bu klasörü sil, yalnız seçilen `muzik.ogg` ve lisans notu kalsın). Örn. `curl -L -o oyunlar/ortak/ses/aday/x.zip <url>` ve `unzip -d oyunlar/ortak/ses/aday/x oyunlar/ortak/ses/aday/x.zip`.

Kullanıcı notu (20 Ara 00:46 ET, test sayfasında 5 oyunu oynadı): "Müzikler biraz baygın geldi."
Geçmiş: 13 Ara'da eski müzik "kulağı tırmalıyor" dendi; şimdi tek parça çalıyor (Kenney Retro Mystic, 48 sn, seviye 0.22, lowpass 2500 Hz). Sonuç fazla yumuşak/cansız. Hedef ikisinin ortası: canlı, neşeli, kahvehane/masa oyunu havası, ama tiz ve tırmalayıcı değil.

1. CC0 kaynaklardan (Kenney "Music Jingles"/"Retro"/diğer Kenney müzik paketleri, OpenGameArt CC0) 3–5 aday döngü müziği indir. Lisans notu `oyunlar/ortak/ses/lisanslar/`.
2. **Seçimi ajan yapar, kullanıcıya sorulmaz.** Ölçütler: tempo orta-hızlı (yaklaşık 100–130 BPM), majör/neşeli, döngü dikişi duyulmaz (en az 40 sn), tiz zirve yok. Adayları ffmpeg/python ile ölç (süre, ortalama seviye, spektral merkez) ve ölçüm tablosunu Sonuç'a yaz.
3. Seviyeyi 0.22'den yaklaşık 0.30–0.35'e çıkar; lowpass'ı 2500 Hz'den yaklaşık 4000–5000 Hz'e aç (ya da kaldır, tiz yoksa). Efekt sesleri müziğin altında kalmasın.
4. `muzik.ogg` yerine koy, `ortak/senkronla.sh` ile 5 oyuna dağıt. Mute düğmesi, `platform.isAudioEnabled` ve sekme gizlenince durma davranışı bozulmamalı (Playgama 3.3.x).

## Bitti sayılır, eğer
Tüm testler geçiyor; yeni müzik 5 oyunda; Sonuç'ta aday ölçüm tablosu + seçim gerekçesi + yeni seviye/filtre değerleri.

## Sonuç

**Seçilen:** RandomMind — "Medieval: Minstrel Dance", döngü sürümü (`Loop_Minstrel_Dance_0.wav`, OpenGameArt, **CC0 1.0**) → `ortak/ses/muzik.ogg` (libvorbis q3, 44,1 kHz stereo, -10,1 dB kazanç).
Lisans/ölçüm notu: `oyunlar/ortak/ses/lisanslar/2026-12-20_ortak-muzik-canli-adaylar.md`; `SES_LISANS.md` güncellendi. Adaylar `ortak/ses/aday/` içinde indirildi, ölçümden sonra klasör silindi.

**Aday ölçüm tablosu** (ffmpeg ile çözüp numpy; stereo RMS, 4096 FFT, flux özilinti BPM, Krumhansl ton, dikiş = kırılma sıçraması/tipik örnek farkı):

| Aday (≥40 sn) | Süre sn | Ort. dBFS | Merkez Hz | >5k % | >8k % | BPM | Ton | Dikiş | Karar |
|---|---:|---:|---:|---:|---:|---:|---|---:|---|
| Loop_Minstrel_Dance_0 | 56,3 | -14,6 | 1671 | 10,1 | 4,8 | 129 | G# majör | 1,56 | **Seçildi** |
| Loop_Rejoicing | 41,8 | -14,6 | 1933 | 11,4 | 5,5 | 136 | C majör | 0,00 | BPM >130; baş/son sessiz |
| Loop_The_Bards_Tale | 57,7 | -14,6 | 1112 | 4,4 | 1,8 | 110 | A minör | 1,05 | Çok karanlık/minör |
| Loop_Kings_Feast_0 | 80,7 | -23,2 | 1349 | 7,0 | 3,4 | 108 | A# minör | 4,31 | Dikiş sıçraması, minör |
| Loop_The_Old_Tower_Inn | 50,0 | -19,8 | 1764 | 13,6 | 6,8 | 92 | F majör | 16,77 | Dikişte tık, yavaş |
| crowded_pub_2025 | 42,5 | -15,2 | 3583 | 40,2 | 31,9 | 112 | A majör | 0,26 | Tiz (%31,9) |
| banana_track | 123,8 | -15,1 | 2784 | 21,5 | 12,1 | 129 | F majör | 0,08 | Tiz oranı yüksek |
| keep_dream | 73,4 | -18,3 | 3018 | 20,5 | 12,5 | 103 | A minör | 2,69 | Tiz + minör |
| flowerbed_fields | 105,9 | -21,9 | 4590 | 41,3 | 23,8 | 144 | D minör | 1,17 | Hızlı + çok tiz |
| desert_theme | 39,7 | -26,5 | 3835 | 30,7 | 19,0 | 144 | F majör | 0,99 | <40 sn |
| headinthesand | 38,4 | -27,7 | 1668 | 11,9 | 5,5 | 99 | C majör | 0,39 | <40 sn |

Kenney Music Loops (Polka Train 16 sn, Swinging Pants 24 sn, Cheerful Annoyance 12 sn, Farm Frolics 10,7 sn, Alpha Dance 14,8 sn, Time Driving 8 sn) hepsi 40 sn altı olduğu için elendi (ölçümleri not dosyasında).

**Gerekçe:** 56,3 sn tek parça (≥40 sn, döngü tekrarı gerekmiyor); 129 BPM (100–130, eski 81 BPM'e göre canlı); G# majör (neşeli); tiz yok (merkez 1671 Hz, >8 kHz %4,8; eski parça %13,8); dikiş 1,56 (tık yok); Ortaçağ tavern/minstrel dansı = kahvehane/masa oyunu havası; CC0.

**Yeni seviye/filtre:** `MUZIK_SEVIYE` 0.22 → **0.32**, `MUZIK_LOWPASS` 2500 → **5000 Hz** (`MUZIK_ACILIS = 3` korundu). Kaynak WAV ortalama -14,6 dBFS olduğundan `muzik.ogg` -10,1 dB kazançla eski ortalama seviyeye (-24,7 dBFS) normalize edildi (tepe -11,1 dBFS). Böylece seviye artışı efektleri bastırmıyor: efekt tepeleri -10…-0,8 dBFS, müzik tepe -11,1 dBFS; ses 0.32 kazançla eskiye göre ~+3,2 dB.

**Çıktı:** `muzik.ogg` 56,3 sn, 719.285 bayt, RMS -24,7 dBFS, spektral merkez 1617 Hz, >5 kHz %9,7, >8 kHz %4,5, 129 BPM, G# majör, dikiş 1,10. SHA-256 `c4ce7c26c95fd86ae0c1664b7d15116931d9dd9bd7b0a6729fc79c094e181a34`.

**5 oyun:** `ortak/senkronla.sh` çalıştırıldı; pisti, batak, pis-yedili, duz-okey, okey101 içinde `ses/muzik.ogg` aynı (SHA ilk 12 hane `c4ce7c26c95f`) ve `js/ses.js` 0.32 / 5000 Hz. Mute/platform.isAudioEnabled/sekme-gizlenince durma mantığına dokunulmadı.

**Testler:** `node --test` → 326 pass, 0 fail. Kanıt satırı yok (ekran görüntüsü gerekmiyor).

