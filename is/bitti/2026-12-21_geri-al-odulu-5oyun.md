durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı kararı (sohbet, 20 Ara 23:54 ET): ödüllü reklam "son hamleyi geri al" olsun, ipucu ödülü çok lazım değil
onaylayan: Claude 21.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/ortak/geri-al/*.png
---
## Hedef
5 oyunda (pisti, batak, pis-yedili, duz-okey, okey101) ödüllü reklamın ödülü "3 ipucu" yerine **"Son hamleni geri al"** olsun.
- Oyuncu kart/taş oynadıktan sonra, bot oynamadan önceki kısa arada (ya da botlar oynadıktan sonra oyuncunun sırası gelince) masada küçük "↶ Geri al (reklam)" düğmesi görünür; yalnız `platform.odulluDestek` doğruysa.
- Basınca `platform.odulluReklam()`; başarılıysa oyuncunun son hamlesi ve ondan sonra yapılan bot hamleleri geri alınır, oyun durumu (eller, yer/deste, puan, el sayacı) o hamleden önceki hâline döner. Reklam kapanır ya da yüklenmezse hiçbir şey değişmez.
- Bir hamle yalnız bir kez geri alınır; el bittikten sonra geri alma yok.
- Pişti'deki el sonu kutusundaki "Reklam izle: 3 ipucu al" teklifi kalkar. İpucu düğmesi kendisi kalabilir (mevcut ipucu sayacı ile); yeni ipucu kazanma yolu reklam olmaz.
- Bu iş, aynı zamanda kuyrukta olan "giriş reklamı" ve "playgama-hazirlik" işleriyle çakışırsa önce onların bittiği `deneme` dalından başla.

## Bitti sayılır, eğer
- Tüm testler geçiyor; her oyunda motor düzeyinde test: hamle → geri al → durum hamle öncesiyle aynı (derin eşitlik); reklam başarısız → durum değişmez; aynı hamle ikinci kez geri alınamaz.
- Ekran görüntüleri `oyunlar/ekran-goruntuleri/ortak/geri-al/`: her oyunda düğme görünür (390x844 ve 1280x720), geri almadan önce/sonra.
- Sonuç'ta değişen dosyalar ve her oyunda geri almanın neyi kapsadığı.

## Sonuç
- Claude 21 Ara: 25 dk süre doldu; yarım. Motor 5 oyunda, ekran bağlantısı yalnız Pişti ve Batak’ta. Kalanı: 2026-12-21_geri-al-{duz-okey,okey101,pis-yedili,pisti-batak}.md
