durum: iptal (yerine 16)
deneme: 2
oncelik: yuksek
uygun: kod
kaynak: Playgama kalite testi, okey-1.0.1 (24 Ara): yatay telefonda atılan taşlar 18 px, dikey telefonda atık sayacı "Indicator" yazısını, taş sayısı puanı kapatıyor
onaylayan: Claude 24.12 (kullanıcı son görünüm kararını Claude'a bıraktı)
claude-denetimi: bekliyor
kanit: oyunlar/ekran-goruntuleri/duz-okey/alcak-masa/*.png
---
## Çalışma kuralı (uymayan tur yarıda kesiliyor)
- Hep depo kökünde kal, `cd` kullanma; depo dışına çıkan komut (`cd /tmp`, `cd ../x`) reddediliyor ve tur bitiyor. Geçici betikler yalnız `/tmp/opencode/` altına.
- Testler: `node --test $(find oyunlar -name '*.test.js' -not -path '*/node_modules/*')`.
- "Sonuç" bölümü ve `durum: bitti` yazılmadan iş bitmez.

## Hedef
Aşağıdaki değişiklik tarayıcıda denendi (320x568, 360x640, 390x844, 640x640, 667x375, 768x1024, 844x390, 1280x720; hata yok). Aynen uygula, yeniden tasarlama.

1. `oyunlar/duz-okey/js/main.js` → `ortaUyarla()`:
```diff
@@ -1,8 +1,8 @@
-import { yeniOyun, elBaslat, gorunum, cek, at, bitisTasi, sonrakiEl, yer, gostergeGosterebilir, gostergeGoster } from './mantik.js';
+import { yeniOyun, elBaslat, gorunum, cek, at, bitisTasi, sonrakiEl, yer, gostergeGosterebilir, gostergeGoster, macKaydi, macGecerli, macSurdur, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } from './mantik.js';
 import { botCek, botAt, ipucuHamle } from './bot.js';
 import { tasEl, perTasEl, IKON, modalAc, modalKapat, konfeti, yerlesimHesapla, IstakaUI, bekle, $, dokunmatikMi } from './motor/arayuz.js';
 import * as MS from './motor/masa.js';
-import { yeniIstaka, ekle, cikar, araya, tasi, gruplar, diz, yenidenBoyutla } from './motor/istaka.js';
+import { yeniIstaka, ekle, ekleSaga, cikar, araya, tasi, gruplar, diz, yenidenBoyutla } from './motor/istaka.js';
 import { bolumle, ciftlerMi, perCoz, SEC_DUZ } from './motor/per.js';
 import { platform } from './platform.js';
 import { ses, muzikAyarla, muzikDuraklat } from './okey_ses.js';
@@ -19,11 +19,53 @@
 let kayit = { ayar: { zorluk: 'normal', ses: true, muzik: true, hizliDagitim: false, dil: null }, istatistik: { oynanan: 0, kazanilan: 0 }, ipucu: 3 };
 let oyun = null, oyunId = 0, bekleyen = null, secili = null, ist = yeniIstaka(11, 2), duraklatildi = false, ipucuTas = null, ipucuKaynak = null, ipucuGost = false;
 let rackUI = null, rozet = null, dagitiliyor = false, og = null, egitimde = false;
+let parlayanYuva = null, parlayanZaman = null;
+let geriAlHazir = false, geriAlKaydedildi = false, geriAlIsliyor = false, geriAlBeklemeZaman = null;
 const OW = { ust: 20, yan: 22, altUst: 200, altYan: 200 };
+const ATIK_ACILARI = new Map();
+const dusmeAcisi = () => ((Math.random() * 8) - 4).toFixed(2) + 'deg';
+const atikHedefi = (hedef) => !!hedef && (hedef.id === 'atikBolge' || /^pile[123]$/.test(hedef.id));
 const KISILER = { kolay: 'ayse', normal: 'mehmet', usta: 'riza' };
 const SIRA_KISI = ['ayse', 'mehmet', 'riza'];
 const sakla = () => platform.kaydet(ANAHTAR, kayit);
 
+/* ---------- Geri al (reklam ödülü) ---------- */
+function geriAlDugmeCiz() {
+  const b = $('#bGeriAl'); if (!b) return;
+  const e = oyun && oyun.el;
+  const goster = !HIZLI && !!platform.odulluDestek && !egitimde && !oyun?.bitti && !!e && !e.bitti
+    && e.sira === 0 && e.asama === 'cek' && geriAlHazir && geriAlinabilir(oyun) && $('#modal').hidden;
+  b.hidden = !goster; b.disabled = geriAlIsliyor || platform.odulluBeklemeKaldi() > 0;
+  b.textContent = t('geriAlDugme');
+  $('#masa')?.classList.toggle('geri-acik', goster);
+}
+function geriAlBeklemeKur(ms) {
+  if (geriAlBeklemeZaman) clearTimeout(geriAlBeklemeZaman);
+  geriAlBeklemeZaman = setTimeout(() => { geriAlBeklemeZaman = null; geriAlDugmeCiz(); }, ms);
+}
+async function geriAlTikla() {
+  if (geriAlIsliyor || platform.odulluBeklemeKaldi() > 0 || !geriAlHazir || !oyun || !geriAlinabilir(oyun)) return;
+  const id = oyunId;
+  geriAlIsliyor = true; geriAlDugmeCiz();
+  platform.oyuncuSirasi(false);   // oyuncunun başlattığı ödüllü reklam; sıra koruması reklamı engellemesin
+  let ok = false;
+  try { ok = await platform.odulluReklam(); } catch { ok = false; }
+  if (ok && id === oyunId && geriAl(oyun, true)) {
+    geriAlHazir = false; geriAlKaydedildi = false;
+    const r = bekleyen && bekleyen.res; bekleyen = null;
+    secili = null; ipucuTas = null; ipucuKaynak = null; ipucuGost = false;
+    elHazirla();
+    if (r) r(null);
+  } else if (id === oyunId) {
+    platform.oyuncuSirasi(true);
+    if (!ok && platform.odulluSonuc() === 'yok') {
+      reklamYokGoster();
+      geriAlBeklemeKur(platform.odulluBeklemeKaldi());
+    }
+  }
+  geriAlIsliyor = false; geriAlDugmeCiz();
+}
+
 /** Koltuk 1 sağ, 2 karşı, 3 sol. Seçilen zorluğun kişisi karşıda oturur. */
 function koltukKisi(s) {
   const secilen = SIRA_KISI.indexOf(KISILER[kayit.ayar.zorluk]);
@@ -34,7 +76,11 @@
 
 /* ---------- Ekranlar ---------- */
 function ekran(adi) { document.querySelectorAll('.ekran').forEach((e) => e.classList.toggle('acik', e.id === adi)); if (adi === 'masa') yerlesim(); }
-function anaCiz() { $('#istatistik').textContent = t('istatistik', kayit.istatistik.oynanan, kayit.istatistik.kazanilan); }
+function anaCiz() {
+  $('#istatistik').textContent = t('istatistik', kayit.istatistik.oynanan, kayit.istatistik.kazanilan);
+  const b = $('#bOyna');
+  if (b) { b.dataset.i = kayit.mac ? 'devamEt' : 'play'; b.textContent = t(b.dataset.i); }   // yarım kalan maç varsa düğme 'Devam'
+}
 function ayarCiz() {
   document.querySelectorAll('.segment').forEach((g) => {
     const k = g.dataset.ayar, v = k === 'dil' ? dil.kod : String(kayit.ayar[k]);
@@ -48,6 +94,7 @@
     else {
       kayit.ayar[k] = ['ses', 'muzik', 'hizliDagitim'].includes(k) ? v === 'true' : v;
       ses.ayarla(kayit.ayar.ses); muzikAyarla(kayit.ayar.muzik);
+      if (k === 'zorluk' && kayit.mac) { kayit.mac = null; anaCiz(); }   // kural değişti: eski maç sürmez
     }
     ses.tikla(); ayarCiz(); sakla();
   }));
@@ -77,9 +124,9 @@
   const kok = $('#uygulama'), W = kok.clientWidth, H = kok.clientHeight, masa = $('#masa');
   const yanDugme = H < 460 && W > H * 1.3;             // telefon yatay: düğmeler ıstakanın yanında
   const { sut, satir, tw } = yerlesimHesapla(W, H, MIN_YUVA, yanDugme ? 200 : 0, [2]);
-  const yan = (H < 430 || W < 380) ? 34 : (W <= H * 1.15 && H < 700) ? 52 : H < 460 ? 70 : W > H * 1.15 ? 112 : W < 400 ? 76 : 92;
+  const yan = (H < 430 || W < 380) ? 34 : (W <= H * 1.15 && H < 700) ? 52 : H < 460 ? 70 : W > H * 1.15 ? 112 : W < 400 ? 76 : 112;
   masa.style.setProperty('--tw', tw + 'px'); masa.style.setProperty('--yan', yan + 'px');
-  const minik = H < 430 || W < 380, sirali = minik || W < H * 0.8 || (W <= H * 1.15 && H < 700);   // sirali: rakip plakaları üst şeritte
+  const minik = H < 430 || W < 380, sirali = minik || W < H * 0.8 || (W <= H * 1.15 && W <= 900);   // sirali: rakip plakaları üst şeritte
   masa.classList.toggle('yan-dugme', yanDugme); masa.classList.toggle('minik', minik); masa.classList.toggle('sirali', sirali); MS.plakalariYerlestir(sirali);
   if (ist.sut !== sut || ist.satir !== satir) yenidenBoyutla(ist, sut, satir);
   const alan = $('#masaAlan');
@@ -104,7 +151,9 @@
   const h = orta.clientHeight, w = orta.clientWidth;
   const yanlama = $('#masa').classList.contains('minik') || w > h * 1.15 || h < 250;   // deste grubu ortada dikey sütun; atıklar iki yanda
   orta.classList.toggle('yanlama', yanlama);
-  let ctw = yanlama ? Math.min((h - 34) / 2.76, (h - 56) / 1.38, (w - 40) / 6, 52) : Math.min((w - 36) / 3.3, (h - 100) / 4.3, 52);
+  const tekSira = yanlama && h < 150 && w > 420;   // alçak masa: atıklar iki yanda yan yana, taşlar okunur boyda kalır
+  orta.classList.toggle('tek-sira', tekSira);
+  let ctw = tekSira ? Math.min((h - 22) / 1.38, (w - 330) / 4 - 12, 46) : yanlama ? Math.min((h - 34) / 2.76, (h - 56) / 1.38, (w - 40) / 6, 52) : Math.min((w - 36) / 3.3, (h - 118) / 4.3, 52);
   ctw = Math.max(14, Math.floor(ctw));
   // yanlama kipinde orta sütun tüm yüksekliği kullanır: deste ve gösterge atık taşlarından büyük olabilir
   const dtw = yanlama ? Math.max(ctw, Math.floor(Math.min((h - 18) / 1.38, 46))) : ctw;
@@ -117,7 +166,7 @@
 /* ---------- Çizim ---------- */
 function plakaCiz(s) {
   const e = oyun.el, sayi = dagitiliyor ? 0 : e.eller[s].length;
-  MS.kutuYaz($('#kutu' + s), { ad: ad(s), avatar: s === 0 ? 'sen' : koltukKisi(s), skor: oyun.skor[s], say: sayi, sirada: e.sira === s && !e.bitti,
+  MS.kutuYaz($('#kutu' + s), { ad: ad(s), plaka: true, avatar: s === 0 ? 'sen' : koltukKisi(s), skor: oyun.skor[s], say: sayi, sirada: e.sira === s && !e.bitti,
     dagitici: oyun.dagitici === s, skorEtiket: t('puanEt'), tasEtiket: t('tasEt'), daEtiket: t('dagiticiEt') });
 }
 function elleriCiz() {
@@ -138,11 +187,20 @@
   else $('#gostergeBuyuk').innerHTML = '';
   $('#ipucuSay').textContent = kayit.ipucu; $('#bIpucu').classList.toggle('kapali', kayit.ipucu <= 0 || egitimde);
   $('#istaka').classList.toggle('sirada', e.sira === 0 && !e.bitti);
+  geriAlDugmeCiz();
 }
 function pileCiz() {
   if (!oyun || !oyun.el) return;
   const e = oyun.el;
   MS.atiklariCiz(e, e.okey, { alinabilir: !!(bekleyen && bekleyen.tur === 'cek' && cekIzni('atik')), ipucu: ipucuKaynak === 'atik' });
+  for (let s = 0; s < 4; s++) {
+    const a = e.atik[s]; if (!a.length) continue;
+    const id = a[a.length - 1];
+    if (!ATIK_ACILARI.has(id)) ATIK_ACILARI.set(id, dusmeAcisi());
+    const aci = ATIK_ACILARI.get(id);
+    const kap = $(s === 0 ? '#atikBolge' : '#pile' + s), tas = kap && kap.querySelector('.tas');
+    if (tas) { tas.style.setProperty('--drop-rot', aci); tas.classList.add('yerles'); }
+  }
 }
 function desteCiz() {
   if (!oyun || !oyun.el) return;
@@ -161,8 +219,19 @@
   const sec = { vurgu, isaret: oyun && oyun.el && !dagitiliyor ? isaretler() : new Map() };
   rackUI._sec = sec; rackUI.sec(secili);
   rackUI.ciz(ist, okey, sec);
+  if (parlayanYuva !== null) rackUI.kap.querySelector(`.yuva[data-yuva="${parlayanYuva}"]`)?.classList.add('parla');
   dugmeDurumu();
 }
+/** Yeni çekilen taşın yuvasını kısa süre parlatır. */
+function yuvaParla(i) {
+  if (i == null || i < 0 || !rackUI) return;
+  parlayanYuva = i; clearTimeout(parlayanZaman);
+  rackCiz();
+  parlayanZaman = setTimeout(() => {
+    const eski = parlayanYuva; parlayanYuva = null;
+    rackUI?.kap.querySelector(`.yuva[data-yuva="${eski}"]`)?.classList.remove('parla');
+  }, 700);
+}
 function dugmeDurumu() {
   const atabilir = !!bekleyen && bekleyen.tur === 'at';
   $('#bAt').disabled = !(atabilir && secili !== null);
@@ -173,12 +242,40 @@
   $('#atikBolge').classList.toggle('hazir', atabilir && secili !== null);
   ['#bRenk', '#bSayi', '#bPer', '#bCift'].forEach((s) => { $(s).disabled = !(oyun && oyun.el) || dagitiliyor; });
 }
-let seritAnahtar = null;
+let seritAnahtar = null, reklamYokZaman = 0, reklamYokBekleyen = null, reklamYokOnceki = null;
 function seritYenile() { if (seritAnahtar) $('#siraSerit').textContent = t(seritAnahtar[0], ...seritAnahtar.slice(1)); }
-function seritK(...a) { seritAnahtar = a.length ? a : null; $('#siraSerit').textContent = a.length ? t(a[0], ...a.slice(1)) : ''; }
+function seritK(...a) {
+  if (Date.now() < reklamYokZaman) { reklamYokBekleyen = a; return; }
+  seritAnahtar = a.length ? a : null;
+  $('#siraSerit').textContent = a.length ? t(a[0], ...a.slice(1)) : '';
+}
+function reklamYokGoster() {
+  if (Date.now() >= reklamYokZaman && $('#siraSerit').textContent !== t('reklamYok')) {
+    reklamYokOnceki = seritAnahtar; reklamYokBekleyen = null;
+  }
+  reklamYokZaman = Date.now() + 2500;
+  seritAnahtar = ['reklamYok']; $('#siraSerit').textContent = t('reklamYok');
+  setTimeout(() => {
+    if (Date.now() < reklamYokZaman) return;
+    if ($('#siraSerit').textContent !== t('reklamYok')) return;
+    if (reklamYokBekleyen) { const a = reklamYokBekleyen; reklamYokBekleyen = null; seritK(...a); }
+    else {
+      seritAnahtar = reklamYokOnceki;
+      $('#siraSerit').textContent = seritAnahtar ? t(seritAnahtar[0], ...seritAnahtar.slice(1)) : '';
+    }
+    reklamYokOnceki = null;
+  }, 2500);
+}
 
 /* ---------- Animasyon ---------- */
-const ucur = (id, kaynak, hedef, ms) => (HIZLI ? Promise.resolve() : MS.ucur(id, kaynak, hedef, ms, oyun.el.okey));
+const ucur = (id, kaynak, hedef, ms) => {
+  if (HIZLI) return Promise.resolve();
+  if (id !== null && atikHedefi(hedef)) {
+    if (!ATIK_ACILARI.has(id)) ATIK_ACILARI.set(id, dusmeAcisi());
+    return MS.ucur(id, kaynak, hedef, ms, oyun.el.okey, undefined, { aci: ATIK_ACILARI.get(id) });
+  }
+  return MS.ucur(id, kaynak, hedef, ms, oyun.el.okey);
+};
 function buyukYazi(m, alt) {
   const e = $('#buyukYazi'); e.innerHTML = m + (alt ? `<small>${alt}</small>` : '');
   e.classList.remove('goster'); void e.offsetWidth; e.classList.add('goster');
@@ -212,7 +309,10 @@
 }
 function mesaj(m) {
   document.querySelectorAll('.mesaj').forEach((x) => x.remove());
-  const d = document.createElement('div'); d.className = 'mesaj'; d.textContent = m; $('#masa').appendChild(d);
+  const d = document.createElement('div'); d.className = 'mesaj'; d.textContent = m;
+  const balon = document.querySelector('.ogr-balon');
+  if (balon) { balon.appendChild(d); if (og && og.aktif) og.yenile(); }
+  else $('#masa').appendChild(d);
   setTimeout(() => d.remove(), 2200);
 }
 function gostergeGosterIslem(p) {
@@ -228,11 +328,13 @@
     seritK(egitimde && EG.ikinciTur(e) ? 'sirada1d' : 'sirada1'); bilgiCiz();
     const kaynak = await bekleAksiyon('cek');
     if (!oyun || oyun.el !== e) return;
+    if (!egitimde && !HIZLI) { geriAlKaydet(oyun); geriAlKaydedildi = true; geriAlHazir = false; geriAlDugmeCiz(); }
     const kay = kaynak === 'atik' ? $('#pile3') : $('#deste');
     const r = cek(oyun, kaynak);
     ses.cek();
     await ucur(kaynak === 'atik' ? r.tas : null, kay, $('#istaka'), 300);
-    ekle(ist, r.tas); secili = null; pileCiz(); desteCiz(); rackCiz(); bilgiCiz();
+    const yuva = ekleSaga(ist, r.tas);
+    secili = null; pileCiz(); desteCiz(); bilgiCiz(); yuvaParla(yuva);
     if (og) og.bildir('cekti');
   }
   seritK(egitimde ? 'sirada2e' : 'sirada2'); bilgiCiz();
@@ -247,6 +349,8 @@
   if (og) { og.bildir('atti'); if (olay.bitti) og.bildir('bitti'); }
   await ucur(id, baslangic || $('#istaka'), $('#atikBolge'), 240);   // ıstakadaki taşın yerinden atık yere uç
   pileCiz(); desteCiz(); bilgiCiz();
+  if (geriAlKaydedildi && !oyun.bitti && !e.bitti) geriAlHazir = true;
+  geriAlDugmeCiz();
   return olay;
 }
 async function botTur(s) {
@@ -295,18 +399,19 @@
   $('#istaka').style.visibility = ''; rackCiz(); pileCiz();
 }
 async function elOyna(id, ilk) {
+  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false;
   const e = egitimde ? oyun.el : (ilk ? elBaslat(oyun) : sonrakiEl(oyun));
   elHazirla(); seritK();
   window.__okey = { oyun, durum: () => ({ elNo: oyun.elNo, bitti: oyun.bitti }) };
   if (!egitimde) { await dagitimGoster(); if (id !== oyunId) return null; ses.dagit(); }
   await gecikme(400);
-  while (!e.bitti && id === oyunId) {
-    const s = e.sira;
+  while (!oyun.el.bitti && id === oyunId) {
+    const s = oyun.el.sira;
     if (s === 0) await insanTur(); else await botTur(s);
     if (id !== oyunId) return null;
     await beklePause();
   }
-  return e;
+  return oyun.el;
 }
 
 /* ---------- El sonu ---------- */
@@ -340,6 +445,7 @@
   return m;
 }
 async function elSonuModal() {
+  geriAlHazir = false; geriAlDugmeCiz();
   const e = oyun.el, r = e.sonuc, sonOyun = oyun.bitti;
   const dizi = r.tur === 'bitis' ? kazananDizi(r.kazanan) : '';
   const maddeler = '<ul class="ozet">' + ozetMaddeleri().map((x) => '<li>' + x + '</li>').join('') + '</ul>';
@@ -348,11 +454,18 @@
   const bekle2 = new Promise((x) => { res = x; });
   const kutu = modalAc(`${IKON.yildiz}<h2>${t('elBitti')}</h2>${dizi}${maddeler}
     <button class="dugme" id="bDevam" disabled>${sonOyun ? t('sonuc') : t('devam')}</button>
-    <button class="dugme ikincil" id="bOdul" ${sonOyun || !platform.odulluDestek ? 'hidden' : ''}>${t('reklamIzle')}</button>`, devam);
-  const d = kutu.querySelector('#bDevam'), odul = kutu.querySelector('#bOdul');
+    <button class="dugme ikincil" id="bOdul" ${sonOyun || !platform.odulluDestek ? 'hidden' : ''}>${t('reklamIzle')}</button>
+    <p class="not" id="bOdulNot" hidden></p>`, devam);
+  const d = kutu.querySelector('#bDevam'), odul = kutu.querySelector('#bOdul'), not = kutu.querySelector('#bOdulNot');
+  const kalan = platform.odulluBeklemeKaldi();
+  if (kalan > 0) { odul.disabled = true; setTimeout(() => { if (odul.isConnected) odul.disabled = false; }, kalan); }
   odul.onclick = async () => {
     odul.disabled = true;
-    if (await platform.odulluReklam()) { kayit.ipucu += 3; sakla(); odul.textContent = t('reklamOdul'); bilgiCiz(); } else odul.disabled = false;
+    if (await platform.odulluReklam()) { kayit.ipucu += 3; sakla(); odul.textContent = t('reklamOdul'); bilgiCiz(); }
+    else if (platform.odulluSonuc() === 'yok') {
+      reklamYokGoster(); not.hidden = false; not.textContent = t('reklamYok');
+      setTimeout(() => { if (odul.isConnected) odul.disabled = false; }, platform.odulluBeklemeKaldi());
+    } else odul.disabled = false;
   };
   d.onclick = devam;
   if (OTO_MODAL) { devam(); return; }
@@ -408,16 +521,22 @@
   await gercekOyun();
 }
 async function gercekOyun() {
+  await platform.araReklam('game_start');     // ara reklam: öğreticiden önce değil, masa açılmadan önce
   const id = ++oyunId; egitimde = false;
   const tp = PARAM.get('tohum');
-  oyun = yeniOyun({}, tp ? Number(tp) : (Date.now() ^ (Math.random() * 1e9)) >>> 0);
+  if (kayit.mac && !macGecerli(kayit.mac)) kayit.mac = null;
+  const devam = kayit.mac;
+  oyun = devam ? macSurdur(devam, tp ? Number(tp) : (Date.now() ^ (Math.random() * 1e9)) >>> 0)
+    : yeniOyun({ zorluk: kayit.ayar.zorluk }, tp ? Number(tp) : (Date.now() ^ (Math.random() * 1e9)) >>> 0);
+  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false; geriAlDugmeCiz();
   const hizBaslangic = PARAM.get('baslangic'); if (hizBaslangic) { oyun.ayar.baslangic = Number(hizBaslangic); oyun.skor.fill(Number(hizBaslangic)); }
   modalKapat(); ekran('masa');
-  let ilk = true;
+  let ilk = !devam;                             // yarım maçta ilk el, kaldığı elden sonraki eldir
   while (!oyun.bitti && id === oyunId) {
     const e = await elOyna(id, ilk);
     ilk = false;
     if (id !== oyunId || !e) return;
+    kayit.mac = macKaydi(oyun); sakla();        // el sonu penceresi açılmadan önce yarım maç kaydı
     await bitisKutla(e);
     if (id !== oyunId) return;
     await elSonuModal();
@@ -425,8 +544,11 @@
   }
   if (id === oyunId) await oyunSonuModal();
 }
-async function anaGit(reklam) {
-  oyunId++; bekleyen = null; egitimde = false; if (og) og.yokEt(); platform.oyuncuSirasi(false); anaCiz(); ekran('ana');
+async function anaGit(reklam, egitimDonusu = false) {
+  if (!egitimDonusu && !egitimde && kayit.mac) { kayit.mac = null; sakla(); }   // oyuncu maçı kendisi bıraktı
+  oyunId++; bekleyen = null; egitimde = false; if (og) og.yokEt(); platform.oyuncuSirasi(false);
+  geriAlTemizle(oyun); geriAlHazir = false; geriAlKaydedildi = false; geriAlIsliyor = false; geriAlDugmeCiz();
+  anaCiz(); ekran('ana');
   if (reklam) await platform.araReklam('back_to_menu'); // oyun ortasında ana menüye dönüş (doğal durak)
 }
 
@@ -447,7 +569,7 @@
   if (oyun.el && oyun.el.bitti) await bekle(1800);   // kutlama görünsün
   if (id !== oyunId) return;
   egitimde = false; oyunId++;
-  if (sonrasiOyun) await gercekOyun(); else await anaGit(false);
+  if (sonrasiOyun) await gercekOyun(); else await anaGit(false, true);
 }
 let ogBitis = null;
 function ogreticiKur() {
@@ -500,6 +622,7 @@
   if (k) kayit = { ...kayit, ...k, ayar: { ...kayit.ayar, ...k.ayar }, istatistik: { ...kayit.istatistik, ...k.istatistik } };
   const zp = PARAM.get('zorluk'); if (['kolay', 'normal', 'usta'].includes(zp)) kayit.ayar.zorluk = zp;
   if (PARAM.get('hizlidagitim') === '1') kayit.ayar.hizliDagitim = true;
+  if (!macGecerli(kayit.mac) || kayit.mac.ayar.zorluk !== kayit.ayar.zorluk) kayit.mac = null;
   const dilP = PARAM.get('dil');
   dil.ayarla(dilP === 'tr' || dilP === 'en' ? dilP : (kayit.ayar.dil || platform.language)); // dil: bridge.platform.language (initialize'dan sonra bir kez)
   platform.yuklemeIlerleme(40);
@@ -527,6 +650,7 @@
   $('#bMenu').onclick = menuAc;
   $('#bSkor').onclick = skorTablosu;
   $('#bIpucu').onclick = ipucuVer;
+  $('#bGeriAl').onclick = geriAlTikla;
   const dizTikla = (mod) => { if (!oyun || !oyun.el || dagitiliyor) return; diz(ist, oyun.el.okey, mod, SEC_DUZ); ses.tikla(); secili = null; rackCiz(); if (og) og.bildir('dizildi'); };
   $('#bRenk').onclick = () => dizTikla('renk');
   $('#bSayi').onclick = () => dizTikla('sayi');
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
(deneme 1: 45 dk sure doldu)
(deneme 2: 45 dk sure doldu)
