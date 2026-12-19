// Düz Okey bilgisayar oyuncusu: 3 seviye (kolay / normal / usta).
import { eldeger, gruplaEn } from './motor/degerlendir.js';
import { jokerMi, kimlik } from './motor/tas.js';
import { SEC_DUZ } from './motor/per.js';
import { bitisTasi, gostergeGosterebilir, gorunum } from './mantik.js';

export const SEVIYELER = ['kolay', 'normal', 'usta'];
const ESIK = { kolay: 1.7, normal: 1.0, usta: 0.6 };

const tekil = (idler, okey) => { // aynı türden taşları teke indir
  const gor = new Set(), out = [];
  for (const id of idler) {
    const k = kimlik(id, okey), a = k ? k.renk * 13 + k.sayi : 'j';
    if (!gor.has(a)) { gor.add(a); out.push(id); }
  }
  return out;
};
const cikar = (idler, id) => { const i = idler.indexOf(id); const c = idler.slice(); c.splice(i, 1); return c; };

/** 'deste' ya da 'atik' */
export function botCek(g, seviye = 'normal', rng = Math.random) {
  const u = g.atikUst;
  if (u === null || u === undefined) return 'deste';
  if (g.desteKalan === 0) return 'atik';
  const { el, okey } = g;
  if (bitisTasi([...el, u], okey)) return 'atik';
  if (jokerMi(u, okey)) return 'atik';
  if (seviye === 'kolay' && rng() < 0.4) return 'deste';
  const taban = eldeger(el, okey, SEC_DUZ);
  const h = [...el, u];
  let en = -1;
  for (const x of tekil(el, okey)) en = Math.max(en, eldeger(cikar(h, x), okey, SEC_DUZ));
  return en >= taban + ESIK[seviye] ? 'atik' : 'deste';
}

function tehlike(g, id) {
  const k = kimlik(id, g.okey); if (!k) return 0;
  const sonraki = (g.oyuncu + 1) % 4; let t = 0;
  for (const a of g.alinanlar[sonraki]) {
    const y = kimlik(a, g.okey); if (!y) continue;
    if (y.renk === k.renk && Math.abs(y.sayi - k.sayi) <= 2) t += 0.5;
    else if (y.sayi === k.sayi) t += 0.4;
  }
  return t;
}

/** Atılacak taş kimliği (elde 15 taş). Bitiş mümkünse bitirir. */
export function botAt(g, seviye = 'normal', rng = Math.random) {
  const { el, okey } = g;
  const w = bitisTasi(el, okey); if (w) return w.id;
  let adaylar = tekil(el.filter((x) => !jokerMi(x, okey)), okey);
  if (!adaylar.length) adaylar = el.slice();
  if (adaylar.length > 9) { // hız: yalnız per dışında kalan (tek/yarım) taşları değerlendir
    const g = gruplaEn(el, okey, SEC_DUZ), zayif = new Set([...g.kalan, ...g.ikililer.flat()]);
    const dar = adaylar.filter((id) => zayif.has(id) || [...zayif].some((z) => { const a = kimlik(z, okey), b = kimlik(id, okey); return a && b && a.renk === b.renk && a.sayi === b.sayi; }));
    if (dar.length) adaylar = dar;
  }
  const puanli = adaylar.map((id) => {
    let v = eldeger(cikar(el, id), okey, SEC_DUZ);
    if (seviye === 'usta') v -= 0.35 * tehlike(g, id);
    return { id, v };
  }).sort((a, b) => b.v - a.v || rng() - 0.5);
  if (seviye === 'kolay') {
    if (rng() < 0.18) return adaylar[Math.floor(rng() * adaylar.length)];
    const r = rng();
    return puanli[Math.min(puanli.length - 1, r < 0.5 ? 0 : r < 0.8 ? 1 : 2)].id;
  }
  return puanli[0].id;
}

/** Bilgisayar da ilk turunda göstergeyi gösterir (elinde ikizi varsa). */
export const botGostergeGostersin = (o, p) => gostergeGosterebilir(o, p);

/**
 * İpucu: her zaman geçerli ve savunulabilir bir hamle verir.
 *  - Göstergeyi gösterebiliyorsa önce onu (bedava +1 puan).
 *  - Çekme: alınca bitirmeye yarayan ya da elin değerini belirgin artıran atık; yoksa deste.
 *  - Atma: bitirebiliyorsa bitiren taş; yoksa eli en az bozan taş (okey asla atılmaz).
 * Dönen: {tur:'gosterge'} | {tur:'cek', kaynak:'deste'|'atik'} | {tur:'at', id, bitis}
 */
export function ipucuHamle(o, p) {
  const e = o.el;
  if (e.bitti || e.sira !== p) return null;
  if (gostergeGosterebilir(o, p)) return { tur: 'gosterge' };
  const g = gorunum(o, p), sabit = () => 0.5;
  if (e.asama === 'cek') {
    const k = botCek(g, 'usta', sabit);
    return { tur: 'cek', kaynak: k === 'atik' && g.atikUst !== null ? 'atik' : 'deste' };
  }
  const w = bitisTasi(g.el, g.okey);
  if (w) return { tur: 'at', id: w.id, bitis: true };
  return { tur: 'at', id: botAt(g, 'usta', sabit), bitis: false };
}
