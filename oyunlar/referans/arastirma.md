# Masa Games - Referans Araştırması (13 Aralık 2026)

Not: Araçlar yalnızca arama sonuç listesi + sayfa özeti verdi. App Store sayfaları arayüzü anlatmıyor; bu yüzden A1-A4 büyük ölçüde "bulunamadı". Kaynaksız genel bilgi "[GENEL, doğrulanmadı]" diye işaretli. WebFetch özetleri küçük modelden geldiği için kritik kurallar ikinci kaynakla teyit edilmeli.

## A1. Okey / 101 Okey uygulamaları arayüzü
- Okey Plus (Zynga/Okey Plus) mağaza sayfası: masa düzeni, ıstaka, atık yeri, gösterge, puan tablosu ANLATILMIYOR. Yalnızca "How to Play" rehberi geliştirildiği, oda/bahis modları ve sohbet olduğu yazıyor. https://apps.apple.com/es/app/okey-plus/id480951901?l=en-GB
- Okey Extra, Okey Royal, CrazyGames/Poki okey-rummikub arayüzü: sayfa içeriği alınamadı, BULUNAMADI.
- Kural kaynağından masa düzeni çıkarımı (arayüz değil, kural): atılan taşlar atanın SAĞINA konur; oyun saat yönünün tersine gider; ortada kapalı deste kalır; gösterge, 6'lı yığının üstünde açık durur. https://www.pagat.com/rummy/okey.html
- Pagat'a göre oyuncu kendi atıklarına ve alabileceği atığa bakabilir; yani her oyuncunun atık yığını ayrı ve görünür olmalı. Aynı kaynak.
- Istaka: kaynaklar yalnızca "gizli raf, taşlar gruplanarak dizilir" diyor (https://www.lilachbullock.com/okey-nasil-oynanir/). Sıra sayısı/renk/boyut BULUNAMADI. [GENEL, doğrulanmadı: Türk okey uygulamalarında genelde 2 sıralı ahşap ıstaka, 14-15 taş sığar.]

## A2. Batak / Spades arayüzü
- Mağaza listeleri (Batak Plus, Batak İhaleli) yerleşim, kapalı yelpaze, teklif ekranı, el sayacı bilgisi VERMİYOR; BULUNAMADI. 
- Yalnızca özellik bilgisi: Batak Plus'ta ihaleli, eşli, koz maça, gömmeli varyantlar ve "oyun yardımcısı aç/kapa", el sayısı, hız ayarı var. https://apps.apple.com/us/app/batak-plus/id1332682695
- Başka bir Batak uygulaması maç uzunluğunu 1/5/7/11/13 el seçtiriyor, kazanan ihaleci kozu seçiyor. https://apps.apple.com/us/app/id1548307007
- Spades arayüz örnekleri (mağaza sayfaları listelendi, içerik doğrulanamadı): https://apps.apple.com/us/app/id1185198977
- [GENEL, doğrulanmadı] Yaygın örüntü: 3 rakip kapalı yelpaze + yanında sayı rozeti, ihale rakamı oyuncu adının altında balon, koz simgesi masa köşesinde, "alınan/teklif" (3/5) adın yanında.

## A3. Pis Yedili / Crazy Eights / Uno web arayüzü
- Bir Pis Yedili uygulamasının özel kart listesi var ama arayüzde nasıl gösterdiği anlatılmıyor: BULUNAMADI. https://apps.apple.com/us/app/id1136157394
- Uno/Crazy Eights web oyunlarının kart üstü simge/balon/yön oku/deste sayacı kullanımı: BULUNAMADI.
- [GENEL, doğrulanmadı] Öneri örüntüsü: kart köşesinde simge, sıra gelince kısa balon ("+3 çek"), masa ortasında yön oku.

## A4. Pişti / Basra / Scopa
- Canlı puan ve ana ekran örnekleri BULUNAMADI. Kural kaynağı: her oyuncuya dörder kart, ortada tek kartı eşleşmeyle almak "pişti" bonusu, puanlar bölgeye göre değişir. https://www.lilachbullock.com/kart-oyunlari/

## A5. Öğretici (tutorial) ve yönergeler
- CrazyGames kalite yönergesi: basit, oyun içine gömülü, ÇEKİRDEK işlevlere odaklı, ATLANABİLİR (skippable) onboarding; metinden çok görsel; kontroller klavye/fare ipucuyla. https://docs.crazygames.com/requirements/quality/
- CrazyGames: yeni oyuncu hemen oyuna düşmeli, olmuyorsa en fazla 1 tık. Onboarding önerilen, zorunlu değil. https://docs.crazygames.com/requirements/gameplay/
- Playgama blog önerisi: zorunlu öğretici ve girişten kaçın, yaparak öğret, her seferinde tek mekanik, arayüz sonraki adımı ima etsin; ses varsayılan kapalı. Süre/adım sayısı verilmiyor. https://playgama.com/blog/business-faqs/how-to-reduce-player-onboarding-friction-in-casual-browser-g/
- Örnek oyunların adım sayısı, önceden ayarlı el, spotlight kullanımı: BULUNAMADI.

## A6. Okunur yazı tipi
- WCAG 2.2: normal metin en az 4.5:1 kontrast; büyük metin (18pt/~24px ya da 14pt kalın/~18.5px) en az 3:1. https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- CrazyGames: metin 800x450 mobilden 1920x1080 tam ekrana kadar devicePixelRatio 1'de okunur olmalı; asgari punto SAYISI verilmiyor. https://docs.crazygames.com/requirements/gameplay/
- Casual kart oyunlarında yaygın yazı tipleri ve mobil asgari punto: kaynak BULUNAMADI.
- Google Fonts sayfaları (Nunito, Fredoka) betik/lisans bilgisini vermedi; doğrulanamadı. [GENEL, doğrulanmadı, indirmeden önce Google Fonts'ta "Latin Ext + Cyrillic" filtresiyle kontrol et] Adaylar (OFL): Nunito (Latin Ext + Cyrillic), Fredoka (Latin Ext; Kiril durumu şüpheli), Lilita One / Baloo 2 (Kiril şüpheli), Open Sans/Roboto/Noto Sans (kesin geniş kapsam). Rakamlar ve kart harfleri (A K Q J) için okunur, sans bir yazı tipi önerilir.
- [GENEL] Yeşil çuha üstünde: beyaz ya da krem metin + koyu yarı saydam şerit/kontur; 4.5:1 sağlanmazsa metni şeride koy.

## A7. Kapak / thumbnail
- CrazyGames: 3 kapak şart: 16:9 (1920x1080), 2:3 portre (800x1200), 1:1 (800x800). Kenarlık yok; yalnızca oyun adı yazısı ("New/Play" yok); simge/mağaza logosu yok; sade; stilize yazı tipi; üç kapak birbiriyle tutarlı. https://docs.crazygames.com/requirements/game-covers/
- Poki: tam kare en az 628x628, yazısız thumbnail daha iyi performans verdi; tek net ön nesne, sade arka plan, güçlü kontrast; seri oyunlarda küçük resimler birbirine benzesin; büyük ve küçük boyutta kontrol et. https://developers.poki.com/guide/thumbnail
- Playgama: kare, dikey, yatay kapak gerekli; piksel ölçüleri yükleme formunda, blogda yok. https://playgama.com/blog/business-faqs/what-thumbnail-and-metadata-assets-are-required-for-submitti/ (kesin ölçü için geliştirici konsolu araçlarından get_game_checklist bakılabilir)
- Kart oyunu yayıncılarının seri kapak örnekleri BULUNAMADI.

## B1. Batak (ihaleli)
- İhale en az 5 el (5-13), renk söylenmez; teklif öncekini geçmeli, pas verenden çıkar. Dört kişi pas verirse ilk konuşan 4'lük zorunlu ihaleyi alır. İhaleyi alan kozu seçer ve ilk eli açar (yani koz, ilk karttan önce). https://gamerules.com/rules/batak/
- Tutturamama: ihaleci söylediği kadar puan kaybeder. Savunmada hiç el alamayan, kazanan ihale kadar puan kaybeder. Aynı kaynak.
- Puan: tutturan ihale değeri kadar alır; savunmacı aldığı her el için 1 puan; bazı gruplar x10 çarpar. Aynı kaynak.
- Varyantlar: Koz maça (koz hep maça, koz ihalesi yok; herkes 1-13 teklif verir, pas yok, teklifler artmak zorunda değil); eşli batak (karşılıklı ortak, asgari ihale 8); gömmeli batak (4 kart kapalı, ihaleci alıp 4 kart gömer). Aynı kaynak.
- Dağıtım 13'er kart (4 kişi). https://www.lilachbullock.com/kart-oyunlari/
- Not: gamerules sayfası İngilizce; Türk kuralıyla küçük farklar olabilir (Pagat sayfası ayrıntı vermiyor). İkinci Türkçe kaynakla teyit önerilir.

## B2. Pis Yedili
- Herkese 7 kart; kart rengi ya da sayısıyla eşleşir (dağıtım 4 kişide de 7; 4 kişiye özel kaynak bulunamadı). https://apps.apple.com/us/app/id1136157394
- Vale: her karta oynanır, renk seçer (vale üstüne vale olmaz). 8: sıradakini atlatır. 10: yönü çevirir. 7: sıradaki 3 kart çeker ya da 7 oynar; 7'ler üst üste eklenir. As: oyuncu aynı sayı/renkten bir kart daha oynar. Aynı kaynak.
- Ceza: Vale 25, 7 20, As 15, K/Q 10, sayı kartı yüz değeri. 7 ile biterse rakip cezası x3, Vale ile biterse x2. Deste biterse en düşük toplam kazanır; 4 el sonunda en düşük toplam maçı alır. Aynı kaynak.
- Uyarı: bu TEK uygulamanın kuralı; "2" kartı için özel etki bulunamadı; varyant farkı olabilir (Pagat iskambilci.com arşivine yönlendiriyor): https://www.pagat.com/national/turkey.html

## B3. Düz Okey puanlama ve atık
- Herkes 20 puanla başlar; normal bitiş: her rakipten 2 düşer; okey atarak bitiş: 4; çifte (7 çift) bitiş: 4; gösterge gösterme: 1. Sıfıra düşen oyun biter, en yüksek iki puan kazanır. https://www.pagat.com/rummy/okey.html (teyit: Wikipedia aynı sayıları veriyor https://en.wikipedia.org/wiki/Okey)
- RulesPal varyantı: okey atarak ya da çiftle bitiş 4; tek renk bitiş 8; sıralı tek renk (1-13) tüm oyunu kazandırır. https://rulespal.com/okey/rulebook
- İkisi birlikte (çifte + okey atarak) durumu: HİÇBİR kaynakta BULUNAMADI. Öneri: 4'te tut (üst üste çarpma yok) ya da 8 yap ve dokümante et.
- Atık: oyuncu önceki (solundaki) oyuncunun attığını alabilir, kendi attığını SAĞINA (sıradaki oyuncu tarafına) koyar. Oyun saat yönünün tersine. Pagat + RulesPal.
- Deste biterse ve atık alınmazsa el puansız biter. Aynı kaynaklar.

## B4. Gösterge ve zar
- 106 taş karılır, 5'erli 21 yığın dizilir, 1 taş artar (dağıtıcıya). https://www.pagat.com/rummy/okey.html
- Dağıtıcı zar atar. 1. zar: dağıtıcının kendi sırasından soldan sağa yığın seçer; sayı sırayı aşarsa sağındaki oyuncunun sırasına geçilir. Artan taş o yığının üstüne konup 6'lı olur. 2. zar: o yığında alttan sayılan taş açılır, gösterge olur; sahte okey çıkarsa geri konup zar tekrarlanır. Aynı kaynak (Wikipedia farklı anlatım: tek zar ve yığın dealer'ın soluna göre sayılır; kaynaklar tutarsız).
- Okey = göstergeyle aynı renk, bir büyük (13 -> 1). Aynı kaynak.
- Dağıtım: dağıtıcının sağındaki oyuncu 15, diğerleri 14; 6'lı yığından başlayıp saat yönü tersine; kalan taşlar ortada deste, 6'lı yığındaki gösterge çekilmez. Pagat.
- Hangi oyuncunun başladığını belirleyen şey: dağıtıcının sağındaki (15 taşlı) ilk atar.
- "Zarı kim atar": dağıtıcı. Kaç zar: bir zar, iki atış (2 atış ya da "iki zar", kaynaklar farklı yazıyor).
- Yazılım için: gerçek zar yerine rastgele gösterge seçmek yeterli; zar animasyonu isteğe bağlı.

## B5. "Çifte dönme"
- BULUNAMADI. Hiçbir kaynakta geçmedi. Büyük olasılıkla "çifte gitme" (7 çift ile bitirme) kastediliyor. Kaynak: https://www.lilachbullock.com/okey-nasil-oynanir/ "çifte gitme" terimi geçiyor. Pagat sayfasında "çifte" terimi hiç yok (yalnızca seven pairs).

## B6. 101 Okey
- 4 oyuncu, 21 taş (dağıtıcı 22), açmak için en az 101 puanlık seri/per, ya da 5 çift ile açma; açan oyuncu sonra başkalarının dizilerine işleyebilir. Bitirme: 101 eksi eldeki puan; diğerleri elde kalan taş değeri kadar, hiç açmayan 202 ceza; okeyle bitirme puanı iki katına çıkarır. https://en.wikipedia.org/wiki/Okey
- Düz okeyle masa kurulumu (yığın, zar, gösterge) aynı mı: kaynaklarda açıkça yazmıyor; BULUNAMADI. Taş seti aynı 106; Pagat 101 için ayrı sayfa olduğunu belirtiyor. Aynı kurulumu kullanmak makul varsayım. Bu varsayımı doğrula.

## Bizim oyunlar için öneri
1. Masa: 4 oyuncu dört kenarda; rakiplerin kapalı kartları kenara dönük yelpaze, yanında sayı rozeti (örn. 7).
2. Okey ıstakası: 2 sıralı, ahşap görünümlü, sürükle-bırak; 14/15 taş sığacak genişlikte; sıra dizilimi serbest.
3. Okey atık yığınları: her oyuncunun atanın SAĞINA; ortada kapalı deste + "kalan: N" sayısı; gösterge deste yanında açık.
4. Okey puanı: 20'den başla, 2/4/4/1 (normal/okey atma/çifte/gösterme); "ikisi birlikte" için kural seç ve kural ekranına yaz (öneri: 4, çarpma yok).
5. Gösterge: dağıtıcı taşları dizmesin; rastgele gösterge seç, isteğe bağlı kısa zar animasyonu; dağıtıcının sağındaki 15 taşla başlar.
6. Batak: min ihale 5, kazanan koz seçer, ilk eli açar; ihale ekranı 5-13 butonları; koz simgesi masa köşesinde; her oyuncu adında "alınan/teklif".
7. Batak batma: ihaleci söylediği kadar puan kaybeder; savunmada hiç el almayana ceza ekle ve kural ekranında göster. Koz maça varyantı sonraya.
8. Pis Yedili: 7'şer kart; özel kartlar kart köşesinde simge + kısa balon; yön oku ve sıra halkası; deste sayacı; ceza puan tablosu (Vale 25, 7 20, As 15).
9. Öğretici: 4-5 adımlık, önceden ayarlı el, vurgulamalı, her adım yaparak; her zaman görünür "Geç" tuşu (CrazyGames: skippable, görsel öncelikli, çekirdek işlev).
10. Yazı: Nunito ya da Noto Sans (OFL, Latin Ext + Kiril; kesin kapsamı indirmeden doğrula), çuha üstünde krem/beyaz + koyu şerit, 4.5:1 kontrast; mobilde en az ~14-16px (kaynaksız tavsiye).
11. Kapaklar: tek aile şablonu (aynı çerçevesiz arka plan stili, aynı tipografi), her oyuna özel tek ön nesne (taş/kart/koz); yalnızca oyun adı; 1920x1080, 800x1200, 800x800; Poki için yazısız 628+ kare ayrıca hazırla.
12. Doğrulama borcu: Pis Yedili 2/7 varyantları, Batak Türkçe kural teyidi, 101 masa kurulumu, Playgama kapak ölçüleri. Bunlar ikinci kaynakla kapatılmalı.
