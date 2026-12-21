durum: bitti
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
- `oyunlar/pis-yedili/js/main.js`: "Geri al (reklam)" düğmesi (`#bGeriAl`) `geriAlTikla`ya bağlandı. Düğme yalnız `platform.odulluDestek` doğruyken, oyuncunun sırasında (`sira === 0`), el/oyun bitmemişken, öğretici ve modal kapalıyken ve insan turu tamamlanmışken görünür.
- Akış: insan turunun ilk eyleminden önce (`geriAlNoktasi`) motor durumu (eller, deste, atılan, sıra, renk, yön, ceza, RNG) kopyalanır. Düğmeye basınca `platform.odulluReklam()` çağrılır; yalnız `true` dönerse `geriAl(oyun, true)` ile oyuncunun son hamlesi ve ardından gelen bot hamleleri geri alınır, bekleyen seçim `{tur:'iptal'}` ile iptal edilip masa yeniden çizilir. Başarısız reklamda hiçbir şey değişmez, oyuncunun sırası geri açılır.
- `geriAl` tek kullanımlıktır (motor `kullanildi` + `geriAlHazir`); aynı hamle ikinci kez geri alınamaz. El başında, el sonunda, modal açılışında ve `anaGit`ta geri al durumu temizlenir; el bitince düğme gizlenir.
- `oyunlar/pis-yedili/style.css`: düğme portrede sağ üst boş alana (`position:absolute; right:14px; top:60px; width:var(--yan)`) yerleştirildi; yatayda Kartlar düğmesinin soluna (`right:calc(50% + 73px); top:14px`) alındı. Hiçbir öğeyle çakışmıyor; grid alanları değiştirilmedi.
- `oyunlar/pis-yedili/test/geri-al.test.js` eklendi (bağlantı ve koşullar için statik testler).
- Testler: `node --test test/*.test.js` (pis-yedili) → 76/76 geçti. `oyunlar/` tümü: 369/371; kalan 2 hata bu işten bağımsız ortam sorunu (`ortak/test/bridge_sahte.js` Node'da `window` yok; `pis-yedili/test/ekran_r3.mjs` Playwright tarayıcı yolu yok).
- Kanıt: `oyunlar/ekran-goruntuleri/ortak/geri-al/pis-yedili_geri-al_once_390x844.png`, `pis-yedili_geri-al_sonra_390x844.png`, `pis-yedili_geri-al_once_1280x720.png`, `pis-yedili_geri-al_sonra_1280x720.png` (düğme görünür; geri alma sonrası el 7 kart, deste 23 ve oyuncunun sırası geri döner, düğme gizlenir; konsol hatası yok).
