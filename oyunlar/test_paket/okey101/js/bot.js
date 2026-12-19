// 101 Okey bilgisayar oyuncusu: kolay / normal / usta. Yalnız kendi eli + herkesin gördüğü bilgiyi kullanır.
import { eldeger, gruplaEn } from './motor/degerlendir.js';
import { jokerMi, kimlik } from './motor/tas.js';
import { enIyiAcis, ciftSec, perGenislet, SEC_101 } from './motor/per.js';
import { isleAdaylari, atisCezasi, onceki, sonraki, ayniTur } from './mantik.js';

export const SEVIYELER = ['kolay', 'normal', 'usta'];
const ids = (perler) => perler.map((p) => p.siralama.map((x) => x.id));

function tekil(idler, okey) {
  const gor = new Set(), out = [];
  for (const id of idler) {
    const k = kimlik(id, okey), a = k ? k.renk * 13 + k.sayi : 'j' + id;
    if (!gor.has(a)) { gor.add(a); out.push(id); }
  }
  return out;
}
const cikar = (l, id) => { const c = l.slice(); c.splice(c.indexOf(id), 1); return c; };

/** Önceki oyuncunun son atığı bu bota yarar mı (alınırsa hemen kullanılabilir mi)? */
function atikKullanilir(o, p, u, sv) {
  const e = o.el, el = e.eller[p], okey = e.okey;
  if (e.acilan[p]) {
    // işlenebilir mi? (geçici: eline ekleyip bakmaya gerek yok; masaya doğrudan denenir)
    return e.masa.some((m) => m.tur !== 'cift' && perGenislet(m, u, okey, SEC_101));
  }
  const h = [...el, u];
  const a = enIyiAcis(h, okey, SEC_101);
  if (a.puan >= o.ayar.acisPuani && ids(a.perler).flat().includes(u)) return true;
  if (sv !== 'kolay') {
    const c = ciftSec(h, okey);
    if (c.cift.length >= 6 && c.cift.flat().includes(u)) return true;
  }
  return false;
}

export function botCek(o, p, sv = 'normal', rng = Math.random) {
  const e = o.el, on = onceki(p), u = e.atik[on].length ? e.atik[on][e.atik[on].length - 1] : null;
  if (u === null) return 'deste';
  if (e.deste.length === 0) return 'atik';
  if (sv === 'kolay' && rng() < 0.45) return 'deste';
  return atikKullanilir(o, p, u, sv) ? 'atik' : 'deste';
}

/** El açma kararı: {tur:'per'|'cift', perler:[[id..]..]} ya da null */
export function botAc(o, p, sv = 'normal', rng = Math.random) {
  const e = o.el, el = e.eller[p], okey = e.okey;
  if (e.acilan[p]) return null;
  const a = enIyiAcis(el, okey, SEC_101);
  const atikTamam = (kul) => e.alinanAtik === null || kul.some((x) => ayniTur(x, e.alinanAtik, e.okey));
  if (a.puan >= o.ayar.acisPuani) {
    const perler = ids(a.perler);
    if (atikTamam(perler.flat()) && !(sv === 'kolay' && e.alinanAtik === null && rng() < 0.3)) return { tur: 'per', perler };
  }
  if (sv !== 'kolay') {
    const c = ciftSec(el, okey);
    const esik = sv === 'usta' ? (e.deste.length <= 8 ? 5 : 6) : 6;
    if (c.cift.length >= Math.max(esik, o.ayar.ciftMin) && c.cift.length * 2 < el.length) {
      const perler = c.cift.map((x) => x.slice());
      if (atikTamam(perler.flat())) return { tur: 'cift', perler };
    }
  }
  return null;
}

/** Per ile açmış oyuncunun elinden indireceği yeni perler: [[id..]..] ya da null (en az 1 taş elde kalır). */
export function botKoy(o, p, sv = 'normal', rng = Math.random) {
  const e = o.el, el = e.eller[p];
  if (!e.acilan[p] || e.aciciTur[p] !== 'per' || el.length <= 3) return null;
  if (sv === 'kolay' && e.alinanAtik === null && rng() < 0.35) return null;
  const a = enIyiAcis(el, e.okey, SEC_101);
  if (!a.perler.length) return null;
  const perler = ids(a.perler);
  if (e.alinanAtik !== null && !perler.flat().some((x) => ayniTur(x, e.alinanAtik, e.okey))) return null;
  return perler;
}

/** Açık oyuncu için işlenecek taş: {id, masaIndeks} ya da null */
export function botIsle(o, p, sv = 'normal', rng = Math.random) {
  const e = o.el, el = e.eller[p];
  if (!e.acilan[p] || el.length <= 1) return null;
  if (sv === 'kolay' && e.alinanAtik === null && rng() < 0.35) return null;
  const adaylar = [];
  for (const id of tekil(el, e.okey)) {
    const idx = isleAdaylari(o, p, id);
    if (idx.length) adaylar.push({ id, masaIndeks: idx[0], joker: jokerMi(id, e.okey), deger: (kimlik(id, e.okey) || { sayi: 0 }).sayi });
  }
  if (!adaylar.length) return null;
  if (e.alinanAtik !== null) { const a = adaylar.find((c) => ayniTur(c.id, e.alinanAtik, e.okey)); if (a) return a; }   // alınan atık önce kullanılır (yoksa atış yapılamaz)
  adaylar.sort((a, b) => (b.joker - a.joker) || (b.deger - a.deger));   // okey ve yüksek taş önce: elde kalırsa ceza
  return adaylar[0];
}

