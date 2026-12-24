durum: yapiliyor:oc-51519341772
deneme: 1
oncelik: normal
uygun: kod
kaynak: kullanıcı planı (23 Ara 23:50 ET): "17 kez başarısız olan ödüllü reklam hatasının sebebi bulunup düzeltilecek"
onaylayan: Claude 24.12 (kullanıcı isteğiyle)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/ortak/reklam-yok/*.png
---
## Teşhis (Claude, 24 Ara)
- Telemetri: 21 Ara 00:02 UTC, tek oyuncu ve tek oturum, 17 `advertisement_rewarded_failed`, aynı kayıtta 1 `advertisement_interstitial_failed`. Neden alanı ve JS hatası yok.
- Bridge her `showRewarded` çağrısında en çok bir `failed` yazar, kendiliğinden yeniden denemez. O günkü Pişti kodunda da döngü yok, tek çağıran el sonu penceresindeki reklam düğmesiydi. Yani 17 kayıt 17 ayrı istek demek.
- O kodda reklam gelmeyince düğme mesajsız, hemen yeniden açılıyordu. Büyük ihtimalle oyuncu üst üste bastı (tahmin). Şimdiki `geriAlTikla` da aynı davranıyor.
- Reklamın neden gelmediği bilinmiyor (reklam yok ya da reklam engelleyici olabilir). Bu iş oyunun tepkisini düzeltir, reklam gelmesini sağlamaz.

## Hedef
5 oyunda ödüllü reklam başarısız olunca oyuncu bunu görsün ve üst üste istek gitmesin.

## Yapılacaklar
1. `platform.odulluReklam()` false dönünce kısa mesaj: TR "Şu an reklam yok. Biraz sonra yeniden dene.", EN "No ad available right now. Try again later." Metin her oyunun `js/dil.js` dosyasında; oyunda zaten kullanılan mesaj şeridi kullanılır.
2. Oyuncu reklamı erken kapattıysa (reklam açılmış, ödül gelmemiş) "reklam yok" denmez, mesaj çıkmaz ve bekleme başlamaz. Bu ayrım `oyunlar/ortak/platform.js` içinde yapılır; `odulluReklam()` dönüş değeri (true/false) aynı kalır.
3. Başarısızlıktan sonra düğme 60 saniye kapalı durur, sonra kendiliğinden açılır. Bu sürede `showRewarded` çağrılmaz.
4. Ortak dosya yalnız `oyunlar/ortak/` içinde değişir, sonra `sh oyunlar/ortak/senkronla.sh`.

## Dokunma
Ödül yalnız `rewarded` durumunda verilir. Geri alma kuralı, reklam yerleri ve geçiş reklamları değişmez.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor.
- Yeni test: reklamı hep reddeden sahte Bridge ile arka arkaya 17 basışta `showRewarded` 1 kez çağrılıyor; 60 saniye sonra yeniden çağrılabiliyor; erken kapatmada bekleme başlamıyor; ödül verilmiyor.
- Görüntüler `oyunlar/ekran-goruntuleri/ortak/reklam-yok/`: her oyunda mesajın göründüğü an, 390x844.

## Sonuç
