# Okey kuralları (uygulanan)

Kod: `js/mantik.js` (kurallar), `js/motor/per.js` (per denetimi), `js/bot.js`. Değişken değerler `VARSAYILAN_AYARLAR` içinde.
"**Doğrulanmalı**" = web kaynaklarında (pagat.com, okey.gg) tam eşleşme bulamadım ya da kaynaklar farklı; yerel adetle karşılaştırılmalı.

1. 106 taş: 4 renk (sarı, mavi, siyah, kırmızı) x 1-13 x 2 kopya + 2 sahte okey. 4 oyuncu: sen + 3 bilgisayar, sıra saat yönünün tersine (sen -> sağındaki -> karşı -> soldaki).
2. Gösterge: karıştırılmış destenin içinden bir taş açılır. Sahte okey çıkarsa geri konup yeniden çekilir (pagat teyit). Okey = göstergenin aynı renkte bir fazlası (13 çıkarsa 1).
3. Gerçek okey taşı (2 adet) jokerdir, her taşın yerine geçer. Sahte okey (2 adet) joker DEĞİL; yalnız okey taşının renk ve sayısının yerine geçer.
4. Dağıtım: dağıtıcının sağındaki (sonraki) oyuncu 15 taş alır ve ilk taşı atar; diğerleri 14. Kalan 48 taş deste; gösterge desteden ayrı durur ve çekilmez.
5. Sıra: önceki oyuncunun attığı son taşı al ya da desteden çek, sonra bir taş at. Atık yığınlarında yalnız en üstteki görünür sayılır.
6. Per: (a) seri: aynı renk, ardışık en az 3 sayı; **1 hem 2'nin önüne hem 13'ün arkasına gelebilir (12-13-1 geçerli) ama dönüp 13-1-2 olmaz** (pagat ve okey.gg teyit; **101'de farklı** bkz. 101 KURALLAR). (b) aynı sayı, farklı renkler, 3 ya da 4 taş. Okey herhangi bir yerde joker.
7. Bitiş: elde 15 taşken bir taş atınca kalan 14 taşın hepsi perlerde ise el biter. **Yedi çift** (7 özdeş çift; okey herhangi bir taşla çift olur) ile de bitirilir.
8. Bitiş denetimi otomatiktir: kalan 14 taş uygun dizilmiş olmasa da herhangi bir bölümleme varsa el biter (gerçek masadaki "taşları göstererek bitirme" yerine). "Bitir" düğmesi bitiren taşı gösterir.
9. Puan: herkes 20 (Normal) ya da 10 (Kısa) puanla başlar. Biter: diğer 3 oyuncu **2** puan kaybeder; **okey atarak** bitirirse **4**; **çiftle** bitirirse **x2** (çift + okey atarak = 8). Biri 0 ya da altına inince oyun biter. Pagat: sıradan 2, okey atarak 4, çift 4 (teyit); okey atarak çift için pagat değer vermiyor, x2'ye çıkarıldı. **Doğrulanmalı** (çift+okey = 8).
10. Oyun sonu sıralaması: puan, eşitlikte kazanılan el sayısı. "Kazandın" = 1. sıra. Pagat'ta ilk iki oyuncu kazanır; burada yalnız birinci kazanan sayılır (istatistik için).
11. Deste biterse (son çekişten sonra) el puansız berabere biter ve yeniden dağıtılır. **Doğrulanmalı**: gerçek kuralda sonraki oyuncu son atığı yine alabilir; burada alma hakkı verilmez.
12. Uygulanmayanlar: gösterge taşını elinde tutana "gösterme" bonusu, ortaklı (karşılıklı takım) oyun, renkli bitirme çarpanı, atılan taşın alınmasına ilişkin yöresel kısıtlar.
13. Bot seviyeleri: Kolay (gevşek karar, sık hata), Normal (el değerlendirme), Usta (el değerlendirme + sonraki oyuncunun aldığı taşlardan sakınma). 40 elde Usta, 3 Kolay'a karşı ~%47 el kazanır (adil pay %25); Kolay, 3 Usta'ya karşı ~%8.

## Revizyon (masa, gösterge, puan) – güncel kurallar (yukarıdaki 9., 12. maddeyi geçersiz kılar)

14. **Masa:** oyuncular kenarlarda (alt sen, sağ, üst, sol); sıra saat yönünün tersine 0->1->2->3. Her oyuncu taşını **sağındaki** köşeye atar, yalnız **solundaki** (kendinden önceki) oyuncunun en üst atığını alabilir; alınabilen atık parlar, diğerleri tıklanmaz. Ortadaki deste yüzü kapalıdır, kalan sayı rozetindedir. Rakiplerin kapalı ıstakaları gerçek taş sayısıyla görünür.
15. **Gösterge animasyonu (zar):** 105 taş 21 yığın x 5 + 1 artan taş olarak dizilir. Dağıtıcı iki zar atar: 1. zar yığını (1-6; artan taş o yığının üstüne konur), 2. zar o yığında alttan kaçıncı taşın gösterge olduğunu seçer. Gösterge sahte okeyse yeniden atılır. Toplam ~3-4 sn; "Hızlı dağıtım" ayarıyla ya da dokunarak atlanır. **Varsayım:** zarlar tek zar olarak 1-6 atılır, yığınlar tek halka kabul edilir (gerçek masadaki yığın düzeni yerel adete göre değişir); animasyon yalnız görsel, sonuç deterministik (`okey-motoru/dagit.js`).
16. **Puan (Okey, 20 ile başlar):** herkes **20** ile başlar. Normal bitiş: her rakip **-2**. **Okey atarak** bitiş ("Çifte döndün!"): **-4**. **Yedi çift** ("çifte gitme"): **-4**. İkisi birden: **-8** (**varsayım:** çarpım; kaynaklarda net değil). Puanlar 0'ın altına inmez; biri **0'a ulaşınca oyun biter**, en yüksek puanlı kazanır. Canlı puan her oyuncunun yanında, el sonu özeti madde madde.
17. **Göstergeyi göster (+1):** ilk turunda elinde göstergenin ikiz taşı olan oyuncu "Göstergeyi göster" ile **+1** alır (bonus bankadan gelir, **varsayım:** rakipler kaybetmez; gerçek adette değişebilir). Her oyuncu yalnız bir kez, yalnız ilk turunda; botlar da yapar. İlk atıştan sonra hak biter.
18. **Öğretici:** 5 adım (ıstaka -> okey ve gösterge -> desteden ya da soldaki atıktan çek -> sağa at -> per/çift kur ve bitir), sabit el, tek tur. Atlanabilir; ilk "Oyna"da otomatik açılır, menüden tekrar oynanır. **Varsayım:** öğretici gerçek skor/ipucu hakkını etkilemez.
19. **İpucu** her zaman geçerli hamle önerir (`ipucuHamle`; testle doğrulandı).