function tehlike(o, p, id) {
  const e = o.el, s = sonraki(p); let t = 0;
  // sonraki oyuncu açıksa: bu taşı masaya işleyebilir mi?
  if (e.acilan[s]) { if (e.masa.some((m) => m.tur !== 'cift' && perGenislet(m, id, e.okey, SEC_101))) t += 1.2; }
  const k = kimlik(id, e.okey); if (!k) return t;
  for (const a of e.alinan[s]) {
    const y = kimlik(a, e.okey); if (!y) continue;
    if (y.renk === k.renk && Math.abs(y.sayi - k.sayi) <= 2) t += 0.5; else if (y.sayi === k.sayi) t += 0.4;
  }
  return t;
}

/** Atılacak taş. Okey ve (açıksa) işlenebilir taş ceza getirir: mümkünse atılmaz. */
export function botAt(o, p, sv = 'normal', rng = Math.random) {
  const e = o.el, el = e.eller[p], okey = e.okey;
  if (el.length === 1) return el[0];
  let adaylar = tekil(el, okey);
  const temiz = adaylar.filter((id) => atisCezasi(o, p, id) === 0);
  if (temiz.length) adaylar = temiz;
  if (adaylar.length > 9) { // hız: yalnız per dışında kalan (tek/yarım) taşları değerlendir
    const g = gruplaEn(el, okey, SEC_101), zayif = new Set([...g.kalan, ...g.ikililer.flat()]);
    const dar = adaylar.filter((id) => zayif.has(id) || [...zayif].some((z) => { const a = kimlik(z, okey), b = kimlik(id, okey); return a && b && a.renk === b.renk && a.sayi === b.sayi; }));
    if (dar.length) adaylar = dar;
  }
  const puanli = adaylar.map((id) => {
    const k = kimlik(id, okey);
    let v = eldeger(cikar(el, id), okey, SEC_101) + 0.035 * (k ? k.sayi : 0) * (e.acilan[p] ? 2 : 1);
    if (sv === 'usta') v -= 0.35 * tehlike(o, p, id);
    return { id, v };
  }).sort((a, b) => b.v - a.v || rng() - 0.5);
  if (sv === 'kolay') {
    if (rng() < 0.15) return adaylar[Math.floor(rng() * adaylar.length)];
    const r = rng(); return puanli[Math.min(puanli.length - 1, r < 0.5 ? 0 : r < 0.8 ? 1 : 2)].id;
  }
  return puanli[0].id;
}

/** Tek bot turunu mantık düzeyinde oynar (test ve hızlı kip). */
export function botTurunuOyna(o, p, sv, rng, mantik) {
  const { cek, ac, isle, at, perKoy } = mantik;
  if (o.el.asama === 'cek') cek(o, botCek(o, p, sv, rng));
  const a = botAc(o, p, sv, rng);
  if (a) { const r = ac(o, a.perler, a.tur); if (r.hata) throw new Error('bot açış hatası ' + r.hata); }
  for (let g = 0; g < 8; g++) {
    const k = botKoy(o, p, sv, rng); if (k) { const r = perKoy(o, k); if (r.hata) break; }
    const x = botIsle(o, p, sv, rng); if (x) { const r = isle(o, x.id, x.masaIndeks); if (r.hata) break; }
    if (!k && !x) break;
  }
  const id = botAt(o, p, sv, rng);
  const olay = at(o, id);
  if (olay.hata) throw new Error('bot atış hatası: ' + olay.hata + ' alinanAtik=' + o.el.alinanAtik);
  return olay;
}

/**
 * İpucu: her zaman uygulanabilir bir hamle verir (testlerle doğrulanır).
 *  cek: 'deste' | 'atik' (atık yalnız hemen kullanılabiliyorsa)
 *  ac: {perler, tur} (101 puanlık per ya da 5+ çift; atık alındıysa onu kullanan açış)
 *  koy: {perler} | isle: {id, masaIndeks} | geri: alınan atık kullanılamıyorsa geri bırak | at: {id} (cezasız taş)
 */
export function ipucuHamle(o, p) {
  const e = o.el;
  if (e.bitti || e.sira !== p) return null;
  const sabit = () => 0.5;
  if (e.asama === 'cek') return { tur: 'cek', kaynak: botCek(o, p, 'usta', sabit) };
  const a = botAc(o, p, 'usta', sabit);
  if (a) return { tur: 'ac', perler: a.perler, aciTur: a.tur };
  if (e.acilan[p]) {
    const k = botKoy(o, p, 'usta', sabit); if (k) return { tur: 'koy', perler: k };
    const x = botIsle(o, p, 'usta', sabit); if (x) return { tur: 'isle', id: x.id, masaIndeks: x.masaIndeks };
  }
  if (e.alinanAtik !== null) return { tur: 'geri' };
  return { tur: 'at', id: botAt(o, p, 'usta', sabit) };
}
