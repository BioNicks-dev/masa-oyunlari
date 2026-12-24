# Batak kuralları (uygulanan varyant)

Tüm değişebilen kurallar `js/mantik.js` içindeki `VARSAYILAN_AYARLAR` nesnesindedir.
Kaynak: gamerules.com "Batak" sayfası (WebFetch ile okundu) temel alındı; Türkiye'deki yerel farklar için güvenilir bir Türkçe kaynağa
(tr.wikipedia.org sayfaları bu oturumda açılamadı) ulaşılamadı, bu yüzden aşağıda **doğrulanmalı** işaretli maddeler var.

1. 52 kartlık deste, 4 oyuncu (sen + 3 bot, herkes kendi başına, takım yok). Her oyuncuya 13 kart. Oyuncular: 0 sen (alt), 1 sağ, 2 karşı, 3 sol.
   Oyun saat yönünün tersine döner (sen -> sağındaki -> karşı -> soldaki). Dağıtıcı her turda bir sonrakine geçer. İlk dağıtıcı rastgele.
2. Kart sırası: As en büyük (A K Q J 10 ... 2).
3. **İhale (açık artırma)**: dağıtıcının sağındaki (sonraki) oyuncu başlar. Herkes sırayla ya bir öncekinden **yüksek** bir ihale (kaç el alacağını) söyler ya da pas der; pas geçen o ele ihaleye bir daha katılmaz. İhalede renk söylenmez.
   - En düşük ihale **5**, en yüksek **13** (`minIhale`, `maxIhale`).
   - Üç oyuncu pas geçip bir teklif kalırsa ihale o oyuncunun; 13 söylenirse ihale hemen biter.
   - **Herkes pas geçerse** (`hepsiPas: 'zorunlu'`, varsayılan): ilk konuşan **4** ile ihaleyi almak zorundadır (`zorunluIhale: 4`; gamerules.com B1). Ev kuralı varyantı `hepsiPas: 'yeniden'`: eller yeniden dağıtılır (üst üste 2 kez, sonra ilk konuşan zorunlu 4).
   - Türkiye'de bazı yerlerde elinde hiç As/Papaz/kız olmayan oyuncunun "el açma / yeniden dağıtım" hakkı vardır: **uygulanmadı**.
4. **Koz = ihaleyi alan seçer** (`kozMaca: false`, varsayılan). Akış: ihale turu -> ihaleyi alan kozu seçer -> ihaleci ilk kartı açar. Kullanıcı ihaleyi alırsa ortada 4 büyük renk düğmeli "Kozu seç" penceresi açılır; bot alırsa seçtiği duyurulur. Seçilen koz el boyunca masada koz göstergesinde durur.
   - Menü ayarı **"Koz maça"** varyantı: koz her zaman maça, koz seçimi yok (`kozMaca: true`).
