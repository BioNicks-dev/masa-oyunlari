# Görsel Referans Araştırması (R20)

Tarih: 14 Aralık 2026 · Ajan: `opencode/deepseek-v4.1-flash-free` · Çıktı: `oyunlar/referans/gorsel_referans.md`

Amaç: CrazyGames, Poki, Playgama ve App Store/Google Play'de en çok oynanan kart/taş oyunlarından 12 tanesini görsel açıdan inceleyip Masa Games için uygulanabilir 10 kural çıkarmak.

## Yöntem ve sınırlar

- Oyun sayfaları, mağaza listelemeleri ve mağaza ekran görüntüleri 14 Aralık 2026'da açıldı. Ekran görüntüleri App Store'un herkese açık `screenshotUrls` alanından ve oyun sayfalarının `og:image` kapaklarından alındı.
- Hex değerleri resmî marka renkleri değildir: ekran görüntülerinden baskın renk örneklemesi (median-cut, 12 renk) ve bölge ortalaması ile çıkarılmış **tahminlerdir**. Işık/gradyan nedeniyle ±%10 sapabilir.
- "Oynanma" sayıları yalnız görünen yerlerde yazıldı. CrazyGames/Poki oy sayısını herkese açık göstermiyor; oralarda oy sayısı yerine oy/puan sayısı kullanıldı. App Store puan sayıları ülkeye göre değişir; karşılaştırma için ülke belirtildi.
- Bazı oyunların yalnız kapak/menü görseli bulundu; oynanış ekranı doğrulanamadı. Bu alanlar açıkça "doğrulanamadı" işaretlendi.
- Eski `referans/arastirma.md` yalnız kural ve metin kaynağı olarak kullanıldı; bu dosya onun görsel eki gibidir.

## 1. Özet tablo (12 oyun)

