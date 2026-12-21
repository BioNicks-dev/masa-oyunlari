// ORTAK ÖĞRETİCİ MOTORU (oynatarak öğreten kısa alıştırma). TEK KAYNAK: ortak/ogretici.js; oyunlara js/ogretici.js olarak kopyalanır.
// Oyundan bağımsızdır: oyun yalnız adım listesini verir, motor vurgular (spotlight), balon gösterir, ilerlemeyi bekler.
//
//   import { ogretici } from './ogretici.js';
//   const og = ogretici({
//     anahtar: 'ogretici_pisti',                    // gördü bilgisi (platform.js depolaması = bridge.storage)
//     sozluk: { tr: { karti_sec: ['Elindeki bir karta {eylem}.', 'Sonra masaya iner.'] }, en: { karti_sec: [...] } },
//     adimlar: [
//       { id: 'giris', metin: 'karti_sec', hedef: '#el', bekle: 'devam' },                   // "Devam" düğmesiyle ilerler
//       { id: 'oyna',  metin: 'karti_oyna', hedef: '.kart:last-child', bekle: { olay: 'kart_oynandi' },   // oyun og.bildir('kart_oynandi') der
//         hazirla: async (b) => { /* oyunun hazırladığı sabit dağıtım vb. */ } },
//     ],
//     sabitUygula: (sabit) => {},                   // adım.sabit verilmişse çağrılır (sabit dağıtım kancası; motor yalnız çağırır)
//     onBasla: async () => {}, onBitir: async ({ atlandi }) => {},
//   });
//   og.otomatikBaslat();   // ilk oyunda otomatik; og.baslat() menüdeki "Nasıl oynanır" düğmesi; og.bildir('olay'); og.atla();
//
// Metin: adım.metin = sözlük anahtarı | { tr: [...], en: [...] } | dizi. {eylem} = tıkla/dokun (click/tap), cihaz türüne göre.
// Erişilebilirlik: balon role="dialog", düğmeler gerçek <button>, Esc kullanılmaz, "Geç" her zaman görünür ve en az 44px.
// Yerleşim: balon hedefin karşı tarafına açılır (hedef altta -> üstte, yatayda karşı yan), hedefi/tıklanacak öğeyi örtmez; alçak ekranda (<500px) küçük düzen, en çok %35.
import { platform } from './platform.js';

export const ARAYUZ_METIN = {
  tr: { gec: 'Geç', devam: 'Devam', bitir: 'Bitir', adim: 'Adım {n}/{m}', baslik: 'Nasıl oynanır', bekle: 'Sıra sende: devam etmek için gösterileni yap.', geri_bilgi: 'Öğreticiyi istediğin zaman menüden tekrar açabilirsin.' },
  en: { gec: 'Skip', devam: 'Next', bitir: 'Done', adim: 'Step {n}/{m}', baslik: 'How to play', bekle: 'Your turn: do what is highlighted to continue.', geri_bilgi: 'You can reopen the tutorial any time from the menu.' },
};
const EYLEM = { tr: { dokun: 'dokun', tikla: 'tıkla' }, en: { dokun: 'tap', tikla: 'click' } };

/** Metni çözer: { satirlar: [..] }. dil 'tr'|'en', dokunmatik: boolean. */
export function metinCoz(sozluk, metin, dil = 'en', dokunmatik = false) {
  const d = dil === 'tr' ? 'tr' : 'en';
  let ham = metin;
  if (typeof metin === 'string') { const s = sozluk && sozluk[d] && sozluk[d][metin]; ham = s !== undefined ? s : (sozluk && sozluk.en && sozluk.en[metin] !== undefined ? sozluk.en[metin] : metin); }
  else if (metin && typeof metin === 'object' && !Array.isArray(metin)) ham = metin[d] !== undefined ? metin[d] : metin.en;
  const liste = Array.isArray(ham) ? ham : [ham];
  const e = EYLEM[d][dokunmatik ? 'dokun' : 'tikla'];
  const buyuk = e.charAt(0).toLocaleUpperCase(d) + e.slice(1);
  return liste.filter((x) => x != null && x !== '').map((x) => String(x).replace(/\{Eylem\}/g, buyuk).replace(/\{eylem\}/g, e));
}