5. İhaleyi alan oyuncu (kozu seçtikten sonra) ilk eli açar; her elin kazananı sonrakini açar.
6. **Koz açma yasağı**: koz (seçilen renk) daha önce kimse tarafından oynanmadıysa (kırılmadıysa) koz ile el açılamaz; yalnız elinde koz dışında kart kalmayan açabilir.
7. **Oynama zorunlulukları**:
   - Açılan renge uymak zorunlu.
   - Açılan renkte masadaki en büyükten **büyük** kart atmak zorunlu (büyüğü yoksa o renkten herhangi biri).
   - Renk yoksa **koz atmak zorunlu**; masada koz varsa **daha büyük koz** atmak zorunlu (büyüğü yoksa herhangi bir koz).
   - Renk de koz da yoksa istenen kart atılır.
   - Eli koz ile kesilmişse (masada koz varsa) elinde açılan renk olan oyuncu uymak zorundadır ama büyük atma şartı kalkar. **Doğrulanmalı** (gamerules.com'da böyle; yerel kurallar farklı olabilir).
8. El kazananı: masadaki en büyük koz; koz yoksa açılan renkteki en büyük kart.
9. **Puanlama (B1, `elPuanla`)** — tur sonunda, tek tutarlı kural:
   - İhaleci en az ihale kadar el aldıysa aldığı **tüm eller kadar** puan alır (4 dedi 6 aldı → +6); alamadıysa (batarsa) **-ihale**.
   - Savunmacılar (ihaleci olmayanlar) aldıkları **her el için +1** puan alır.
   - **Seçilen varyant:** savunmada **hiç el alamayan** oyuncu **-ihale** puan kaybeder (`sifirElCezasi: true`, gamerules.com B1: "savunmada hiç el alamayan ihale kadar puan kaybeder"). Kapatılırsa 0 alır. Tur özetinde bu durum "Hiç el alamadı: ihale kadar kayıp" diye ayrıca yazılır. **Kullanıcı doğruladı (20 Ara 2026).**
   - Puanlar eksiye düşebilir. Grup çarpanları (x10 vb.) yok.
   - Tur sonu özeti madde madde: her oyuncu için "Dedi: ... · Aldı: ... el" ve kazandığı/kaybettiği puan + nedeni.
   - Oyun içi sayaç: her oyuncunun yanında canlı **alınan / ihale** (ihaleci: "3 / 5", savunma: "3"). Sayaç, dört kart atılınca kartlar kazananın tarafına kayıp toplandığında kısa bir vurguyla artar. Ortada "Kalan el: N" (13 elden kaç el kaldı) rozeti vardır.
   - Terimler: **tur** = bir dağıtım (13 el), **el** = 4 kartlık tek bir alış (İngilizce: round / trick).
10. Oyun `elSayisi` tur sonra biter (3 / 5 / 10, varsayılan 5); toplamı en yüksek olan kazanır. Eşitlikte son elde daha çok puan alan kazanır. **Doğrulanmalı**: yaygın uygulama sabit el sayısı yerine hedef puandır (ör. 41); burada sabit el sayısı seçildi.
11. Botlar (3 seviye, `js/bot.js`): hepsi yalnız görünür bilgiyle oynar. Kolay: kaba tahmin + %40 rastgele yasal kart. Normal: iyi ihale tahmini, en ucuz kazandıran kartı atar. Usta: oynanan kartları sayar, rakiplerin boş renklerini izler, "kesin kazandıran" kartı bilir.
    Üç bot da ayardaki seviyede oynar; adları ve yüzleri seviyeye göre gelir (Kolay: Hatice Hala, Ayşe Teyze, Cemil Amca; Normal: Kemal Abi, Mehmet Abi, Selma Abla; Usta: Usta Hasan, Kahveci Rıza, Usta Nuri) ve üst çubukta tek "Seviye" yazar.
12. **Masa ve arayüz**: 4 kişilik masada sen altta, rakipler sol / üst / sağ kenarlarda; her rakibin kapalı kart yelpazesi gerçek kart sayısı kadardır ve oynadıkça azalır. Atılan 4 kart her oyuncunun kendi tarafında durur. Deste rozeti yoktur (tüm kartlar dağıtılır); yerine ortak rozet stilinde "Kalan el: N". Masa lacivert çuha, koyu ahşap çerçeve.
13. **Öğretici (5 adım)**: elindeki kartlar -> ihale söyle -> kozu seç -> ilk kartı aç (renge uy, uyamazsan koz at) -> eli al. İlk oyunda sabit dağıtımla otomatik açılır (ben ihaleye ilk başlarım, botlar pas der); "Nasıl oynanır" penceresindeki "Öğreticiyi oyna" ile yeniden başlar. Her adımda "Geç" vardır.
14. **Hepsini aç (kesin eller, R10)**: Sırası gelen oyuncunun elindeki her kart kalan tüm elleri kesin kazanıyorsa el alanının üstünde "Hepsini aç (N)" düğmesi çıkar. Basınca kalan N el oyuncuya yazılır ve el sonu özetine geçilir; botlar da aynı koşulda bu yolu kullanır. Kesinlik **muhafazakâr** hesaplanır (`js/mantik.js` `kesinHepsi`): yalnız el başında (masa boş), eller eşitken, elindeki tüm kartlar kozsa ve bu kartların her biri için dışarıda (oynanmamış) daha büyük koz yoksa kesindir; emin olunamayan durumda false. Örnek: koz kupa iken elde A-K-Q-J kupa; ya da Vale oynandıktan sonra elde A-K-Q-10 kupa.
