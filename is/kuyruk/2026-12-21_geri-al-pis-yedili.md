durum: yapiliyor:oc-50889970267
oncelik: normal
uygun: kod
kaynak: kullanıcı kararı (sohbet, 20 Ara 23:54 ET): ödüllü reklam "son hamleyi geri al" olsun
onaylayan: Claude 21.12 (geri-al-odulu-5oyun işinin kalanı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/ortak/geri-al/pis-yedili*.png
---
## Hedef
pis-yedili: motor (`js/mantik.js`) ve `index.html` hazır, `js/main.js` bağlantısı yok. "Geri al (reklam)" düğmesini `main.js`e bağla.
Kural: düğme yalnız `platform.odulluDestek` doğruysa görünür; basınca `platform.odulluReklam()`; başarılıysa oyuncunun son hamlesi ve sonrasındaki bot hamleleri geri alınır; başarısızsa hiçbir şey değişmez; bir hamle bir kez geri alınır; el bitince geri alma yok.
Örnek uygulama: `oyunlar/pisti/js/main.js` ve `oyunlar/batak/js/main.js` (geriAl). Yalnız `oyunlar/pis-yedili/` içinde çalış.

## Bitti sayılır, eğer
- Tüm testler geçiyor.
- Ekran görüntüleri `oyunlar/ekran-goruntuleri/ortak/geri-al/` altında, dosya adı `pis-yedili` ile başlar (390x844 ve 1280x720; düğme görünür, geri almadan önce/sonra).

## Sonuç
