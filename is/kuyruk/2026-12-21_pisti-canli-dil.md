durum: bekliyor-antigravity
oncelik: normal
uygun: gorsel
kaynak: kullanıcı (sohbet, 20 Ara 23:45 ET)
onaylayan: Claude 20.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/pisti/canli-dil/*.png
---
## Hedef
Yayındaki Pişti'nin hangi dilde açıldığını kullanıcının bilgisayarında kontrol et. Kullanıcı: "Playgama sayfasında İngilizce seçili ama oyun hâlâ Türkçe." ABD'deki bulut tarayıcıda oyun İngilizce açılıyor; fark kullanıcının tarayıcısında.

## Senaryo
1. https://playgama.ai/play/ag5qbxia427jcq adresini aç, oyun yüklensin, ana menünün ekran görüntüsünü al (Oyna/Play hangisi?).
2. Playgama sayfasında dil seçicinin nerede olduğunu ve ne seçili olduğunu görüntüle.
3. Dili English yap, sayfayı yenile, oyunun ana menüsünü yeniden görüntüle.
4. Tarayıcı dilini (chrome://settings/languages) not et.
5. Gizli pencerede aynı adresi aç, ana menüyü görüntüle.

## Bitti sayılır, eğer
- Görüntüler `oyunlar/ekran-goruntuleri/pisti/canli-dil/` altında ve GitHub'a yazıldı.
- Sonuç'ta: her adımda oyunun dili, Playgama sayfasında seçili dil, tarayıcı dili. Hangi ayarın oyunun dilini belirlediğine dair gözlem (tahmin ise "tahmin" yaz).

## Sonuç
