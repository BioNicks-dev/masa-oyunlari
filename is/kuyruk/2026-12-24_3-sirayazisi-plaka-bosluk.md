durum: yapiliyor:oc-51526211715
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