const bekleTuru = (b) => {
  if (b == null || b === 'devam') return { tur: 'devam' };
  if (typeof b === 'string') return b.startsWith('olay:') ? { tur: 'olay', olay: b.slice(5) } : { tur: 'devam' };
  if (b.olay) return { tur: 'olay', olay: b.olay };
  return { tur: 'devam' };
};

export const KUCUK_YUKSEKLIK = 500;
/** Deliklerin (hedef + korunacak alan) dışında kalan maskeleri satır birleştirmeli dikdörtgenlere böler. */
export function maskeAlanlari(vw, vh, delikler = []) {
  const gecerli = (Array.isArray(delikler) ? delikler : [delikler])
    .filter((d) => d && d.sag > d.sol && d.alt > d.ust)
    .map((d) => ({ sol: Math.max(0, d.sol), ust: Math.max(0, d.ust), sag: Math.min(vw, d.sag), alt: Math.min(vh, d.alt) }))
    .filter((d) => d.sag > d.sol && d.alt > d.ust);
  const xs = [...new Set([0, vw, ...gecerli.flatMap((d) => [d.sol, d.sag])])].sort((a, b) => a - b);
  const ys = [...new Set([0, vh, ...gecerli.flatMap((d) => [d.ust, d.alt])])].sort((a, b) => a - b);
  const parcalar = [];
  for (let iy = 0; iy < ys.length - 1; iy++) {
    const ust = ys[iy], alt = ys[iy + 1], ortaY = (ust + alt) / 2;
    if (alt - ust <= 0) continue;
    const satir = [];
    let bas = null;
    for (let ix = 0; ix < xs.length - 1; ix++) {
      const sol = xs[ix], sag = xs[ix + 1], ortaX = (sol + sag) / 2;
      const delik = gecerli.some((d) => ortaX > d.sol && ortaX < d.sag && ortaY > d.ust && ortaY < d.alt);
      if (!delik) { if (bas === null) bas = sol; }
      else if (bas !== null) { satir.push({ sol: bas, sag: sol, ust, alt }); bas = null; }
    }
    if (bas !== null) satir.push({ sol: bas, sag: xs[xs.length - 1], ust, alt });
    for (const s of satir) {
      const onceki = parcalar[parcalar.length - 1];
      if (onceki && onceki.sol === s.sol && onceki.sag === s.sag && onceki.alt === s.ust) onceki.alt = s.alt;
      else parcalar.push({ ...s });
    }
  }
  return parcalar;
}
/** Balon yerleşimi (saf fonksiyon, test edilir). kutu: hedef {sol,ust,sag,alt} | null; kacin: engel alanı {sol,ust,sag,alt} ya da engel alanları dizisi | null. Dönüş {x, y, yukseklik|null, genislik?, yer}. Hedefi asla örtmez; sığmazsa uygun boşluğa küçülür/daralır. */
export function balonYerlesim({ vw, vh, kutu: k, bw, bh, bosluk: b = 8, tercih = 'otomatik', gec = null, kacin = null }) {
  const g = vh < KUCUK_YUKSEKLIK ? 8 : 12, kenar = (v, lo, hi) => Math.min(Math.max(lo, v), Math.max(lo, hi));
  const sinir = vh < KUCUK_YUKSEKLIK ? Math.floor(vh * 0.38) : vh - 2 * b;   // alçak ekranda en fazla %38
  const engeller = (Array.isArray(kacin) ? kacin : [kacin]).filter((o) => o && o.sag > o.sol && o.alt > o.ust);
  let h = Math.min(bh, sinir);
  const gecEngel = (x, y, hh = h) => gec && x < gec.sag + 4 && x + bw > gec.sol - 4 && y < gec.alt + 4 && y + hh > gec.ust - 4;
  const kacinEngel = (x, y, w = bw, hh = h) => engeller.some((o) => x < o.sag + 4 && x + w > o.sol - 4 && y < o.alt + 4 && y + hh > o.ust - 4);
  if (!k) {
    let x = kenar((vw - bw) / 2, b, vw - bw - b), y = kenar((vh - h) / 2, b, vh - h - b), yer = 'orta';
    if (kacinEngel(x, y)) {
      const ortaY = kenar(vh / 2 - h / 2, b, vh - h - b);
      const adaylar = engeller.flatMap((o) => [
        { x, y: o.ust - 4 - h, yer: 'ust' }, { x, y: o.alt + 4, yer: 'alt' },
        { x: o.sol - 4 - bw, y: ortaY, yer: 'sol' }, { x: o.sag + 4, y: ortaY, yer: 'sag' },
      ]);
      const uygun = adaylar.find((p) => p.x >= b && p.x + bw <= vw - b && p.y >= b && p.y + h <= vh - b && !kacinEngel(p.x, p.y));
      if (uygun) { x = uygun.x; y = uygun.y; yer = uygun.yer; }
    }
    return { x, y, yukseklik: h < bh ? h : null, yer };
  }
  const alt = vh - k.alt - b, ust = k.ust - b, sag = vw - k.sag - b, sol = k.sol - b;
  const hedefAltta = (k.ust + k.alt) / 2 > vh / 2, hedefSagda = (k.sol + k.sag) / 2 > vw / 2;
  const yatay = () => kenar((k.sol + k.sag) / 2 - bw / 2, b, vw - bw - b);
  const dikeyY = (yer) => (yer === 'ust' ? k.ust - g - h : k.alt + g);
  const yanY = () => kenar((k.ust + k.alt) / 2 - h / 2, b, vh - h - b);
  let sira = hedefAltta ? ['ust', 'alt'] : ['alt', 'ust'];
  if (tercih === 'alt' || tercih === 'ust') sira = [tercih, tercih === 'alt' ? 'ust' : 'alt'];
  const yanlar = hedefSagda ? ['sol', 'sag'] : ['sag', 'sol'];
  for (const yer of sira) if ((yer === 'ust' ? ust : alt) >= h + g) {
    let x = yatay(); const y = dikeyY(yer);
    if (kacinEngel(x, y)) continue;
    if (gecEngel(x, y)) {   // "Geç" düğmesinin altına girmesin: yana kaydır, olmazsa balonu daralt (genislik döner, çağıran yeniden ölçer)
      const gx = gec.sol - 4 - bw;
      if (gx >= b) x = gx; else return { x: b, y, yukseklik: h < bh ? h : null, yer, genislik: Math.max(160, gec.sol - 4 - b) };
    }
    return { x, y, yukseklik: h < bh ? h : null, yer };
  }
  for (const yer of yanlar) if ((yer === 'sag' ? sag : sol) >= bw + g) {
    const x = yer === 'sag' ? k.sag + g : k.sol - g - bw, y = yanY();
    if (kacinEngel(x, y)) continue;
    if (gecEngel(x, y)) continue;
    return { x, y, yukseklik: h < bh ? h : null, yer };
  }
  // Hiçbiri tam sığmıyor: engelleri gözeterek boş dikdörtgen ara; gerekirse daralt/küçült.
  const alanKesis = (a, c) => {
    const w = Math.min(a.sag, c.sag) - Math.max(a.sol, c.sol), hh = Math.min(a.alt, c.alt) - Math.max(a.ust, c.ust);
    return w > 0 && hh > 0 ? w * hh : 0;
  };
  const engelAlani = (x, y, w, hh) => engeller.reduce((t, o) => t + alanKesis({ sol: x, ust: y, sag: x + w, alt: y + hh }, { sol: o.sol - 4, ust: o.ust - 4, sag: o.sag + 4, alt: o.alt + 4 }), 0);
  const hedefKesisir = (x, y, w, hh) => alanKesis({ sol: x, ust: y, sag: x + w, alt: y + hh }, k) > 0;
  const gecKesisir = (x, y, w, hh) => gec && alanKesis({ sol: x, ust: y, sag: x + w, alt: y + hh }, gec) > 0;
  const enBuyukW = Math.min(bw, vw - 2 * b);
  const xsHam = [b, vw - b, (vw - enBuyukW) / 2, ...engeller.flatMap((o) => [o.sol - 4, o.sag + 4]), k.sol - g, k.sag + g];
  const xs = [...new Set(xsHam.map((v) => Math.round(kenar(v, b, vw - b) * 10) / 10))].sort((a, b) => a - b);
  const genislikler = new Set([enBuyukW]);
  for (let i = 0; i < xs.length; i++) for (let j = i + 1; j < xs.length; j++) {
    const w = Math.min(bw, xs[j] - xs[i]);
    if (w >= 140) genislikler.add(Math.round(w));
  }
  let en = null;
  const dene = (x, y, w, hh, yer) => {
    if (x < b - 0.5 || y < b - 0.5 || x + w > vw - b + 0.5 || y + hh > vh - b + 0.5) return;
    if (hh < 20 || hedefKesisir(x, y, w, hh) || gecKesisir(x, y, w, hh)) return;
    const alan = engelAlani(x, y, w, hh);
    const skor = [alan > 0 ? 1 : 0, alan, h - hh, bw - w, hh];
    if (!en || skor < en.skor) en = { skor, x, y, w, hh, yer };
  };
  const yAdaylari = (x, w, hh) => {
    const yu = [b, vh - b - hh, kenar(k.ust - g - hh, b, vh - b - hh), kenar(k.alt + g, b, vh - b - hh)];
    for (const o of engeller) { yu.push(o.ust - 4 - hh, o.alt + 4); }
    yu.push(kenar((k.ust + k.alt) / 2 - hh / 2, b, vh - b - hh));
    return [...new Set(yu.map((v) => Math.round(kenar(v, b, vh - b - hh) * 10) / 10))];
  };
  for (const w of genislikler) {
    const xHam = [b, vw - b - w, (vw - w) / 2, ...xs, ...xs.map((v) => v - w)];
    const xListe = [...new Set(xHam.map((v) => Math.round(kenar(v, b, vw - b - w) * 10) / 10))];
    for (const x of xListe) {
      // Önce engelsiz dikey aralıkları bul (h'yi tam kullanabilen adaylar)
      const bloker = [];
      const ekle = (lo, hi) => { lo = Math.max(b, lo); hi = Math.min(vh - b, hi); if (hi > lo) bloker.push([lo, hi]); };
      if (x < k.sag + g && x + w > k.sol - g) ekle(k.ust - g, k.alt + g);
      if (gec && x < gec.sag + 4 && x + w > gec.sol - 4) ekle(gec.ust - 4, gec.alt + 4);
      for (const o of engeller) if (x < o.sag + 4 && x + w > o.sol - 4) ekle(o.ust - 4, o.alt + 4);
      bloker.sort((a, c) => a[0] - c[0]);
      const bosluklar = []; let cur = b;
      for (const [lo, hi] of bloker) { if (lo > cur) bosluklar.push([cur, lo]); if (hi > cur) cur = hi; }
      if (cur < vh - b) bosluklar.push([cur, vh - b]);
      for (const [f0, f1] of bosluklar) {
        const hh = Math.min(h, f1 - f0);
        if (hh < 20) continue;
        let y;
        if (f1 <= k.ust) y = f1 - hh; else if (f0 >= k.alt) y = f0;
        else y = kenar((k.ust + k.alt) / 2 - hh / 2, f0, f1 - hh);
        dene(x, y, w, hh, f1 <= k.ust ? 'ust' : f0 >= k.alt ? 'alt' : 'orta');
      }
      // Boşluk yoksa/azsa engelleri en az örten konumları da dene
      for (const y of yAdaylari(x, w, h)) for (const hh of [h, Math.min(h, Math.max(20, vh - 2 * b))]) dene(x, y, w, hh, 'otomatik');
    }
  }
  if (en) return { x: en.x, y: en.y, yukseklik: en.hh < bh ? en.hh : null, ...(en.w < bw ? { genislik: en.w } : {}), yer: en.yer };
  // son çare: hedefin üstüne/altına sığdır
  const bos = Math.max(0, Math.min(hedefAltta ? ust : alt, sinir) - g);
  h = Math.min(h, bos);
  return { x: yatay(), y: hedefAltta ? k.ust - g - h : k.alt + g, yukseklik: h, yer: hedefAltta ? 'ust' : 'alt' };
}

