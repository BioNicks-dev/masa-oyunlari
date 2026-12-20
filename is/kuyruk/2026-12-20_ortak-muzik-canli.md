durum: yapiliyor:oc-50591182895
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