| # | Oyun | Kategori | Platform / bağlantı | Popülerlik (görünen) | Çuha / arka plan (hex tahmini) | Kart/taş arkası |
|---|---|---|---|---|---|---|
| 1 | Solitaire – Classic Card Games (Easybrain) | Solitaire | [App Store](https://apps.apple.com/us/app/solitaire-classic-card-games/id1190849728) | 260.351 ABD oyu, 4,61 | Yeşil çuha `#018501`, koyu ahşap `#355d45` | Mavi elmas kafes `#2b5fa8` |
| 2 | Spades (MarketJS) | Spades / trick-taking | [CrazyGames](https://www.crazygames.com/game/spades) · [Poki](https://poki.com/en/g/spades) | CG 9.858 oy 8,5; ~1,95 Mn oynanma; Poki 18.662 oy 4,0 | Yeşil çuha `#226a1f` | Kapakta görünmüyor; yeşil masa + beyaz maça ikonları |
| 3 | Spades Plus (Zynga) | Spades | [App Store](https://apps.apple.com/us/app/spades-plus-card-game/id834185106) | 188.653 ABD oyu, 4,73 | Yeşil çuha `#147c12`, lacivert desenli zemin `#1b263d`, kahverengi deri ray | Sırt görünmüyor; alt el yüzü açık, rakipler yelpaze |
| 4 | Hearts: Classic (CrazyGames) | Hearts | [CrazyGames](https://www.crazygames.com/game/hearts-classic) | 9.733 oy, 7,9 | Yeşil çuha `#24731f` | Kapakta kırmızı aslar; rakip sırtı için Hearts: Card Game'e bak |
| 5 | Hearts: Card Game (MobilityWare) | Hearts | [App Store](https://apps.apple.com/us/app/hearts-card-game/id1466297045) | 105.141 ABD oyu, 4,68 | Yeşil çuha `#1c6620`, koyu ahşap `#583a0f`, lacivert panel `#04132d` | Kırmızı geometrik sırt (rakip ellerinde şerit) |
| 6 | Gin Rummy (Ironjaw / Playgama) | Gin Rummy | [Playgama](https://playgama.com/game/gin-rummy) | 3.072 oy, 4,4; ~3 B oynanma | Mor degrade zemin `#3e186a`, altın/kahve kapak `#7f291e` | Kapakta krem kartlar; oynanış sırtı doğrulanamadı |
| 7 | Gin Rummy Plus (Zynga) | Gin Rummy | [App Store](https://apps.apple.com/us/app/gin-rummy-plus-fun-card-game/id1068095192) · [Google Play](https://play.google.com/store/apps/details?id=net.peakgames.ginrummyplus) | 80.819 ABD oyu, 4,63; Android 10 Mn+ indirme | Magenta/mor masa `#8e1a5a`, mor desenli zemin `#2a1030` | Mavi desenli sırt; elde açık kartlar |
| 8 | 101 YüzBir Okey Plus (Zynga) | Okey / 101 | [App Store](https://apps.apple.com/tr/app/101-y%C3%BCzbir-okey-plus/id649260774) | 1.942.413 TR oyu, 4,84 | Bordo/mor masa `#8b3a4a`, mor desenli zemin `#6a1090` | Taş sırtı görselde net değil; ıstakada fildişi taşlar |
| 9 | Okey Plus (Zynga) | Okey | [App Store](https://apps.apple.com/tr/app/okey-plus/id480951901) | 348.471 TR oyu, 4,78 | Yeşil çuha `#19723a`, bordo menü `#642121`, turuncu ahşap raf `#7a3620` | Taş sırtı görünmüyor; raf üstü açık taşlar |
| 10 | Batak Online (Yusuf Aydemir) | Batak / Spades | [App Store](https://apps.apple.com/tr/app/batak-online/id1087556271) · [Google Play (Gamyun)](https://play.google.com/store/apps/details?id=net.gamyun.android.batak) | 9.556 TR oyu, 4,36; Gamyun 100 B+ indirme | Yeşil çuha `#009547`, koyu kahve ahşap `#6a2219` | Altın işlemeli koyu sırt |
| 11 | Pişti – Online (GTech) | Pişti / fishing | [App Store](https://apps.apple.com/tr/app/pi%C5%9Fti-online/id1107264694) · [Google Play](https://play.google.com/store/apps/details?id=air.com.mmkgames.pisti) | 46.458 TR oyu, 4,85; Google Play 500 B+ indirme | Koyu yeşil çuha `#133e33`, kırmızı dış zemin `#5c201c` | Kırmızı baklava desenli sırt |
| 12 | Four Colors (CodeThisLab) | Crazy Eights / Uno | [CrazyGames](https://www.crazygames.com/game/uno-online) | 581.206 oy, 8,2 | Mavi zemin `#0061b7`, sarı logo `#feea3d` | Kapakta mavi UNO tipi sırt; oynanış sırtı doğrulanamadı |

## 2. Oyun bazlı bulgular

### 2.1 Solitaire – Classic Card Games (Easybrain)

- Bağlantı: https://apps.apple.com/us/app/solitaire-classic-card-games/id1190849728
- Popülerlik: 260.351 ABD oyu, 4,61; TR 32.670 oy, 4,44. (App Store, 14 Ara 2026)
- Masa düzeni: Tek kişilik Klondike. Üstte 7 sütunlu tableau, sağ üstte 4 temel (A→K), sağda kapalı deste ve açık atık; alt tarafta oyuncu eli yok. Üst HUD'da Stage / Time / Moves / This Week; alt köşede yuvarlak Undo ve Hint düğmeleri.
- Renk paleti: Düz yeşil çuha `#018501`; kart yüzü `#f4f3f1`; koyu yeşil/ahşap kenar `#355d45`; mavi kart arkası `#2b5fa8`. Kontrast için kartların beyazı çuhadan net ayrılıyor.
- Yazı tipi: Başlıklarda altın renkli, kalın slab/serif görünümlü display (tam aile doğrulanmadı); HUD ve düğmelerde sade sans. "Win Daily Challenges" ve "Complete Seasonal Events" başlıkları büyük ve gölgeli.
- Kart arkası: Mavi zemin üzerine elmas kafes; beyaz çerçeve; yazı/logo yok. Küçük boyutta bile desen okunuyor.
- Menü/başlık: Meydan okuma/turnuva ekranı: üstte büyük başlık, ortada kupa/madalya ve konfeti, altta "Total Score / Best Score" sekmeleri ve sıralama listesi, en altta tam genişlik yeşil "Play" düğmesi. Yani menü = etkinlik vitrini + tek CTA.
- Öğretici: Geleneksel Solitaire'de adım adım öğretici yok; Hint ve Undo ile öğretiyor. Bu, "kolay öğrenilen oyunda öğreticiyi zorunlu tutma" kararına örnek.
- Kutlama/animasyon: Turnuva ekranında madalya + konfeti + parlama var; oynanış içi kutlama ekran görüntüsünde doğrulanamadı. Kart hareketleri sade ve hızlı.
- Puan tablosu: Turnuvada "Total Score / Best Score" sekmeleri, sıra numarası + oyuncu adı + puan; ilk 3 madalya ikonlu. Oyun içi skor üst HUD'da.
- Ekran görüntüsü: https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/73/d0/29/73d02956-063f-92f5-9911-4499961492fb/f9f2d59a-fcc1-4960-bbcb-6cde15e993fe_iPhone14ProMax_English__U0028U.S._U0029_03.png/1000x0w.png

### 2.2 Spades (MarketJS; CrazyGames + Poki)

- Bağlantı: https://www.crazygames.com/game/spades · https://poki.com/en/g/spades · satıcı özellikleri: https://www.marketjs.com/item/spades/
- Popülerlik: CrazyGames 9.858 oy / 8,5; AppBrain'e göre CrazyGames'te 1.948.273 oynanma, tüm portallarda ~3 Mn. Poki 18.662 oy / 4,0. (14 Ara 2026)
- Masa düzeni: 4 oyuncu, eşler karşılıklı; saat yönünde oynanır. Kullanıcı altta, 3 rakip kenarlarda. Poki açıklaması "partner opposite" ve "clockwise" diyor. Oynanış ekran görüntüsü alınamadı; kapak yeşil çuha üzerinde üç maça ası yelpazesi.
- Renk paleti: Kapakta yeşil çuha `#226a1f`, beyaz kartlar, siyah maça; başlıkta turuncu-altın degrade. Oyun içi palet doğrulanamadı.
- Yazı tipi: Kapak logosu kalın, yuvarlak hatlı, turuncu-altın degrade display; altında sade sans açıklama. Oyun içi tipografi doğrulanamadı.
- Kart arkası: Kapakta görünmüyor. Oyun sayfası kart tasarımının değiştirilebildiğini söylüyor (Classic Solitaire için); Spades için doğrulanamadı.
- Menü/başlık: CrazyGames/Poki sayfası oyunu iframe içinde açıyor; ayrı menü görseli yok. Kapak tek nesne (as yelpazesi) + büyük oyun adı kuralına uyuyor.
- Öğretici: MarketJS özellik listesinde "Tutorial to explain the rules of the game" var. Biçim (kaç adım, spotlight) doğrulanamadı.
- Kutlama/animasyon: Doğrulanamadı. Satıcı sayfası "bonus round for score ties" ve "blind nil" gibi oyun özellikleri sayıyor; görsel kutlama tarifi yok.
- Puan tablosu: Eşli puanlama; 4 oyuncu için "biz/onlar" toplamı. Görsel biçim doğrulanamadı.
- Kapak görseli: https://imgs.crazygames.com/games/spades/cover-1636534372712.png?metadata=none&quality=100&width=1200&height=630&fit=crop

### 2.3 Spades Plus (Zynga)

- Bağlantı: https://apps.apple.com/us/app/spades-plus-card-game/id834185106
- Popülerlik: 188.653 ABD oyu, 4,73. (App Store, 14 Ara 2026)
- Masa düzeni: 4 koltuk kenarlarda; kullanıcı alt, rakipler sol/üst/sağ. Ortada oynanan kartlar, altta geniş yelpaze. Üst ortada 4 sayılı puan şeridi (31 / 71 / 73 / 53) ve torba sayıları; sağ üstte sohbet ve menü. Her koltuğun yanında avatar, isim, teklif ("0/11", "1/3") ve hediye ikonu var. Oyun sonu hedefi "Final Pts: -250/150" şeridinde.
- Renk paleti: Yeşil çuha `#147c12`; lacivert desenli zemin `#1b263d`; masa çevresinde kahverengi deri/ahşap ray. Altın ve turuncu vurgular; mavi CTA.
- Yazı tipi: Başlıklarda çok kalın, italik, dar (condensed) altın degrade all-caps; oyun içi isim/puanlarda beyaz sans. "ENTER" düğmeleri büyük ve harf aralıklı.
- Kart arkası: Oynanış ekranında rakip elleri yelpaze/kenar olarak görünüyor; sırt deseni net değil. Kullanıcı eli yüzü açık, köşe indeksleri büyük.
- Menü/başlık: Lacivert desenli zemin üzerinde 2 büyük mod kartı ("SPECIAL ROOMS", "HIGH ROLLERS"); her kartta fotoğraf, "ENTER" düğmesi ve "23.737 Players" canlı oyuncu sayısı. Üstte coin/gem HUD'u ve "SALE" etiketleri. Altında küçük "SPADES PLUS" logosu.
- Öğretici: Mağaza ekran görüntülerinde öğretici görünmüyor; menüde yardım/sohbet ikonları var. Biçim doğrulanamadı.
- Kutlama/animasyon: Doğrulanamadı; ekran görüntüleri menü ve masa odaklı.
- Puan tablosu: Üstte yatay 4 sütunlu canlı puan şeridi; takım torbası sayıları ikonlu. El sonu ayrı tablo görülmedi.
- Ekran görüntüsü: https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/fb/b7/a5/fbb7a589-762f-0f4e-a446-85c3eca90ec9/5.5_02.jpg/1000x0w.jpg

### 2.4 Hearts: Classic (CrazyGames)

- Bağlantı: https://www.crazygames.com/game/hearts-classic
- Popülerlik: 9.733 oy, 7,9. (CrazyGames, 14 Ara 2026)
- Masa düzeni: 4 oyuncu; kullanıcı altta, 3 rakip kenarlarda. Sayfa "three other players", "clean interface" ve oyun içi kural kitabı olduğunu söylüyor. Oynanış ekran görüntüsü alınamadı; aynı türde Hearts: Card Game (MobilityWare) görseli kullanıldı.
- Renk paleti: Kapakta yeşil çuha `#24731f`, kırmızı kalpler, turuncu-altın "Hearts" yazısı; koyu gölge. Oyun içi palet doğrulanamadı.
- Yazı tipi: Kapakta kalın, yuvarlak, 3B altın/turuncu degrade display; altında sade metin. Oyun içi tipografi doğrulanamadı.
- Kart arkası: Kapakta kırmızı aslar yüzü açık; sırt yok. Hearts: Card Game'de kırmızı geometrik sırt görülüyor.
- Menü/başlık: Kapak tek kompozisyon: üç as yelpazesi + büyük "Hearts" yazısı + yanlarda kalp ikonları. Web oyunu iframe içinde açılıyor; ayrı menü görseli yok.
- Öğretici: Oyun içi "rulebook" var (CrazyGames açıklaması). Adım sayısı/spotlight doğrulanamadı.
- Kutlama/animasyon: Doğrulanamadı.
- Puan tablosu: Hearts puanı (100'e ulaşan kaybeder). Görsel tablo doğrulanamadı; Hearts: Card Game'de "Player / This Round / Total" tablosu var.
- Kapak görseli: https://imgs.crazygames.com/games/hearts-classic/cover-1626935362814.png?metadata=none&quality=100&width=1200&height=630&fit=crop

### 2.5 Hearts: Card Game (MobilityWare)

- Bağlantı: https://apps.apple.com/us/app/hearts-card-game/id1466297045
- Popülerlik: 105.141 ABD oyu, 4,68. (App Store, 14 Ara 2026)
- Masa düzeni: 4 koltuk kenarlarda. Kullanıcı eli altta yelpaze; sol ve sağ rakiplerin elleri masa kenarında ince kırmızı kart sırtı şeritleri olarak görünüyor; üst rakip avatar paneli. Ortada oynanan kartlar, kazanılan ceza kartları (Q♠ + 13 jeton) ve emoji balonları. Alt barda Games / Info / Play / Hint / Undo; üst köşelerde ayarlar ve istatistik.
- Renk paleti: Yeşil çuha `#1c6620`; koyu ahşap `#583a0f`; üst lacivert panel `#04132d`; kırmızı kart sırtı. Beyaz kartlar yeşil üzerinde yüksek kontrast.
- Yazı tipi: Tanıtım yazıları beyaz, kalın, mavi dış parlamalı sans; oyun içi isim/puanlar beyaz sans. Kart köşe indeksleri klasik serif.
- Kart arkası: Kırmızı zemin üzerine ince geometrik/çiçek desen; beyaz çerçeve. Rakip elinde şerit hâlinde tekrarlanınca desen okunuyor.
- Menü/başlık: Mağaza görselleri özellik vitrini (ör. "UNLIMITED UNDOS", "EASY TO LEARN") + oyun ekranı. Uygulama içi ana menü görseli doğrulanamadı.
- Öğretici: Alt barda "Info" sekmesi ve sınırsız Undo/Hint var; "EASY TO LEARN" tanıtımı. Adım adım öğretici biçimi doğrulanamadı.
- Kutlama/animasyon: Doğrulanamadı; ekran görüntüsü el ortası ve puan tablosu odaklı.
- Puan tablosu: Örnek: "Round 2" başlığı, sütunlar Player / This Round / Total; kullanıcı satırı sarı ok ve "YOU" rozetiyle vurgulu; altta "The first to 50 points loses" hedef satırı ve yeşil "Next Round" düğmesi.
- Ekran görüntüsü: https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/5f/5f/17/5f5f173f-552b-75fd-abe9-e0eefda906a3/985aa259-fb69-46c3-a251-d1ccec55954a_hearts_screenshot_minimalist_ios_5_5inch_1242x2208_01__U00282_U0029.png/1000x0w.png

### 2.6 Gin Rummy (Ironjaw Studios / Playgama)

- Bağlantı: https://playgama.com/game/gin-rummy
- Popülerlik: 3.072 oy, 4,4; sayfada ~3 B oynanma. (Playgama, 14 Ara 2026)
- Masa düzeni: 2 oyuncu karşılıklı; ortada deste ve atık, altta 10 kartlık kullanıcı eli, üstte rakip. Oyun açıklaması "10 cards, draw, meld, discard, knock" diyor. Oynanış ekran görüntüsü alınamadı; kapak krem kart yelpazesi + altın "Gin Rummy" tabelası.
- Renk paleti: Kapakta mor degrade zemin `#3e186a`, altın/kahverengi tabela `#7f291e`, krem kartlar `#faefe0`. Oyun içi "clean vector cards, soft shadows" olarak tarif ediliyor.
- Yazı tipi: Kapakta beyaz serif "Gin" + altın yuvarlak "Rummy"; altında temiz sans. Oyun içi tipografi doğrulanamadı.
- Kart arkası: Kapakta kartlar yüzü açık; sırt doğrulanamadı.
- Menü/başlık: Playgama kapak şablonu: ortada oyun logosu, altında kart yelpazesi, sağ altta "playgama / play free now" rozeti. Oyun içi menü doğrulanamadı.
- Öğretici: Sayfada "How to Play" metni var; oyun içi etkileşimli öğretici doğrulanamadı. Deadwood sayacı ve "knock" ipucu öğretici işlevi görüyor.
- Kutlama/animasyon: "Smooth animations" ve "soft shadows" deniyor; kutlama biçimi doğrulanamadı.
- Puan tablosu: Deadwood sayacı canlı; el sonunda puan/knock karşılaştırması. Görsel tablo doğrulanamadı.
- Kapak görseli: https://static.playgama.com/p-img/pg/gin-rummy/big-preview/a69269bce67b4b258abec91debff9bef_og.jpg

### 2.7 Gin Rummy Plus (Zynga)

- Bağlantı: https://apps.apple.com/us/app/gin-rummy-plus-fun-card-game/id1068095192 · https://play.google.com/store/apps/details?id=net.peakgames.ginrummyplus
- Popülerlik: 80.819 ABD oyu, 4,63; Android 10 Mn+ indirme, 588.918 yorum (Google Play). (14 Ara 2026)
- Masa düzeni: 2 oyuncu; ortada deste/atık, altta yelpaze, üstte rakip avatarı. Meldler kart üstünde renkli halka ile işaretli (yeşil = geçerli seri). Ortada büyük turuncu oval "KNOCK FOR 2" çağrısı; sağ altta "DEADWOOD 10" sayacı; alt kısa yollar (A23 / 777) ve "AUTO SORT ON"; sol altta sohbet.
- Renk paleti: Magenta/mor masa `#8e1a5a`; koyu mor desenli zemin `#2a1030`; altın sarı çerçeve; yeşil vurgu halkaları. Yüksek doygunluk, "casino" hissi.
- Yazı tipi: Tanıtımda beyaz/sarı çok kalın sans + siyah kontur; logo altın yuvarlak hatlı. Oyun içi etiketler beyaz sans, güçlü gölge.
- Kart arkası: Oynanışta deste/atıkta mavi desenli sırt; kullanıcı eli açık, meld halkaları renkli.
- Menü/başlık: Mor desenli zemin; üstte coin/gem HUD'u; ortada 3 büyük etkinlik/masa kartı (görsel + ödül), altta yeşil "PLAY NOW"; sol üstte profil. Etkinlik vitrini ağırlıklı.
- Öğretici: Öğretici var; sürüm notlarında "tutorial overlap" düzeltmesi geçiyor (App Store 10.1.1, 15 Eyl). Adım biçimi görselde doğrulanamadı.
- Kutlama/animasyon: Jackpot/etkinlik vurgusu var; el sonu kutlama biçimi doğrulanamadı.
- Puan tablosu: Deadwood + el/oyun puanı; liderlik tabloları ve etkinlik sıralaması var. Görsel tablo doğrulanamadı.
- Ekran görüntüsü: https://is1-ssl.mzstatic.com/image/thumb/PurpleSource211/v4/aa/ff/13/aaff1300-ff86-6ff5-dc3d-67576506523f/04_5.5_Eng.jpg/1000x0w.jpg

### 2.8 101 YüzBir Okey Plus (Zynga)

- Bağlantı: https://apps.apple.com/tr/app/101-y%C3%BCzbir-okey-plus/id649260774
- Popülerlik: 1.942.413 TR oyu, 4,84. (App Store TR, 14 Ara 2026)
- Masa düzeni: 4 koltuk kenarlarda; kullanıcı altta iki sıralı ahşap ıstaka, rakipler sol/üst/sağ avatar paneli. Ortada dikey açık meld sütunları (altın plakalar), gösterge/deste ve "101 PLUS" filigranı. Üstte "Assisted / Incremental / 1 Round" etiketleri, altta "SORT" (renk/seri) ve "SORT" (çift) düğmeleri. Sohbet balonları masanın içinde.
- Renk paleti: Bordo/mor masa `#8b3a4a`; mor desenli zemin `#6a1090`; altın plaka ve ahşap raf; fildişi taşlar `#fffdf3`, kırmızı/mavi/sarı/siyah rakamlar.
- Yazı tipi: Dar/kalın sans (condensed), beyaz ve güçlü gölgeli; taş rakamları yüksek kontrastlı serif/slab. Logo altın, oyun adı büyük.
- Kart arkası / taş sırtı: Taş sırtı görselde net değil; ıstakada taşlar yüzü açık. Rakip taşları kapalı ama sayı rozetiyle. Masa temasında taş sırtı koyu yeşil `#1f6f5c`.
- Menü/başlık: Mor desenli lobi; büyük oval masa üzerinde 4 koltuk, "OTUR" (siyah) ve "VAZGEÇ" (kırmızı) düğmeleri; "Eşli / 1 El / Yardımlı / Katlamalı" etiketleri; sesli sohbet ikonu. Üstte profil/seviye/coin HUD'u.
- Öğretici: "Yardımlı" mod geçerli hamleleri gösteriyor; adım adım öğretici görülmedi. Sort ve açık meld vurguları öğretici işlevi görüyor.
- Kutlama/animasyon: Doğrulanamadı; lobi ve masa görselleri var.
- Puan tablosu: El sonu puan çizelgesi (finisher −101, açmayan 202 vb.) uygulama açıklamasında var; görsel tablo doğrulanamadı.
- Ekran görüntüsü: https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/5e/10/fe/5e10fe7b-e409-f8d0-00d5-3dc90c655a11/5.5_08_eng.png/1000x0w.png

### 2.9 Okey Plus (Zynga)

- Bağlantı: https://apps.apple.com/tr/app/okey-plus/id480951901
- Popülerlik: 348.471 TR oyu, 4,78. (App Store TR, 14 Ara 2026)
- Masa düzeni: 4 koltuk kenarlarda; kullanıcı altta tek sıra turuncu ahşap ıstaka, rakipler sol/üst/sağ avatar paneli. Ortada gösterge (1 ve 30 taşları) ve deste; altta "Pairs" düğmesi; sağda sabit sohbet paneli (Chat / Spectators, hızlı mesajlar, Send). Üstte coin/gem HUD'u ve sıra rozeti.
- Renk paleti: Yeşil çuha `#19723a`; turuncu ahşap raf `#7a3620`; bordo menü zemini `#642121`; koyu yeşil çerçeve. Beyaz taşlar yeşil üzerinde net.
- Yazı tipi: Dar/kalın sans, beyaz + koyu gölge; oyun adı altın script. Sohbet paneli küçük ama yüksek kontrastlı beyaz.
- Kart arkası / taş sırtı: Istakada taşlar yüzü açık; rakip taşları panelde sayı ile. Taş arkası görselde yok.
- Menü/başlık: Bordo zemin; üstte profil/coin HUD'u; ortada 3 büyük oda kartı ("CLASSIC ROOMS", "TOURNAMENT", "BATAK OKEY TEAM") her biri küçük ekran görüntüsü + mavi CTA; solda "Super Wheel" sekmesi. Menü doğrudan oyun vitrini gibi.
- Öğretici: Görselde öğretici yok; "Pairs" düğmesi ve gösterge vurgusu temel yönlendirmeyi sağlıyor. Adım adım öğretici doğrulanamadı.
- Kutlama/animasyon: Doğrulanamadı.
- Puan tablosu: Okey sayacı (20'den aşağı) ve el sonu paneli; görsel tablo doğrulanamadı.
- Ekran görüntüsü: https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/4e/98/b8/4e98b8bd-9569-1863-7600-d45f1080f8f7/04_Eng_6.9.jpg/1000x0w.jpg

### 2.10 Batak Online (Yusuf Aydemir)

- Bağlantı: https://apps.apple.com/tr/app/batak-online/id1087556271 · https://play.google.com/store/apps/details?id=net.gamyun.android.batak
- Popülerlik: 9.556 TR oyu, 4,36 (App Store TR); Gamyun Google Play 100 B+ indirme. (14 Ara 2026)
- Masa düzeni: 4 koltuk kenarlarda; kullanıcı altta iki sıra yelpaze, rakipler sol/üst/sağ. Her koltuğun yanında avatar + isim + puan + teklif ("1/3", "6/1") koyu kırmızı şeritte; masada sohbet balonları. Ortada oynanan kartlar; üstte ayar/taç ikonları. Alt el iki sıra hâlinde, kart köşeleri görünür.
- Renk paleti: Yeşil çuha `#009547`; koyu kahve ahşap ray `#6a2219`; koyu zemin `#232220`; beyaz kartlar. Kırmızı isim şeritleri güçlü kontrast sağlıyor.
- Yazı tipi: Kalın, yuvarlak sans; beyaz + siyah dış kontur/gölge. Logo kırmızı-altın, oyun adı büyük. Kart indeksleri klasik serif.
- Kart arkası: Altın işlemeli, koyu zeminli, simetrik çiçek/geometrik desen; beyaz çerçeve. Lüks/masa hissi veriyor.
- Menü/başlık: Mağaza görselleri oyun masası + "4 mod" vitrini; uygulama içi ana menü görseli doğrulanamadı. Masada mod/teklif bilgisi doğrudan HUD'da.
- Öğretici: Görselde öğretici yok; 4 mod (İhaleli, Eşli İhale, Koz Maça, Gömmeli) uygulama açıklamasında. Adım adım öğretici doğrulanamadı.
- Kutlama/animasyon: Google Play açıklaması "rich visual effects" diyor; somut kutlama biçimi doğrulanamadı.
- Puan tablosu: Her oyuncunun adı altında puan ve teklif; el sonu ayrı tablo görülmedi.
- Ekran görüntüsü: https://is1-ssl.mzstatic.com/image/thumb/Purple113/v4/05/a3/d7/05a3d7af-58c3-f194-de76-501c435ec8d0/mzl.pphicekt.png/1000x0w.png

### 2.11 Pişti – Online (GTech)

- Bağlantı: https://apps.apple.com/tr/app/pi%C5%9Fti-online/id1107264694 · https://play.google.com/store/apps/details?id=air.com.mmkgames.pisti
- Popülerlik: 46.458 TR oyu, 4,85 (App Store TR); Google Play 500 B+ indirme. (14 Ara 2026)
- Masa düzeni: 1v1 veya 2v2. Oyuncular kenarlarda; kullanıcı altta, rakip/partner üstte, eşli modda yanlarda. Ortada tek yığın (en üst kart açık), sol altta deste ve atık sayacı ("Deste: 24", "16"), altta büyük el, üstte 101 puan rozeti. Sağ üstte mikrofon/sesli sohbet; sol üstte menü.
- Renk paleti: Koyu yeşil çuha `#133e33`; dış tanıtım zemini kırmızı `#5c201c`; krem/beyaz kartlar; altın puan rozeti. Kartlar büyük ve okunur.
- Yazı tipi: Kalın geometrik sans (Poppins/Montserrat benzeri), beyaz + koyu gölge; kart indeksleri klasik serif. Puan rakamları çok büyük.
- Kart arkası: Kırmızı zemin üzerine beyaz baklava/geometrik desen, beyaz çerçeve. Masa ve rakip elinde aynı sırt.
- Menü/başlık: Kırmızı zemin üzerinde koyu yeşil masa paneli; üstte profil + coin HUD'u; ortada "Pisti Server" ve masa kartları (1/101/1.000, 2/101/1.500, 3/101/2.000 gibi puan/masa bilgisi) + "WATCH" + oyuncu avatarları; sağda filtre/sohbet/ayar ikonları; "Practice with the bot" ipucu.
- Öğretici: Görselde öğretici yok; "Practice with the bot" ve masa etiketleri yönlendiriyor. Adım adım öğretici doğrulanamadı.
- Kutlama/animasyon: Basra & Pişti mağaza açıklamasında "round-by-round scoreboard, confetti win screen" ve "dealing and card animations" yazıyor (kardeş uygulama; aynı geliştirici ailesi). Pişti – Online için doğrudan doğrulanamadı.
- Puan tablosu: Sol üstte "101 SCORE / 1.500 coins" rozeti; el/oyun sonu puan tablosu mağaza açıklamasında "round-by-round scoreboard". Görsel tablo doğrulanamadı.
- Ekran görüntüsü: https://is1-ssl.mzstatic.com/image/thumb/PurpleSource221/v4/34/bc/f4/34bcf4e5-73d8-7560-adc7-6b00f83bf09a/04.png/1000x0w.jpg
- Ek kaynak (kutlama/puan): https://appgoblin.info/apps/com.sercancoskun.basra

### 2.12 Four Colors (CodeThisLab; CrazyGames)

- Bağlantı: https://www.crazygames.com/game/uno-online
- Popülerlik: 581.206 oy, 8,2. (CrazyGames, 14 Ara 2026)
- Masa düzeni: 2/3/4 oyuncu; kullanıcı altta, rakipler kenarlarda; ortada atık ve deste. CrazyGames açıklaması 108 kart, 4 renk, 0-9 sayılar, +2/+4, yön değiştirme ve "1" (UNO) düğmesini anlatıyor. Oynanış ekran görüntüsü alınamadı; kapakta eğik renkli kartlar + büyük "FOUR COLORS" yazısı.
- Renk paleti: Mavi zemin `#0061b7`, parlak sarı `#feea3d`, kırmızı `#de292d`, yeşil ve beyaz. Düz, parlak, gölgesiz renkler; yüksek kontrast.
- Yazı tipi: Kalın geometrik sans (Montserrat/Poppins benzeri), sarı ve beyaz, hafif eğik; kontur yok. Bu, "düz renk + kalın tipografi" kutupunu temsil ediyor.
- Kart arkası: Kapakta mavi UNO tipi sırt; ortada beyaz oval ve kırmızı şerit. Oyun içi sırt doğrulanamadı.
- Menü/başlık: Kapak = oyun logosu + kart yelpazesi + düz mavi zemin; ayrı menü görseli yok. Web oyunu iframe içinde.
- Öğretici: Sayfada "How to Play" metni var; etkileşimli öğretici doğrulanamadı. "1" düğmesi ve +2/+4 cezaları oyun içi öğretiyor.
- Kutlama/animasyon: Doğrulanamadı.
- Puan tablosu: El/oyun sonu puanı; görsel tablo doğrulanamadı.
- Kapak görseli: https://imgs.crazygames.com/games/uno-online/cover-1679068977831.png?metadata=none&quality=100&width=1200&height=630&fit=crop

## 3. Masa Games için 10 somut görsel kural

Aşağıdaki kurallar doğrudan uygulanabilir eşikler içerir. Her kuralın sonunda en az 2 referans var.

### K1 — Koltuk geometrisi: 4 oyuncu kenarlarda, köşede değil

4 kişilik masada koltuklar kenar ortalarına oturur: alt = kullanıcı, sol/üst/sağ = rakipler. Köşe koltuğu yok. 2 kişilik Pişti'de alt/üst. Orta alan (kabaca en %45 × boy %35) yalnız ortadaki el/yığın/deste ve gösterge için ayrılır; oyuncu panelleri masa dışına taşmaz. Mevcut `tema.css` masa gradyanı bu geometriyi destekler; `okey101` ekranındaki üç rakibin tek üst şeritte toplanması bu kurala göre düzeltilmeli.

Kaynaklar: Batak Online masa görseli (4 kenar), Spades Plus masa görseli (4 kenar), 101 Okey Plus lobisi (4 koltuk), Pişti eşli masa (üst/alt + yanlar), `referans/revizyon_ortak.md` madde 1.

### K2 — Rakip elleri görünür ve canlı sayılır

Her rakip için gerçek sayıda kapalı kart/taş kenarı göster; el azaldıkça yelpaze/şerit kısalsın. Aktif oyuncunun adı veya çerçevesi altın/parlak renkle vurgulansın; sıra rozeti ada bitişik olsun. 0 kart kaldıysa boş yuva değil, "0 kart" etiketi kalsın. Bu, "rakip eli gizli" hissini değil, "kaç kart kaldığını görüyorum" hissini verir.

Kaynaklar: Hearts: Card Game (sol/sağ rakiplerin kart sırtı şeritleri), Spades Plus (koltuk panelleri + yelpaze), Batak Online (isim/puan/teklif şeritleri), 101 Okey Plus ("0 tiles" etiketi), `referans/revizyon_ortak.md` madde 2.

### K3 — Kart/taş boyutu ve el dizilimi

Kullanıcı elinde kart genişliği kısa kenarın %12–16'sı, yükseklik ≈1,4 × genişlik olsun. 8 karttan sonra binme %30–45; üstte kalan kartın köşe indeksi (A/K/Q/J + renk) her zaman görünsün. Dokunma hedefi en az 44 × 44 px. 10+ kartta en fazla 2 sıra kullan; 2. sıra birincinin altına, aynı hizada gelsin. Okey/101 taşlarında taş genişliği kartla aynı ölçekte, iki sıra ıstaka kullanılabilir.

Kaynaklar: Solitaire – Classic Card Games (kart ≈ ekran genişliğinin %14'ü), Pişti (büyük kart, %11–13), Batak Online (iki sıralı el), 101 Okey Plus (iki sıralı ıstaka), `bilgi/stiller/cozy_night.json` dokunma alanı 44 px.

### K4 — Çuha ve masa çerçevesi: aynı aile, oyuna özel hue

Çuha merkezde açık, kenarda koyu radyal gradyan; üstüne %6–10 opaklıkta ince noise/dokuma. Masa kenarında 6–10 px ahşap/deri çerçeve. Her oyun tek bir hue taşısın ama ışık/doku dili ortak olsun: Pişti koyu yeşil `#133e33`, Okey `#19723a`, 101 bordo `#8b3a4a`, Batak yeşil `#009547`, Pis Yedili mor. Beyaz kartların çuhayla kontrastı korunmalı; çuha deseni kart okunurluğunu bozmayacak kadar düşük opaklıkta olmalı.

Kaynaklar: Pişti, Batak Online, Okey Plus, 101 Okey Plus, mevcut `pisti/tema.css` ve `okey101/tema.css` radyal gradyan + noise, `referans/revizyon_ortak.md` madde 6.

### K5 — Kart arkası ve deste/atık sayacı

Kart arkası: yüksek kontrastlı, tekrar eden geometrik/çiçek desen; beyaz çerçeve; fotoğraf, yazı ve logo yok. Aynı oyun ailesindeki tüm destelerde aynı sırt kullanılsın. Deste ve atık sayacı orta yığının hemen yanında, her oyunda aynı yerde, ikon + sayı olarak dursun; rakip elinden bağımsız güncellensin. Mevcut koyu kırmızı baklava sırtı bu kuralla uyumlu; desen biraz daha büyük ölçekli ve küçük boyutta okunur hâle getirilebilir.

Kaynaklar: Solitaire Easybrain (mavi elmas kafes), Batak Online (altın işlemeli sırt), Pişti (kırmızı baklava sırt + "Deste: 24"), 101 Okey Plus (deste/gösterge sayacı), mevcut `ortak/deste.js` rozeti.

### K6 — Tipografi ve kontrast

UI için Rubik benzeri kalın geometrik sans: HUD en az 14 px, düğme en az 18 px, başlık 24–32 px. Çuha üstünde beyaz/krem metin + 1–2 px koyu gölge ya da yarı saydam koyu şerit kullan; normal metin 4,5:1, büyük metin 3:1 kontrastı geçsin. Kart/taş rakamları için yüksek kontrastlı serif/slab; dekoratif display font yalnız logo ve büyük başlıkta kalsın. Aynı ekranda 2'den fazla font ailesi kullanma.

Kaynaklar: WCAG 2.2 kontrast (4,5:1 / 3:1), CrazyGames gameplay gereksinimi (800×450–1920×1080 okunurluk), Batak Online ve Okey Plus'ın kalın sans + gölge dili, Easybrain'in display/HUD ayrımı, mevcut `ortak.css` Rubik.

### K7 — Düğme stili: tek birincil eylem

Her ekranda tek dolu birincil düğme olsun (yeşil veya oyunun vurgu rengi), 12–16 px köşe yarıçapı, ikon + etiket, en az 44 px yükseklik ve 18 px yazı. İkincil eylemler koyu/şeffaf zemin veya ince çerçeve; kırmızı yalnız yıkıcı/çıkış eyleminde. Aynı hizada en fazla 3 düğme; "ENTER / PLAY / NEXT" gibi fiiller kısa ve büyük harf olabilir.

Kaynaklar: Hearts: Card Game "Next Round" (yeşil, yuvarlak), Spades Plus "ENTER" (mavi, geniş), Gin Rummy Plus "PLAY NOW" (yeşil), Solitaire Easybrain "Play" (tam genişlik yeşil pill), `referans/revizyon_ortak.md` madde 7.

### K8 — Menü/başlık: HUD + mod kartları + tek Oyna

Menü üç katman olsun: üstte ince HUD (avatar, seviye, para birimi), ortada 2–4 büyük mod/masa kartı (görsel + oyuncu sayısı + tek CTA), altta tek büyük "Oyna" düğmesi. Yardım, ayarlar ve duraklat aynı ikon diliyle sağ üstte dursun. Menü zemini oyunun çuha/ahşap ailesinden gelsin; oyundan kopuk ayrı bir "vitrin" hissi vermesin.

Kaynaklar: Okey Plus (3 oda kartı + mavi CTA), Spades Plus ("SPECIAL ROOMS / HIGH ROLLERS" + oyuncu sayısı), Gin Rummy Plus (etkinlik kartları + yeşil PLAY NOW), 101 Okey Plus lobisi (4 koltuk + OTUR/VAZGEÇ), Pişti lobisi (masa kartları + WATCH), `referans/revizyon_ortak.md` madde 4.

### K9 — Öğretici: 3–5 adım, oynatarak, atlanabilir

İlk oyunda 3–5 adımlık, önceden ayarlanmış el ile açılan öğretici: her adımda tek mekanik, spotlight + kısa TR/EN metin, kullanıcıya gerçek bir hamle yaptır. Her adımda "Geç" ve menüde kalıcı "Nasıl oynanır" olsun. Öğretici oyunu kilitlemesin; yeni oyuncu en fazla 1 tıkla oyuna düşsün. Ses varsayılan kapalı, metin görselin önüne geçmesin.

Kaynaklar: CrazyGames kalite yönergesi (basit, oyun içi, çekirdek işlev, atlanabilir onboarding), CrazyGames gameplay yönergesi (yeni oyuncu hemen oyuna), Playgama onboarding blogu (zorunlu öğretici/girişten kaçın, yaparak öğret, adım başına tek mekanik), MarketJS Spades "Tutorial to explain the rules", mevcut `ortak/ogretici.js`.

### K10 — El sonu: kısa kutlama, sonra net puan tablosu

El bitince önce 0,6–1,2 sn'lik kısa kutlama (kart/taş uçuşu + konfeti/parlama + ses), ardından puan tablosu gelsin. Tablo: kullanıcı satırı vurgulu; sütunlar "Oyuncu | Bu El | Toplam"; üstte hedef/ceza satırı (ör. "101'e ilk ulaşan kazanır" veya "50 puana ilk ulaşan kaybeder"); altta tek "Sonraki el" düğmesi. Kutlama bloklamaz; tablo her an menüden açılabilir. El sonu dışında da skor rozeti HUD'da kalsın.

Kaynaklar: Pişti/Basra mağaza açıklaması ("round-by-round scoreboard, confetti win screen"), Hearts: Card Game puan tablosu (Player / This Round / Total + hedef satırı + Next Round), Spades Plus üst puan şeridi, Solitaire Easybrain turnuva madalya/konfeti ekranı, mevcut `ortak/kutlama.js`.

## 4. Mevcut Masa Games koduna uygulama notu

- `pisti/tema.css`, `okey101/tema.css`, `batak/tema.css`, `pis-yedili/tema.css` zaten radyal çuha + noise + ahşap çerçeve kullanıyor; K4 büyük ölçüde karşılanıyor. Sadece çuha hue'leri arasındaki açık/koyu dengeyi eşitlemek yeterli.
- `okey101` mevcut oyun ekranında üç rakip üst şeritte; K1'e göre sol/üst/sağ kenara dağıtılmalı. `pisti` 2 kişilik olduğu için alt/üst doğru.
- `okey101` ve `pisti` rakip elleri kart/taş sırtı olarak değil, sayı etiketi olarak görünüyor; K2'ye göre her rakibe gerçek sayıda kapalı taş/kart kenarı eklenmeli (en az 1–2 taş kalınca bile).
- `ortak/deste.js` rozeti doğru yerde; K5'e göre tüm oyunlarda aynı ikon + sayı biçimini korumalı. Kart arkası koyu kırmızı baklava deseni K5'e uyuyor; küçük boyutta desen ölçeği büyütülmeli.
- `ortak.css` Rubik + 44 px dokunma alanı K6/K3 ile uyumlu; HUD 14 px / düğme 18 px eşikleri testlerle sabitlenmeli.
- `ortak/kutlama.js` K10'un kutlama ayağını karşılıyor; eksik olan, kutlama sonrası "Oyuncu | Bu El | Toplam" tablosunun standart bileşen olarak eklenmesi.

## 5. Belirsizler / doğrulanamayanlar

- Spades, Hearts: Classic, Gin Rummy (Playgama) ve Four Colors için yalnız kapak/menü görseli bulundu; oynanış ekranları doğrudan doğrulanamadı. Masa düzeni bu satırlarda oyun açıklaması + aynı türdeki mobil görsellerle çıkarıldı.
- Spades Plus, Okey Plus, 101 Okey Plus ve Batak Online'ın öğretici/el sonu kutlama ekranları mağaza görsellerinde yok; "doğrulanamadı" olarak bırakıldı.
- Hex değerleri ekran görüntüsü örneklemesidir; resmî tasarım token'ı değildir. Gerçek uygulamada `tema.css` değerleriyle karşılaştırılıp gözle ayarlanmalı.
- App Store oy sayıları ülkeye göre değişir; TR ve US sayıları aynı tabloda karşılaştırılmamalı. CrazyGames/Poki oy sayıları herkese açık değil; üçüncü taraf (AppBrain) tahmini ayrıca belirtildi.
- Ekran görüntüsü URL'leri uygulama güncellemesinde değişebilir; kalıcı kaynak olarak mağaza sayfası bağlantıları öncelikli.
- "Kart boyutu %12–16" ölçümü ekran görüntüsü piksel oranından yaklaşık alındı; farklı en-boy oranlarında (1:1, 16:9) yeniden test edilmeli.

## 6. Kısa kaynak listesi

- CrazyGames kalite: https://docs.crazygames.com/requirements/quality/
- CrazyGames gameplay/okunurluk: https://docs.crazygames.com/requirements/gameplay/
- Playgama onboarding: https://playgama.com/blog/business-faqs/how-to-reduce-player-onboarding-friction-in-casual-browser-g/
- WCAG kontrast: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- MarketJS Spades: https://www.marketjs.com/item/spades/
- Spades istatistik: https://gamestats.appbrain.com/games/spades
- Basra & Pişti mağaza açıklaması (kutlama/puan): https://appgoblin.info/apps/com.sercancoskun.basra
- Mevcut ortak kurallar: `oyunlar/referans/revizyon_ortak.md`
- Mevcut kural araştırması: `oyunlar/referans/arastirma.md`
- Mevcut stil dosyası: `bilgi/stiller/cozy_night.json`
