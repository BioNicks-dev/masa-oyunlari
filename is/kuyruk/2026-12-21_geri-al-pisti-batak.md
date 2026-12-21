durum: yapiliyor:oc-50889970267
oncelik: normal
uygun: kod
kaynak: kullanıcı kararı (sohbet, 20 Ara 23:54 ET): ödüllü reklam "son hamleyi geri al" olsun
onaylayan: Claude 21.12 (geri-al-odulu-5oyun işinin kalanı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/ortak/geri-al/pisti-batak*.png
---
## Hedef
Pişti ve Batak: geri al kodu bağlı; çalıştığını tarayıcıda doğrula, hata varsa düzelt ve ekran görüntülerini üret.
Kural: düğme yalnız `platform.odulluDestek` doğruysa görünür; basınca `platform.odulluReklam()`; başarılıysa oyuncunun son hamlesi ve sonrasındaki bot hamleleri geri alınır; başarısızsa hiçbir şey değişmez; bir hamle bir kez geri alınır; el bitince geri alma yok.
Örnek uygulama: `oyunlar/pisti/js/main.js` ve `oyunlar/batak/js/main.js` (geriAl). Yalnız `oyunlar/pisti/` ve `oyunlar/batak/` içinde çalış.

## Bitti sayılır, eğer
- Tüm testler geçiyor.
- Ekran görüntüleri `oyunlar/ekran-goruntuleri/ortak/geri-al/` altında, dosya adı `pisti-batak` ile başlar (390x844 ve 1280x720; düğme görünür, geri almadan önce/sonra).

## Sonuç