const CSS = `
.ogr-kok { position: fixed; inset: 0; z-index: 10000; pointer-events: none; font-family: var(--yazi-tipi, "Rubik", system-ui, sans-serif); }
.ogr-k { position: fixed; background: rgba(4, 12, 8, .72); pointer-events: auto; }
.ogr-engel { position: fixed; pointer-events: auto; background: transparent; }
.ogr-halka { position: fixed; border: 3px solid #ffc83a; border-radius: 14px; box-shadow: 0 0 0 4px rgba(255, 200, 58, .25), 0 0 18px rgba(255, 200, 58, .55); pointer-events: none; animation: ogrNabiz 1.4s ease-in-out infinite; }
@keyframes ogrNabiz { 50% { box-shadow: 0 0 0 8px rgba(255, 200, 58, .12), 0 0 26px rgba(255, 200, 58, .7); } }
.ogr-balon { position: fixed; box-sizing: border-box; width: min(360px, calc(100vw - 16px)); max-height: calc(100vh - 16px); overflow: auto; pointer-events: auto;
  padding: 14px 16px 12px; border-radius: 16px; background: #fff9e8; color: #2a1c00; border: 3px solid #ffc83a; box-shadow: 0 8px 24px rgba(0, 0, 0, .5); }
.ogr-balon .ogr-adim { margin: 0 0 4px; font-size: 14px; font-weight: 700; color: #7a5200; letter-spacing: .04em; }
.ogr-balon ul { margin: 0; padding-left: 1.2em; font-size: 18px; line-height: 1.35; font-weight: 700; }
.ogr-balon li + li { margin-top: 4px; }
.ogr-balon .ogr-not { margin: 8px 0 0; font-size: 16px; font-weight: 500; color: #5b4300; }
.ogr-satir { display: flex; justify-content: flex-end; margin-top: 10px; }
.ogr-dugme { min-height: 48px; min-width: 96px; padding: 8px 22px; border: 0; border-radius: 14px; font-weight: 800; font-size: 18px; line-height: 1.1; font-family: inherit; cursor: pointer;
  background: linear-gradient(#ffd54a, #f2a516); color: #3b2400; box-shadow: 0 4px 0 #a86a00; }
.ogr-dugme:active { transform: translateY(2px); box-shadow: 0 2px 0 #a86a00; }
.ogr-dugme:focus-visible, .ogr-gec:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
.ogr-gec { position: fixed; top: 8px; right: 8px; z-index: 2; min-height: 44px; min-width: 64px; padding: 6px 18px; border-radius: 12px; border: 2px solid rgba(255, 255, 255, .85);
  background: rgba(8, 20, 14, .88); color: #fff; font-family: inherit; font-weight: 800; font-size: 18px; cursor: pointer; pointer-events: auto; text-shadow: 0 1px 2px #000; }
.ogr-balon.ogr-kucuk { width: min(340px, calc(100vw - 16px)); padding: 3px 10px 3px; border-width: 2px; border-radius: 12px; display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: 8px; align-items: end; }
.ogr-kucuk .ogr-adim { grid-column: 1; font-size: 12px; margin: 0; line-height: 1.05; align-self: start; }
.ogr-kucuk ul { grid-column: 1; font-size: 12px; line-height: 1.06; padding-left: 1.1em; }
.ogr-kucuk li + li { margin-top: 0; }
.ogr-kucuk .ogr-not { grid-column: 1; font-size: 12px; line-height: 1.1; margin-top: 2px; }
.ogr-kucuk .ogr-satir { grid-column: 2; grid-row: 1 / span 3; margin-top: 0; display: flex; flex-direction: column; justify-content: flex-end; align-items: stretch; gap: 3px; }
.ogr-kucuk .ogr-dugme { min-height: 40px; min-width: 80px; padding: 4px 14px; font-size: 16px; }
.ogr-gec.ogr-gec-ic { position: static; min-height: 40px; min-width: 72px; padding: 4px 14px; font-size: 16px; border-radius: 12px; }
.ogr-kucuk .ogr-gec-ic { position: static; min-height: 30px; min-width: 80px; padding: 0 12px; font-size: 14px; border-radius: 9px; }
@media (max-height: 499px) { .ogr-gec { min-height: 40px; min-width: 56px; padding: 4px 12px; font-size: 16px; } }
@media (prefers-reduced-motion: reduce) { .ogr-halka { animation: none; } }
`;

