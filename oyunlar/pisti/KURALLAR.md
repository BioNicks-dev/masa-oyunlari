# Pişti kuralları (uygulanan)

Tüm değişken kurallar `js/mantik.js` içindeki `VARSAYILAN_AYARLAR` nesnesindedir.

1. 52 kartlık deste, 2 oyuncu (insan + bilgisayar).
2. İlk dağıtımda yere 4 kart (en üstteki açık, alttaki 3 kapalı), her oyuncuya 4 kart. Eller bitince desteden 4'er kart daha dağıtılır (yere kart konmaz). (52 = 4 yer + 6 dağıtım x 8 kart).
3. Yerdeki açık kart Vale ise baştan karıştırılıp dağıtılır (`ilkAcikValeYenidenDagit`). **Doğrulanmalı** (bazı yörelerde Vale altına konur / öyle kalır).
4. Her el sırayla bir kart atılır; ilk oynayan dağıtıcının karşısındaki oyuncudur, dağıtıcı her elde (52 kart) değişir. **Doğrulanmalı**.
5. Atılan kart yerdeki üst kartla aynı değerdeyse ya da Vale (J) ise yerdeki tüm kartlar (atılan dahil) alınır. Boş yere atılan Vale yerde kalır.
6. Pişti: yerde tek kart varken aynı değerle almak = 10 puan (`pistiPuan`).
7. Vale ile Vale üstüne pişti = 20 puan (`valeValePistiPuan`). **Doğrulanmalı** (yaygın ama bazı yerlerde 10).
8. Yerde tek (Vale olmayan) kart varken Vale ile almak pişti SAYILMAZ (`valeIleTekKartPisti: false`). **Doğrulanmalı**.
9. Kart puanları: her As 1, her Vale 1, Sinek 2 = 2, Karo 10 = 3. En çok kart alana 3 puan (`cogunlukPuan`); eşitlikte (26-26) kimseye verilmez. **Doğrulanmalı** (eşitlik kuralı).
10. Son kart atılıp eller ve deste bitince yerde kalan kartlar en son kart alan oyuncuya gider ve onun kart sayısına/puanına katılır (pişti sayılmaz).
11. Bir el (52 kart) bitince puanlar toplama eklenir; hedef puana (51/101/151) ulaşan kazanır. İkisi de hedefi aşarsa yüksek olan kazanır; eşitse oyun bir el daha sürer. **Doğrulanmalı**.
12. Pişti puanı, el bitiminde kart puanlarıyla birlikte toplam eklenir (anında değil).
13. Yerdeki kapalı kartlar yalnız alınınca açılır; bot bunları görmez (Usta bot, çıkan/görülen kartları sayar).

## Revizyon eklemeleri
14. **Canlı puan**: her oyuncunun kutusunda el boyunca toplanan kart puanı + pişti puanı görünür (`canliPuan`). Kart toplanınca "+N" uçan yazı çıkar (`olayPuani`). "En çok kart" +3 yalnız el sonunda eklenir; kutuda "Kartlar: N" ayrıca görünür. Puanlar: As 1, Vale 1, Sinek 2 = 2, Karo 10 = 3, en çok kart +3, pişti 10, tek Vale üstüne Vale pişti 20, diğer kartlar 0.
15. El sonu tablosu madde madde: toplanan kart, As, Vale, Sinek 2, Karo 10, en çok kart, pişti, bu el, genel.
16. Varyant seçimleri (değişmedi): eşit kart sayısında +3 verilmez; tek Vale olmayan karta Vale ile alma pişti değil; açık Vale ise yeniden dağıtım.
17. Öğretici (4 adım, sabit dağıtım `js/ogr_sahne.js`): 1) eller ve yığın, 2) aynı sayıyla al, 3) Vale hepsini alır, 4) tek kartı aynısıyla al = pişti +10. Gerçek hamle yaptırılır, "Geç" her zaman var, ilk oyunda otomatik; "Nasıl oynanır" yeniden açar. "Kurallar" sayfası madde madde + puan tablosu.
