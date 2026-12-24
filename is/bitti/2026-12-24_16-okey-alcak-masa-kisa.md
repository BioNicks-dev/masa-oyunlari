durum: bitti
oncelik: yuksek
uygun: kod
kaynak: Playgama kalite testi, okey-1.0.1 (24 Ara): yatay telefonda atılan taşlar 18 px, dikey telefonda atık sayacı "Indicator" yazısını, taş sayısı puanı kapatıyor. (İş 14'ün kısa hâli; 14 iki kez süreye takıldı, metnindeki fark yanlış sürümden alınmıştı.)
onaylayan: Claude 24.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/duz-okey/alcak-masa/*.png
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; geçici betikler yalnız `/tmp/opencode/` altına.
- Önce 1, 2, 3'ü yaz; görüntüyü en son al.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Değişiklik tarayıcıda denendi. Aynen uygula, yeniden tasarlama.

1. `oyunlar/duz-okey/js/main.js`, `ortaUyarla()` içinde `let ctw = yanlama ? ...` ile başlayan TEK satırın yerine şu üç satırı koy:
```js
  const tekSira = yanlama && h < 150 && w > 420;   // alçak masa: atıklar iki yanda yan yana, taşlar okunur boyda kalır
  orta.classList.toggle('tek-sira', tekSira);
  let ctw = tekSira ? Math.min((h - 22) / 1.38, (w - 330) / 4 - 12, 46) : yanlama ? Math.min((h - 34) / 2.76, (h - 56) / 1.38, (w - 40) / 6, 52) : Math.min((w - 36) / 3.3, (h - 118) / 4.3, 52);
```
2. `oyunlar/duz-okey/style.css` dosyasının SONUNA ekle:
```css
/* Alçak masa (yatay telefon): atılan dört taş tek sırada, okunur boyda */
#uygulama.gorunum-25d .orta.tek-sira { grid-template-columns: auto auto minmax(0, 1fr) auto auto; grid-template-rows: minmax(0, 1fr); column-gap: 8px; }
#uygulama.gorunum-25d .orta.tek-sira .atik-yer { align-self: center; justify-self: center; }
#uygulama.gorunum-25d .orta.tek-sira .atik-yer.a2 { grid-area: 1 / 1; }
#uygulama.gorunum-25d .orta.tek-sira .atik-yer.a3 { grid-area: 1 / 2; }
#uygulama.gorunum-25d .orta.tek-sira .deste-grup { grid-area: 1 / 3; }
#uygulama.gorunum-25d .orta.tek-sira .atik-yer.a0 { grid-area: 1 / 4; }
#uygulama.gorunum-25d .orta.tek-sira .atik-yer.a1 { grid-area: 1 / 5; }
#uygulama.gorunum-25d .orta.tek-sira .atik-bolge { height: calc(var(--tw) * 1.38 + 10px); }
#uygulama.gorunum-25d .orta.tek-sira .atik-say { top: -4px; }
/* Dikey masa: alttaki atık sayacı gösterge yazısına değil, aşağı taşar */
#uygulama.gorunum-25d .orta:not(.yanlama) .atik-yer.a0 .atik-say,
#uygulama.gorunum-25d .orta:not(.yanlama) .atik-yer.a3 .atik-say { top: auto; bottom: -6px; }
@media (max-width: 460px) and (max-aspect-ratio: 6/5) {
  #uygulama.gorunum-25d .plaka-serit .plaka-kap .alt { right: -6px; bottom: -12px; }
}
```
3. `oyunlar/duz-okey/test/gorunum-25d.test.js`'e küçük bir test: `main.js` `tek-sira` sınıfını kuruyor, `style.css`'te `.orta.tek-sira` ve alttaki sayaç kuralı var.

## Dokunma
- Başka hiçbir dosya; `okey-ortak.css`, `js/motor/*`, 101 ve kart oyunları. Oyun kuralı, `id`, `data-*`.

## Bitti sayılır, eğer
- 5 oyunun tüm testleri geçiyor.
- Görüntüler `oyunlar/ekran-goruntuleri/duz-okey/alcak-masa/`: 844x390, 667x375 ve 390x844'te en az 2 tur oynanmış masa.

## Sonuç
- `oyunlar/duz-okey/js/main.js` `ortaUyarla()`: `tek-sira` sınıfı ve üç satırlık `ctw` hesabı istendiği gibi uygulandı.
- `oyunlar/duz-okey/style.css` sonuna alçak masa tek sıra kuralları, dikey atık sayacı `bottom: -6px` kuralı ve dar dikey plaka rozet kuralı eklendi.
- `oyunlar/duz-okey/test/gorunum-25d.test.js` içine `tek-sira` sınıfı, `.orta.tek-sira` ve dikey atık sayacı için test eklendi.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')` → 456 test, 456 geçti, 0 kaldı.
- Kanıt görüntüleri: `oyunlar/ekran-goruntuleri/duz-okey/alcak-masa/844x390.png`, `667x375.png`, `390x844.png`. Üçünde de 2 el bitirilip 3. elde 2 tur oynandı (atiklar 1,0,1,1); 844x390 ve 667x375'te atılan taşlar tek sırada okunur boyda, 390x844'te alt atık sayaçları gösterge yazısına binmiyor.


## Kontrol (gemini-4-hydrogen): GECTI
- Alçak yatay masada tek-sira düzeni ve okunur taş boyutu (main.js & style.css): tamam — 667x375 ve 844x390 görüntülerinde 4 atık deste grubunun iki yanında (2 solda, 2 sağda) tek sırada ve okunur boyutta, sayaçlar üstte görünüyor.
- Dikey masada alttaki atık sayacı ve dar ekran plaka rozet konumu (style.css): tamam — 390x844 görüntüsünde alttaki atık sayaçları (3 ve 2) altta yer alıyor ve plaka '14' rozetleri sağ altta aşağı taşacak şekilde konumlanmış.
- oyunlar/duz-okey/test/gorunum-25d.test.js test eklemesi: gorulmuyor — Test dosyası içeriği ekran görüntülerinden doğrulanamaz.