export function ogretici(ayar = {}) {
  const A = {
    anahtar: 'ogretici', sozluk: { tr: {}, en: {} }, adimlar: [], kok: null,
    dil: () => platform.dil(), dokunmatik: () => platform.dokunmatik(),
    depo: platform, ui: true, bosluk: 8, gecikme: 400, ...ayar,
  };
  const goster = A.ui !== false && typeof document !== 'undefined';
  const durum = { aktif: false, index: -1, bekle: null, atlandi: false, seri: 0 };
  let el = null, izle = null, zamanlayici = null, gecikmeZ = null;
  const dilKodu = () => (A.dil() === 'tr' ? 'tr' : 'en');
  const ui = (k, v = {}) => String(ARAYUZ_METIN[dilKodu()][k]).replace(/\{(\w+)\}/g, (_, a) => (v[a] !== undefined ? v[a] : ''));
  const adim = () => A.adimlar[durum.index] || null;
  const ctx = () => ({ ogretici: api, adim: adim(), index: durum.index, toplam: A.adimlar.length });

  // ---- görünüm ----
  function stilEkle() {
    if (document.getElementById('ogr-stil')) return;
    const s = document.createElement('style'); s.id = 'ogr-stil'; s.textContent = CSS; document.head.appendChild(s);
  }
  function kutuListesi(h) {
    if (!h) return [];
    const liste = (typeof h === 'function' ? [].concat(h()) : [].concat(h));
    const out = [];
    for (const x of liste) {
      const n = typeof x === 'string' ? document.querySelector(x) : x;
      if (!n || !n.getBoundingClientRect) continue;
      const s = getComputedStyle(n);
      if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) continue;
      const r = n.getBoundingClientRect(); if (r.width <= 0 || r.height <= 0) continue;
      out.push({ sol: r.left, ust: r.top, sag: r.right, alt: r.bottom });
    }
    return out;
  }
  function hedefKutu(h) {
    let k = null;
    for (const r of kutuListesi(h)) k = k ? { sol: Math.min(k.sol, r.sol), ust: Math.min(k.ust, r.ust), sag: Math.max(k.sag, r.sag), alt: Math.max(k.alt, r.alt) } : { ...r };
    return k;
  }
  function yerles() {
    if (!el) return;
    const a = adim(); if (!a) return;
    const vw = document.documentElement.clientWidth || innerWidth, vh = document.documentElement.clientHeight || innerHeight;
    const k0 = hedefKutu(a.hedef), pay = a.pay != null ? a.pay : 6;
    const k = k0 && { sol: Math.max(0, k0.sol - pay), ust: Math.max(0, k0.ust - pay), sag: Math.min(vw, k0.sag + pay), alt: Math.min(vh, k0.alt + pay) };
    const kutular = el.querySelectorAll('.ogr-k'), engel = el.querySelector('.ogr-engel'), halka = el.querySelector('.ogr-halka'), balon = el.querySelector('.ogr-balon');
    const koy = (n, l, t, w, h) => { n.style.left = l + 'px'; n.style.top = t + 'px'; n.style.width = Math.max(0, w) + 'px'; n.style.height = Math.max(0, h) + 'px'; };
    if (k) {
      halka.style.display = ''; koy(halka, k.sol, k.ust, k.sag - k.sol, k.alt - k.ust);
      // "devam" adımında hedefe dokunulmasın (oyun ilerlemesin); olay adımında delik açık kalır
      if (durum.bekle.tur === 'devam') { engel.style.display = ''; koy(engel, k.sol, k.ust, k.sag - k.sol, k.alt - k.ust); } else engel.style.display = 'none';
    } else {
      halka.style.display = 'none'; engel.style.display = 'none';
    }
    const ka0 = hedefKutu(a.kacin), ka = ka0 && { sol: ka0.sol, ust: ka0.ust, sag: ka0.sag, alt: ka0.alt };
    const engeller = [...kutuListesi(a.engeller), ...(ka ? [ka] : [])];
    const maskeler = maskeAlanlari(vw, vh, k ? [k, ka] : [ka]);
    kutular.forEach((n, i) => { const m = maskeler[i]; if (m) koy(n, m.sol, m.ust, m.sag - m.sol, m.alt - m.ust); else koy(n, 0, 0, 0, 0); });
    // balon: hedefin karşı tarafı (hedef altta ise üst, üstte ise alt; yatayda karşı yan); hedef asla örtülmez
    const olc = () => {
      balon.style.maxHeight = ''; balon.style.width = '';
      const bw = balon.offsetWidth, bh = balon.offsetHeight;
      const gecK = el.querySelector('.ogr-kok > .ogr-gec'), gr = gecK ? gecK.getBoundingClientRect() : null;
      const gec = gr && gr.width ? { sol: gr.left, ust: gr.top, sag: gr.right, alt: gr.bottom } : null;
      let r = balonYerlesim({ vw, vh, kutu: k, bw, bh, bosluk: A.bosluk, tercih: a.yerlesim || 'otomatik', gec, kacin: engeller });
      if (r.genislik) { balon.style.width = Math.floor(r.genislik) + 'px'; r = balonYerlesim({ vw, vh, kutu: k, bw: balon.offsetWidth, bh: balon.offsetHeight, bosluk: A.bosluk, tercih: a.yerlesim || 'otomatik', gec: null, kacin: engeller }); }
      return r;
    };
    let kucuk = vh < KUCUK_YUKSEKLIK;
    balon.classList.toggle('ogr-kucuk', kucuk);
    let r = olc();
    if (!kucuk && (r.yukseklik != null || r.genislik != null)) {   // sıkışan balon otomatik kompakt moda geçer
      kucuk = true; balon.classList.add('ogr-kucuk'); r = olc();
    }
    if (r.yukseklik != null) balon.style.maxHeight = Math.floor(r.yukseklik) + 'px';
    balon.style.left = Math.round(r.x) + 'px'; balon.style.top = Math.round(r.y) + 'px';
  }
  function ciz() {
    const a = adim(); if (!goster || !a) return;
    if (!el) {
      stilEkle();
      el = document.createElement('div'); el.className = 'ogr-kok';
      (A.kok || document.body).appendChild(el);
    }
    const satirlar = metinCoz(A.sozluk, a.metin, dilKodu(), A.dokunmatik());
    const son = durum.index === A.adimlar.length - 1, devam = durum.bekle.tur === 'devam';
    el.innerHTML = '<div class="ogr-k"></div>'.repeat(15) + '<div class="ogr-engel"></div><div class="ogr-halka"></div>';
    const gec = document.createElement('button'); gec.type = 'button'; gec.className = 'ogr-gec'; gec.textContent = ui('gec'); gec.setAttribute('aria-label', ui('gec'));
    gec.addEventListener('click', () => api.atla());
    const balon = document.createElement('div'); balon.className = 'ogr-balon'; balon.setAttribute('role', 'dialog'); balon.setAttribute('aria-live', 'polite'); balon.setAttribute('aria-label', ui('baslik'));
    const adimEt = document.createElement('p'); adimEt.className = 'ogr-adim'; adimEt.textContent = ui('adim', { n: durum.index + 1, m: A.adimlar.length });
    const ul = document.createElement('ul'); for (const s of satirlar) { const li = document.createElement('li'); li.textContent = s; ul.appendChild(li); }
    balon.append(adimEt, ul);
    if (!devam) { const n = document.createElement('p'); n.className = 'ogr-not'; n.textContent = ui('bekle'); balon.appendChild(n); }
    let birincil = gec;
    if (devam) {
      const satir = document.createElement('div'); satir.className = 'ogr-satir';
      const d = document.createElement('button'); d.type = 'button'; d.className = 'ogr-dugme'; d.textContent = son ? ui('bitir') : ui('devam');
      d.addEventListener('click', () => api.ilerle()); satir.appendChild(d); balon.appendChild(satir); birincil = d;
    }
    // alçak ekranda "Geç" balonun içinde (Devam'ın altında) durur: köşede balonla çakışıp metni daraltmaz
    // QA 20 Ara: köşedeki 'Geç' sağ üstteki simge düğmelerine biniyordu → her ekranda balonun içinde
    const icGec = true;
    if (icGec) {
      let satir = balon.querySelector('.ogr-satir');
      if (!satir) { satir = document.createElement('div'); satir.className = 'ogr-satir'; balon.appendChild(satir); }
      gec.classList.add('ogr-gec-ic'); satir.appendChild(gec); el.append(balon);
    } else el.append(balon, gec);
    yerles();
    try { birincil.focus({ preventScroll: true }); } catch (e) { /* yoksay */ }
    clearInterval(zamanlayici); zamanlayici = setInterval(yerles, 300);   // hedef kayarsa/yeniden çizilirse izle
    if (!izle) { izle = () => yerles(); addEventListener('resize', izle); }
  }
  function temizle() {
    clearInterval(zamanlayici); zamanlayici = null; clearTimeout(gecikmeZ);
    if (izle) { removeEventListener('resize', izle); izle = null; }
    if (el) { el.remove(); el = null; }
  }

  // ---- akış ----
  async function adimaGit(i) {
    const seri = ++durum.seri;
    if (i >= A.adimlar.length) return bitir(false);
    durum.index = i; const a = adim(); durum.bekle = bekleTuru(a.bekle);
    if (a.sabit && A.sabitUygula) { try { await A.sabitUygula(a.sabit, ctx()); } catch (e) { /* yoksay */ } }
    if (a.hazirla) { try { await a.hazirla(ctx()); } catch (e) { /* yoksay */ } }
    if (seri !== durum.seri || !durum.aktif) return;
    ciz();
  }
  async function bitir(atlandi) {
    if (!durum.aktif) return;
    durum.aktif = false; durum.atlandi = atlandi; durum.seri++; durum.bekle = null;
    temizle();
    try { await A.depo.kaydet(A.anahtar, true); } catch (e) { /* yoksay */ }
    if (A.onBitir) { try { await A.onBitir({ atlandi }); } catch (e) { /* yoksay */ } }
  }

  const api = {
    /** Öğretici şu an açık mı. */
    get aktif() { return durum.aktif; },
    get adimIndex() { return durum.index; },
    get adimSayisi() { return A.adimlar.length; },
    get bekleyen() { return durum.bekle ? { ...durum.bekle } : null; },
    /** Oyuncu daha önce gördü/atladı mı (bridge.storage). */
    async gorulduMu() { try { return !!(await A.depo.yukle(A.anahtar)); } catch (e) { return false; } },
    /** İlk oyunda otomatik başlar; görüldüyse hiçbir şey yapmaz. true = başladı. */
    async otomatikBaslat() { if (durum.aktif || await api.gorulduMu()) return false; await api.baslat(); return true; },
    /** Menüdeki "Nasıl oynanır" için: görüldü olsa da baştan başlatır. */
    async baslat() {
      if (durum.aktif || !A.adimlar.length) return false;
      durum.aktif = true; durum.index = -1; durum.atlandi = false;
      if (A.onBasla) { try { await A.onBasla(); } catch (e) { /* yoksay */ } }
      await adimaGit(0); return true;
    },
    /** "Devam" düğmesi / olay adımını elle geçmek için. */
    async ilerle() { if (!durum.aktif) return; await adimaGit(durum.index + 1); },
    /** Oyun olay bildirir: bekleyen adım bu olayı bekliyorsa kısa gecikmeyle ilerler. true = ilerledi. */
    async bildir(olay) {
      if (!durum.aktif || !durum.bekle || durum.bekle.tur !== 'olay' || durum.bekle.olay !== olay) return false;
      const seri = durum.seri, a = adim();
      const g = a.gecikme != null ? a.gecikme : A.gecikme;
      if (g > 0 && goster) await new Promise((r) => { gecikmeZ = setTimeout(r, g); });
      if (seri !== durum.seri || !durum.aktif) return false;
      await adimaGit(durum.index + 1); return true;
    },
    /** "Geç": öğreticiyi bitirir, gördü olarak kaydeder. */
    async atla() { await bitir(true); },
    /** Görünümü yeniden hesapla (oyun yerleşimi değişince). */
    yenile() { yerles(); },
    /** Hemen kaldır (kaydetmeden). */
    yokEt() { durum.aktif = false; durum.seri++; temizle(); },
  };
  return api;
}
