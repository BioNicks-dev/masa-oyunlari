durum: bitti
oncelik: normal
uygun: kod
kaynak: Claude denetimi (24 Ara), Playgama testinde bulundu; kullanıcı son görünüm kararını Claude'a bıraktı (24 Ara 00:06 ET)
onaylayan: Claude 24.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/ortak/sira-yazisi/*.png
---
## Hedef
İki küçük kusuru düzelt. Başka hiçbir şeyi değiştirme.

1. **Sıra yazısı boş kalıyor (5 oyun, `js/main.js`):** Ödüllü reklam gelmeyince "Şu an reklam yok…" yazısı çıkıyor, 2,5 sn sonra siliniyor ve oyuncunun sırası sürdüğü hâlde şerit boş kalıyor. Neden: `reklamYokGoster()` şeritteki yazıyı saklamadan `reklamYokBekleyen`'i boşaltıyor. Olması gereken: bu sürede yeni yazı gelmediyse mesajdan önceki yazı geri gelir; geldiyse yenisi gösterilir. Okey ve 101'de `seritAnahtar` da eski değerine döner.
   - Oyunun yazısı mesaj görünürken ikinci kez başarısız olursa saklanan yazı "reklam yok" metni olmaz.
2. **Plaka kartlara biniyor (yalnız Pişti, `style.css`):** Kareye yakın ekranlarda oyuncunun isim plakası elindeki kartların altına 5–10 px biniyor. Ölçülen boyutlar: 600x700, 640x640, 768x1024, 800x800. Plaka ile kartların arasında en az 4 px boşluk olsun, plaka ekrandan taşmasın.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor.
- Yeni test: başarısız reklamdan 2,5 sn sonra şeritte önceki yazı var; arada yeni yazı geldiyse o var (5 oyun).
- Pişti'de 320x568, 390x844, 600x700, 640x640, 768x1024, 800x800, 844x390, 1280x720 boyutlarında, dağıtma animasyonu bittikten sonra, plaka ile kartlar binmiyor ve sayfa taşmıyor (`getBoundingClientRect`).
- Görüntüler `oyunlar/ekran-goruntuleri/ortak/sira-yazisi/`: Pişti 640x640 ve 768x1024 (oyuncu sırası); 5 oyunda mesaj silindikten sonra şerit, 390x844.

## Sonuç
- `oyunlar/*/js/main.js` (5 oyun): `reklamYokGoster` önceki şerit yazısını/anahtarını saklıyor; 2,5 sn sonra yeni yazı yoksa önceki yazı (Okey/101'de önceki `seritAnahtar`), varsa yeni yazı gösteriliyor; mesaj görünürken ikinci başarısızlıkta "reklam yok" metni saklanmıyor.
- `oyunlar/pisti/style.css`: portrait ekranlarda `#elSen` alt boşluğuna `calc(var(--kg) * .2 + 4px)` eklendi; plaka kartlardan ayrıldı.
- Testler: `cd oyunlar && node --test $(find . -name '*.test.js' -not -path '*/node_modules/*')` → 427/427 geçti. Yeni `ortak/test/reklam-yok.test.js` 5 oyun için 15 test içeriyor.
- Pişti `getBoundingClientRect` (plaka–kart dikey boşluk): 320x568 76,7 px; 390x844 77,5 px; 600x700 9,4 px; 640x640 9,2 px; 768x1024 10,3 px; 800x800 9,7 px; 844x390 56,1 px; 1280x720 42,7 px. Taşma ve sayfa kaydırma yok.
- Kanıtlar: `oyunlar/ekran-goruntuleri/ortak/sira-yazisi/` altında Pişti 640x640 + 768x1024 oyuncu sırası ve 5 oyunda 390x844 mesaj silindikten sonra geri gelen şerit görüntüleri.
- Ajan: opencode/deepseek-v4.1-flash-free; commit/push yapılmadı.


## Kontrol (gemini-4-hydrogen): GECTI
- Reklam yok mesajı sonrası 5 oyunda sıra yazısının boş kalmayıp önceki yazının geri gelmesi: tamam — Batak, Düz Okey, 101 Okey, Pis Yedili ve Pişti reklam_yok_sonrasi ekran görüntülerinde sıra yazısı şeritte görünüyor.
- Süre içinde yeni yazı gelmesi, seritAnahtar dönüşü ve mesaj görünürken ikinci kez başarısız olma durumu: gorulmuyor — Yalnızca reklam yok sonrası son durum görüntüleri verilmiş; ara durumlar ve kod içi anahtarlar resimden görülmüyor.
- Pişti 640x640 ve 768x1024 ekranlarda isim plakası ile kartlar arasında en az 4 px boşluk olması ve ekrandan taşmaması: tamam — Her iki boyutta da plaka kartlara binmiyor, arada belirgin boşluk var ve plaka ekran içinde kalıyor.
- Pişti 600x700 ve 800x800 boyutlarında plaka konumu: gorulmuyor — Bu iki boyuta ait ekran görüntüsü verilmemiş.
