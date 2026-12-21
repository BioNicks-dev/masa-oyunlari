durum: bitti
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
- Tarayıcıda iki oyunda da geri al düğmesi görünüyordu ama tıklanınca hiçbir şey yapmıyordu. Neden: düğme tam oyuncunun sırasında göründüğü için `platform.oyuncuSirasi(true)` açıktı ve `platform.odulluReklam()` sıra korumasına takılıp `false` dönüyordu.
- `oyunlar/pisti/js/main.js` ve `oyunlar/batak/js/main.js` (`geriAlTikla`): reklamdan önce `platform.oyuncuSirasi(false)`, reklamdan sonra aynı oyun oturumundaysa `platform.oyuncuSirasi(true)` yapıldı. `id === oyunId` koruması eklendi (reklam sırasında oyun değişirse eski duruma dönülmez). Başarısız reklamda hiçbir şey değişmiyor, düğme yerinde kalıyor; başarılıysa `geriAl(oyun, true)` ile oyuncunun son hamlesi ve sonraki bot hamleleri geri alınıyor. Tek kullanım ve el bitince geri alma yasağı motordaki `geriAlinabilir` koşullarıyla korunuyor.
- `oyunlar/pisti/style.css` ve `oyunlar/batak/style.css`: düğme portrede üst bilgi/karşı oyuncu kutusunun altındaki boş alana alındı (Pişti `top: calc(var(--cf) + 78px)`, Batak `top: calc(var(--cerceve) + 128px)`); yataydaki konum korundu. 390x844'te metinlerle çakışma giderildi.
- Testler: `oyunlar/pisti/test/geri-al.test.js` ve `oyunlar/batak/test/geri-al.test.js` eklendi (düğme bağlantısı, görünme koşulları, tek kullanım, reklam sırası koruması). `oyunlar/batak/test/uyum.test.js` id korumasına uyarlandı. `node --test test/*.test.js` → Pişti 44/44, Batak 76/76 geçti.
- Tarayıcı doğrulaması (Playwright, sahte Bridge): 390x844 ve 1280x720'de düğme hamle sonrası görünür, geri alma sonrası gizli; durum geri dönüyor (Pişti el 3→4, yer 1→4, deste 3; Batak el 12→13, masa 2→0). `odulDestek: false` iken düğme hiç görünmüyor; başarısız reklamda durum değişmiyor ve düğme kalıyor. Konsol/sayfa hatası yok.
- Kanıt: `oyunlar/ekran-goruntuleri/ortak/geri-al/pisti-batak_pisti_once_390x844.png`, `pisti-batak_pisti_sonra_390x844.png`, `pisti-batak_pisti_once_1280x720.png`, `pisti-batak_pisti_sonra_1280x720.png`, `pisti-batak_batak_once_390x844.png`, `pisti-batak_batak_sonra_390x844.png`, `pisti-batak_batak_once_1280x720.png`, `pisti-batak_batak_sonra_1280x720.png`.


## Kontrol (gemini-3.8-flash): GECTI
- Batak oyununda 'Geri al (reklam)' düğmesinin varlığı ve arayüz yerleşimi: tamam — Önceki ekran görüntülerinde hem yatay hem dikey ekranda 'Geri al (reklam)' butonu görünmektedir.
- Batak oyununda geri alma işleminin oyuncu ve bot hamlelerini geri alması: tamam — Geri alma sonrasında Kalan el 12'den 13'e dönmüş, yerdeki kartlar temizlenmiş ve oyuncunun kartları ele geri dönmüştür.
- Pişti oyununda 'Geri al (reklam)' düğmesinin varlığı ve arayüz yerleşimi: tamam — Önceki ekran görüntülerinde yatay ve dikey modda 'Geri al (reklam)' butonu yer almaktadır.
- Pişti oyununda geri alma işleminin hamleyi geri döndürmesi: tamam — Geri alma sonrasında oyuncunun oynadığı kart (Karo 3) ele geri dönmüş, eldeki kart sayısı 3'ten 4'e çıkmış ve yerdeki durum önceki haline gelmiştir.
- Bir hamlenin yalnız bir kez geri alınabilmesi (butonun işlem sonrası gizlenmesi/devre dışı kalması): tamam — Hem Batak hem Pişti oyunlarında geri alma yapıldıktan sonraki ekranlarda 'Geri al (reklam)' butonu kaldırılmıştır.
- platform.odulluDestek ve platform.odulluReklam() mantığının doğrulanması: gorulmuyor — Platform reklam API çağrıları ve koşul kontrolleri statik ekran görüntülerinden doğrudan teyit edilemez.
