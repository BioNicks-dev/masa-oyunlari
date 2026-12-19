# Pis Yedili kuralları (varsayılan varyant)

Tüm değişebilen kurallar `js/mantik.js` içindeki `VARSAYILAN_AYARLAR` nesnesindedir. Kural kaynağı tek: `referans/arastirma.md` B2 bölümü
(Apple App Store uygulaması id1136157394'ün anlatımı; 4 kişilik dağıtım ve "2" kartı için ayrı kaynak bulunamadı). Bu yüzden aşağıdakiler
"varsayılan varyant" olarak adlandırılır; farklı kuralları olan yerel varyantlar (ör. As'ın herkese 1 kart çektirmesi, Vale üstüne Vale yasağı)
ayar olarak sonradan eklenebilir.

## Varsayılan varyant
1. 52 kartlık deste, **4 oyuncu** (sen + 3 bot). Masada oyuncular köşelerde değil **kenarlarda** oturur: alt = sen, sol, üst, sağ. Koltuk sırası 0 (alt) -> 1 (sol) -> 2 (üst) -> 3 (sağ), yani ekranda saat yönü; 10'lu yönü tersine çevirir.
2. **Herkese 7 kart** dağıtılır (`elKartSayisi: 7`); kalan 23 kartın üstünden biri açılır, gerisi çekme destesi. Açılış kartı As, 7, 8, 10 ya da Vale olamaz (altına konup bir sonraki açılır). İlk oynayan dağıtıcının sonrakisidir; dağıtıcı her elde ilerler.
3. **Atma:** üstteki kartla aynı **renk ya da aynı sayı** uydurulur. Atacak kartı olan oyuncu çekemez, atmak zorundadır.
4. **Vale (J)** her kartın üstüne (Vale dahil) atılır ve atan oyuncuya **yeni rengi seçtirir**. Tek istisna: üstte + kart birikmişken yalnız 7 atılabilir, Vale atılamaz.
5. **8:** sıradaki oyuncuyu atlatır.
6. **10:** oyun yönünü değiştirir.
7. **7:** sıradaki oyuncuya **3 kart çektirir** (`yediCezasi: 3`). Sıradakinin elinde 7 varsa üstüne ekleyebilir; + kart **birikir (3, 6, 9...)** ve sonrakine geçer. + kart varken yalnız 7 atılabilir. Eklemeyen (ya da ekleyemeyen) oyuncu **toplamı çeker** ve sırasını kaybeder.
8. **As:** atan oyuncu **bir kart daha oynar** (sıra değişmez). Sonraki kart normal kurala uyar (As'ın rengi ya da As ya da Vale); uygun kart yoksa 1 kart çeker. As elin son kartıysa el biter. As'a As eklenebilir.
9. **Çekme:** elinde oynayacak kart yoksa desteden **1 kart** çeker. Çektiği kart uyuyorsa oynayabilir (ya da pas der), uymuyorsa sıra geçer.
10. **Deste biterse** atılan kartlar (en üstteki hariç) karılıp yeni çekme destesi olur. Hiç kart kalmamışsa çeken pas geçer; **herkes üst üste pas geçerse** (kilit) el biter ve elinde en az puan olan kazanır (kilitte çarpan yoktur).
11. **El sonu:** eli ilk bitiren oyuncu eli kazanır ve 0 puan alır. Diğerleri elindeki kartlar kadar **puan** alır: Vale 25, 7 20, As 15, Papaz ve Kız 10, diğerleri (8 ve 10 dahil) yüz değeri.
12. **Çarpan:** eli bitiren **son kart 7 ise puanlar x3, Vale ise x2** olur (`carpan: { yedi: 3, vale: 2 }`). Başka kartla bitince x1. Son kart 7 ile bitirilirse ayrıca + kart çektirilmez.
    - **Son kart:** son kart da ortadaki kartın rengine ya da sayısına uymalı; uymuyorsa yalnız Vale ile bitirilebilir (+ kart birikmişken yalnız 7).
13. **Oyun:** bir oyuncunun toplam puanı **hedefe** (100 / 150 / 200; Ayarlar'dan seçilir, varsayılan 100) ulaşınca oyun biter, **en az puanlı kazanır**. Eşitlikte son elde daha az puan alan öne geçer.
14. **Botlar** (3 seviye, `js/bot.js`; 3 bot da ayardaki seviyede oynar, adları dile göre `js/dil.js` içindeki `BOT_ISIMLERI`'nde: TR Mehmet Abi / Ayşe Teyze / Kahveci Rıza, EN Uncle Joe / Grandma Rose / Cafe Charlie):
    - **Kolay:** çoğunlukla rastgele yasal kart; 7 çekme sırasında 7'si olsa da %20 eklemeyip toplamı çeker; Vale rengini rastgele seçer.
    - **Normal:** ağır kartı önce atar; 7/8/10'u rakibin kart sayısı azken kullanır; Vale'yi saklar; + kart varken 7'si varsa **her zaman ekler** (+ kart sıradakine geçer, eldeki 20 puanlık kart gider); Vale'de elde en çok olan rengi seçer; As'ı, ardından atacak kartı varsa (özellikle son kart) öne alır.
    - **Usta:** Normal + rakiplerin hangi renkte kart çekmek zorunda kaldığını izler (Vale rengini ona göre seçer), Vale rengini elindeki 8/10/As kartlarına göre ağırlıklandırır, As'ı yalnız arkasından kart atabiliyorsa oynar, Vale'yi son kart olarak saklamayı tercih eder.

## Arayüz (kurallarla ilgili olanlar)
- Rakiplerin kapalı yelpazeleri **gerçek kart sayısı** kadar kart gösterir (sığmazsa üst üste biner); yanında sayı rozeti, adı, seviyesi ve puanı vardır. Sırası gelenin kutusu altın çerçeveyle parlar.
- Oyun yönü ortada sürekli dönen ok halkasıyla görünür (saat yönünün tersine dönünce halka aynalanır).
- Özel kart oynanınca ortada kısa, büyük etki yazısı belirir: "7: sıradaki 3 kart çeker", "8: sıra atladı", "10: yön değişti", "Vale: renk seçildi -> Kupa", "As: bir kart daha".
- Masada her zaman açılabilen **Kartlar** rehberi (kart simgeli, madde madde, kapat tuşlu). Deste rozeti (`ortak/deste.js`) kalan çekme destesi kartını gösterir.
- Öğretici 5 adım (renge/sayıya uy, 7 oyna, Vale ile renk seç, desteden çek, eli bitir); sabit dağıtımla gerçek hamle yaptırır, "Geç" her zaman vardır, ana menüdeki "Nasıl oynanır" yeniden açar.

## Doğrulanmalı / bilinen belirsizlikler
- Kaynak tek uygulama; yerel oyun masalarında As'ın etkisi, Vale üstüne Vale ve 7 çekme sırasında Vale kuralı değişebilir. Burada Vale + kart varken atılamaz; kaynaktaki "her kartın üstüne" ifadesi + kart birikmemiş durumlar için uygulandı.
- "2" kartının özel etkisi kaynakta yok: sıradan kart.
- Kilitle biten elde (kimse kart çekemez) çarpan uygulanmaz.
