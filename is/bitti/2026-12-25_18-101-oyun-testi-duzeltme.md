durum: bitti
oncelik: yuksek
uygun: kod
kaynak: Antigravity 101 oyun testi (PR #21, 25 Ara): yatay telefonda "Open 59/101" yazısı ve ikinci per sırası kesiliyor, öğreticinin 3. ve 5. adımı yanlış yeri kapatıyor, sıra şeridi kısa, skor tablosunda "You" bölünüyor.
onaylayan: Claude 25.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/okey101/oyun-testi-sonra/*.png
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; geçici betikler yalnız `/tmp/opencode/` altına.
- Önce kodu yaz; görüntüyü en son al.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Aşağıdaki fark tarayıcıda 8 ekranda denendi. Aynen uygula, yeniden tasarlama. `style.css` satırları dosyanın SONUNA eklenir.

```diff
diff --git a/oyunlar/okey101/js/egitim.js b/oyunlar/okey101/js/egitim.js
index debcdc9..fff061e 100644
--- a/oyunlar/okey101/js/egitim.js
+++ b/oyunlar/okey101/js/egitim.js
@@ -54,7 +54,7 @@ export const SOZLUK = {
 export const ADIMLAR = [
   { id: 'istaka', metin: 'istaka', hedef: '#istaka', bekle: 'devam' },
   { id: 'gosterge', metin: 'gosterge', hedef: '#gostergeBuyuk', bekle: 'devam' },
-  { id: 'cek', metin: 'cek', hedef: ['#deste', '#pile3'], bekle: { olay: 'cekti' }, yerlesim: 'ust' },
+  { id: 'cek', metin: 'cek', hedef: ['#deste', '#desteRozet'], kacin: ['#pile3', '#siraSerit'], bekle: { olay: 'cekti' }, yerlesim: 'alt' },
   { id: 'at', metin: 'at', hedef: ['#atikBolge', '#bAt'], bekle: 'devam', yerlesim: 'ust' },
-  { id: 'bitir', metin: 'bitir', hedef: ['#istaka', '#bAc', '#bPer'], bekle: { olay: 'acildi' }, yerlesim: 'ust' },
+  { id: 'bitir', metin: 'bitir', hedef: ['#istaka', '#bAc', '#bPer'], kacin: '#siraSerit', bekle: { olay: 'acildi' }, yerlesim: 'ust' },
 ];
diff --git a/oyunlar/okey101/js/main.js b/oyunlar/okey101/js/main.js
index f1595cc..45278b6 100644
--- a/oyunlar/okey101/js/main.js
+++ b/oyunlar/okey101/js/main.js
@@ -173,13 +173,14 @@ function ortaUyarla() {
 /** Masadaki perlerin mini taş boyu: panele sığacak en büyük boy. */
 function meldBoyutla() {
   const p = $('#acikPerler'); if (!p || !oyun || !oyun.el) return;
-  const W = p.clientWidth - 12, H = p.clientHeight - 12;
+  const siki = $('#masa').classList.contains('yan-dugme');   // yatay telefon: dar boşluklarla iki sıra sığar
+  const W = p.clientWidth - 12, H = p.clientHeight - (siki ? 2 : 12);
   const sayilar = oyun.el.masa.map((m) => m.siralama.length);
   let secilen = 12;
   for (let mw = 30; mw >= 12; mw -= 1) {
-    const gh = mw * 1.38 + 10, gap = 8; let satir = 1, x = 0;
+    const gh = mw * 1.38 + (siki ? 4 : 10), gap = 8; let satir = 1, x = 0;
     for (const n of sayilar) { const gw = n * (mw + 1) + 8; if (x > 0 && x + gw > W) { satir++; x = 0; } x += gw + gap; }
-    if (satir * (gh + 6) <= H || !sayilar.length) { secilen = mw; break; }
+    if (satir * (gh + (siki ? 2 : 6)) <= H || !sayilar.length) { secilen = mw; break; }
   }
   p.style.setProperty('--mw', secilen + 'px');
 }
diff --git a/oyunlar/okey101/style.css b/oyunlar/okey101/style.css
index 1c3d9cc..63e244e 100644
--- a/oyunlar/okey101/style.css
+++ b/oyunlar/okey101/style.css
@@ -267,3 +267,11 @@
 #uygulama.gorunum-25d #masa.yan-dugme .dugme-sira .kucuk-dugme { min-height: 30px; padding: 2px 6px; }
 #uygulama.gorunum-25d #masa.yan-dugme .deste-rozet-yer .deste-rozet { font-size: 14px; min-height: 30px; padding: 2px 8px 2px 6px; gap: 4px; }
 #uygulama.gorunum-25d #masa.yan-dugme .deste-rozet-yer .deste-rozet svg { width: 18px; height: 21px; }
+#uygulama.gorunum-25d #masa.yan-dugme #bAc { font-size: 14px; padding: 2px; }
+#uygulama.gorunum-25d #masa.yan-dugme .acik-perler { gap: 2px 8px; padding: 1px 6px; }
+#uygulama.gorunum-25d .acik-perler { overflow-y: auto; }
+#uygulama.gorunum-25d #masa.yan-dugme #ipucuSay { margin-top: 3px; }
+#uygulama.gorunum-25d #masa.yan-dugme .per-grup { padding: 1px 3px; border-bottom-width: 2px; }
+#uygulama.gorunum-25d .sira-serit { max-width: 100%; }
+#uygulama.gorunum-25d .skor-tablo th { word-break: normal; }
+#uygulama.gorunum-25d .skor-tablo td:first-child { white-space: nowrap; }
```

## Dokunma
Yalnız `oyunlar/okey101/js/egitim.js`, `oyunlar/okey101/js/main.js`, `oyunlar/okey101/style.css`. Diğer oyunlar, `ortak/` ve `okey-motoru/` değişmez.

## Bitti sayılır eğer
- Fark üç dosyada aynen var, tüm testler geçiyor.
- 844x390 (İngilizce) ve 390x844 görüntüleri `oyunlar/ekran-goruntuleri/okey101/oyun-testi-sonra/` altında.
- "Sonuç" bölümü yazıldı, `durum: bitti`.

## Sonuç
- Hedefteki fark üç dosyaya aynen uygulandı: `oyunlar/okey101/js/egitim.js` (`cek` ve `bitir` adımlarına `kacin`, `cek` için `yerlesim: 'alt'`, hedef `#desteRozet`), `oyunlar/okey101/js/main.js` (`meldBoyutla` yatay telefonda `yan-dugme` sıkı ölçüleri), `oyunlar/okey101/style.css` (8 kural dosya sonuna eklendi).
- `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')` → 457 test, 457 pass, 0 fail (84.7 sn).
- Kanıt görüntüleri `oyunlar/ekran-goruntuleri/okey101/oyun-testi-sonra/`: `oyun_844x390_en.png` (iki sıra per, `Open 71/101` tam, sıra şeridi tam), `skor_844x390_en.png` (`You` bölünmeden), `ogretici_3_844x390_en.png` ve `ogretici_5_844x390_en.png` (3. ve 5. adım balonu hedefi/şeridi kapatmıyor), `oyun_390x844.png` ve `skor_390x844.png`. Ayrıca `ogretici_1_844x390_en.png`.
- Ajan: opencode/deepseek-v4.1-flash-free; commit/push yapılmadı.


## Kontrol (gemini-4-hydrogen): GECTI
- egitim.js cek adimi: #deste ve #desteRozet hedef, #pile3 ve #siraSerit kacinma: tamam — ogretici_3_844x390_en.png'de sari vurgu deste ve Tiles: 18 rozetinde; ipucu kutusu #pile3 ve #siraSerit ile cakismiyor
- egitim.js bitir adimi: #siraSerit kacinma ve ust yerlesim: tamam — ogretici_5_844x390_en.png'de Step 5/5 kutusu ustte konumlanmis ve 'Now discard a tile' seridini kapatmiyor
- yan-dugme modunda acik per boyutlandirma (meldBoyutla, .acik-perler, .per-grup): tamam — oyun_844x390_en.png'de masadaki 6 per ince padding/alt cizgi ve dar bosluklarla tek siraya sigmis
- .acik-perler { overflow-y: auto; }: gorulmuyor — Ekran goruntulerinde dikey kaydirma gerektirecek kadar cok per satiri yok
- yan-dugme modunda #bAc { font-size: 14px; padding: 2px; }: tamam — ogretici_5 ve oyun_844x390_en.png'de 'Open 0/101' ve 'Open 71/101' dugmesi kucuk puntoyla tek satira sigmis
- yan-dugme modunda #ipucuSay { margin-top: 3px; }: tamam — Yatay gorunumlerde sag ustteki ampul uzerindeki '3' rozeti dikeye (oyun_390x844) gore biraz daha asagida duruyor
- .sira-serit { max-width: 100%; }: tamam — oyun_390x844.png ve yatay ekranlarda sira seridi tam genislikte duzgun gorunuyor
- .skor-tablo th { word-break: normal; }: tamam — skor_390x844.png'de 'Ace Walter', 'Uncle Joe', 'Grandma Rose' basliklari kelime ortasindan bolunmeden satir atliyor
- .skor-tablo td:first-child { white-space: nowrap; }: tamam — skor_390x844.png ve skor_844x390_en.png'de 'Total' hucre yazisi tek satirda
