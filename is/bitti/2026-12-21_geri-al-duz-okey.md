durum: bitti
oncelik: normal
uygun: kod
kaynak: kullanıcı kararı (sohbet, 20 Ara 23:54 ET): ödüllü reklam "son hamleyi geri al" olsun
onaylayan: Claude 21.12 (geri-al-odulu-5oyun işinin kalanı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/ortak/geri-al/duz-okey*.png
---
## Hedef
duz-okey: motor (`js/mantik.js`) ve `index.html` hazır, `js/main.js` bağlantısı yok. "Geri al (reklam)" düğmesini `main.js`e bağla.
Kural: düğme yalnız `platform.odulluDestek` doğruysa görünür; basınca `platform.odulluReklam()`; başarılıysa oyuncunun son hamlesi ve sonrasındaki bot hamleleri geri alınır; başarısızsa hiçbir şey değişmez; bir hamle bir kez geri alınır; el bitince geri alma yok.
Örnek uygulama: `oyunlar/pisti/js/main.js` ve `oyunlar/batak/js/main.js` (geriAl). Yalnız `oyunlar/duz-okey/` içinde çalış.

## Bitti sayılır, eğer
- Tüm testler geçiyor.
- Ekran görüntüleri `oyunlar/ekran-goruntuleri/ortak/geri-al/` altında, dosya adı `duz-okey` ile başlar (390x844 ve 1280x720; düğme görünür, geri almadan önce/sonra).

## Sonuç
- `oyunlar/duz-okey/js/main.js`: "Geri al (reklam)" düğmesi (`#bGeriAl`) `geriAlTikla`ya bağlandı. Düğme yalnız `platform.odulluDestek` doğruyken, oyuncunun çekim öncesi sırasında (`sira === 0 && asama === 'cek'`), el/oyun bitmemişken ve modal kapalıyken görünür.
- Akış: oyuncu çekim kaynağını seçtiği anda `geriAlKaydet(oyun)` ile durum (eller, deste/atık, sıra, puan, RNG) kopyalanır; oyuncunun atışı ve ardından gelen bot turları tamamlanınca `geriAlHazir` açılır. Düğmeye basınca `platform.odulluReklam()` çağrılır; yalnız `true` dönerse `geriAl(oyun, true)` ile oyuncunun son hamlesi (çekim + atış) ve sonrasındaki bot hamleleri geri alınır, ıstaka/tahta yeniden çizilir ve oyuncunun çekim sırası yeniden başlar.
- Başarısız reklamda durum değişmez; `geriAl` tek kullanımlıktır (aynı hamle ikinci kez alınamaz); el bitince düğme gizlenir. Ödüllü reklam oyuncunun başlattığı eylem olduğu için çağrı öncesi `platform.oyuncuSirasi(false)` yapılıp başarısızlıkta geri açılır (sıra koruması reklamı engellemesin).
- `oyunlar/duz-okey/js/main.js` el döngüsü `oyun.el` üzerinden okunacak şekilde güncellendi; geri alma sonrası aynı el akışı kesintisiz devam eder. `oyunlar/duz-okey/test/geri-al.test.js` eklendi (bağlantı ve koşullar için statik testler).
- Testler: `node --test` (oyunlar/) → 360/360 geçti.
- Kanıt: `oyunlar/ekran-goruntuleri/ortak/geri-al/duz-okey_geri-al_once_390x844.png`, `duz-okey_geri-al_sonra_390x844.png`, `duz-okey_geri-al_once_1280x720.png`, `duz-okey_geri-al_sonra_1280x720.png` (düğme görünür; geri almadan sonra durum geri döner, taş sayısı 47→48 ve el değişir).


## Kontrol (gemini-4-hydrogen): GECTI
- Geri al (reklam) düğmesinin main.js bağlantısı: tamam — Önceki ekranlarda düğme görünüyor, sonraki ekranlarda geri alma işlemi gerçekleşmiş.
- Düğmenin yalnız platform.odulluDestek doğruysa görünmesi: gorulmuyor — platform.odulluDestek durumu ekran görüntülerinden anlaşılamıyor.
- Basınca platform.odulluReklam() çağrılması: gorulmuyor — Reklam çağrısı ve akışı statik ekran görüntülerinde görünmüyor.
- Başarılıysa oyuncunun son hamlesi ve bot hamlelerinin geri alınması: tamam — Taş sayısı 47'den 48'e, Mehmet Abi puanı 21'den 20'ye, ıstaka ve atık yığını önceki duruma dönmüş.
- Başarısızsa hiçbir şey değişmemesi: gorulmuyor — Başarısız reklam senaryosu ekran görüntülerinde yok.
- Bir hamlenin bir kez geri alınabilmesi: tamam — Geri alma sonrası ekran görüntülerinde Geri al (reklam) düğmesi kaybolmuş.
- El bitince geri alma olmaması: gorulmuyor — El sonu ekranı görüntülerde yer almıyor.
