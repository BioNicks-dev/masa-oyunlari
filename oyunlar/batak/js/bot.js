// Batak botları: 3 seviye. Hepsi yalnız görünür bilgiyle (kendi eli + masa + oynanan kartlar) karar verir.
// kolay: kaba tahmin, sık hata, kart saymaz.  normal: iyi tahmin, ucuz kazanan kartı seçer.  usta: kart sayar, boş renkleri izler.
import { guc, yasalKartlar } from './mantik.js';

export const SEVIYELER = ['kolay', 'normal', 'usta'];
const RENKLER = ['maca', 'kupa', 'sinek', 'karo'];

const rast = (dizi, rng) => dizi[Math.floor(rng() * dizi.length)];

/** Elin kaç el alacağının tahmini (koz = maça). */
export function elTahmini(el, koz) {
  let t = 0;
  const say = (r) => el.filter((k) => k.renk === r);
  for (const r of RENKLER) {
    const k = say(r).sort((a, b) => guc(b) - guc(a)), n = k.length;
    const var_ = (d) => k.some((x) => x.deger === d);
    if (r === koz) {
      if (var_(1)) t += 1;
      if (var_(13)) t += n >= 2 ? 0.85 : 0.3;
      if (var_(12)) t += n >= 3 ? 0.6 : 0.15;
      if (var_(11)) t += n >= 4 ? 0.45 : 0.1;
      if (var_(10) && n >= 4) t += 0.3;
      if (n > 3) t += (n - 3) * 0.75;
    } else {
      if (var_(1)) t += 0.95;
      if (var_(13)) t += var_(1) ? 0.8 : n >= 2 ? 0.55 : 0.2;
      if (var_(12) && n >= 3 && (var_(1) || var_(13))) t += 0.35;
    }
  }
  if (koz) {
    const kn = say(koz).length;
    if (kn >= 2) {
      for (const r of RENKLER) {
        if (r === koz) continue;
        const n = say(r).length;
        if (n === 0) t += Math.min(kn - 1, 2) * 0.6 + 0.2;
        else if (n === 1) t += 0.35;
      }
    }
  }
  return t;
}

/** İhale kararı: sayı (teklif) ya da null (pas). */
export function ihaleKarar(g, seviye, rng) {
  const sec = g.ihaleSecenekleri;
  if (!sec.length) return null;
  const sapma = { kolay: 1.3, normal: 0.55, usta: 0 }[seviye] ?? 0.5;
  const kozTahmin = g.koz ? elTahmini(g.el, g.koz) : Math.max(...RENKLER.map((r) => elTahmini(g.el, r))); // koz henüz seçilmedi: en iyi renkle say
  const tahmin = kozTahmin + 1.0 + (rng() * 2 - 1) * sapma; // +1: ihaleci açar ve oyunu yönetir (kalibre edildi)
  const ust = Math.floor(tahmin); // bu eli güvenle alabileceği en yüksek ihale
  const istek = sec[0];
  if (ust < istek) return null;
  // mevcut en yüksek tekliften bir fazlası (gereksiz yükseltme yapmaz)
  return istek;
}

/** İhale sahibi kozu seçer: eldeki tahmini el sayısını en çok artıran renk (eşitlikte en uzun renk). */
export function kozKarar(g, seviye = 'normal', rng = null) {
  const uzun = (r) => g.el.filter((x) => x.renk === r).length;
  const sirali = RENKLER.slice().sort((x, y) => (elTahmini(g.el, y) - elTahmini(g.el, x)) || (uzun(y) - uzun(x)));
  // kolay bot ara sıra en uzun rengi seçer (en iyi rengi her zaman bulamaz)
  if (seviye === 'kolay' && rng && rng() < 0.3) return RENKLER.slice().sort((x, y) => uzun(y) - uzun(x))[0];
  return sirali[0];
}

/* ---- kart seçimi ---- */
// "değer": kozlar her zaman açık renklerden büyük sayılır
const deger = (k, koz) => guc(k) + (k.renk === koz ? 100 : 0);

function gorulmeyenYuksek(g, k) { // aynı renkte, ne elimde ne oynanmış, k'den büyük kaç kart var
  let n = 0;
  for (let d = 2; d <= 14; d++) {
    if (d <= guc(k)) continue;
    const deg = d === 14 ? 1 : d;
    const id = ({ maca: 'ma', kupa: 'ku', sinek: 'sn', karo: 'ka' })[k.renk] + deg;
    if (g.oynanan.has(id) || g.el.some((x) => x.id === id)) continue;
    n++;
  }
  return n;
}
const gorulmeyen = (g, renk) => {
  const kod = ({ maca: 'ma', kupa: 'ku', sinek: 'sn', karo: 'ka' })[renk];
  let n = 0;
  for (let d = 1; d <= 13; d++) if (!g.oynanan.has(kod + d) && !g.el.some((x) => x.id === kod + d)) n++;
  return n;
};

function acis(g, seviye, rng) {
  const yasal = g.yasal, koz = g.koz;
  const ihaleci = g.ihale.kazanan === g.oyuncu;
  const sayar = seviye === 'usta';
  const usta = (k) => (sayar ? gorulmeyenYuksek(g, k) === 0 : guc(k) === 14);
  const kozsuz = yasal.filter((k) => k.renk !== koz);
  const ustaKartlar = yasal.filter((k) => usta(k) && (k.renk !== koz || sayar));
  const rakipBos = (renk) => g.bosRenk.some((s, i) => i !== g.oyuncu && s.has(renk) && gorulmeyen(g, koz) > 0);
  // 1) Kesin kazandıran kart: kozsuz asları önce; rakiplerin kesme ihtimali düşük rengi seç
  const ac = ustaKartlar.filter((k) => k.renk !== koz).sort((a, b) => (rakipBos(a.renk) - rakipBos(b.renk)) || (gorulmeyen(g, b.renk) - gorulmeyen(g, a.renk)));
  if (ac.length) return ac[0];
  const hedefKalan = ihaleci ? g.ihale.deger - g.kazanilan[g.oyuncu] : 0;
  const elKalan = g.el.length;
  const kozlar = yasal.filter((k) => k.renk === koz);
  if (ihaleci && kozlar.length >= 3 && (g.kirildi || kozsuz.length === 0) && gorulmeyen(g, koz) > 0 && sayar) {
    const buyuk = kozlar.slice().sort((a, b) => guc(b) - guc(a))[0];
    if (usta(buyuk)) return buyuk;
  }
  if (ihaleci && hedefKalan >= elKalan - 1 && kozlar.length && kozlar.some((k) => usta(k))) return kozlar.filter(usta)[0];
  // 2) Kesin kart yoksa: en kısa renkten en küçük kart (ileride kesmek için), rakibin boş olduğu renklerden kaçın
  const havuz = kozsuz.length ? kozsuz : yasal;
  const renkSay = {}; for (const k of g.el) renkSay[k.renk] = (renkSay[k.renk] || 0) + 1;
  const sirali = havuz.slice().sort((a, b) => {
    if (sayar) { const d = rakipBos(a.renk) - rakipBos(b.renk); if (d) return d; }
    return guc(a) - guc(b) || renkSay[a.renk] - renkSay[b.renk];
  });
  if (!ihaleci && g.kazanilan[g.oyuncu] === 0 && elKalan <= 6) { // hiç el alamamak ceza: elindeki en yükseği dene
    const y = havuz.slice().sort((a, b) => guc(b) - guc(a))[0];
    if (y && guc(y) >= 12) return y;
  }
  return sirali[0];
}

function takip(g, seviye, rng) {
  const yasal = g.yasal, koz = g.koz, masa = g.masa;
  const ilk = masa[0].kart.renk;
  const mevcut = masa.filter((m) => m.kart.renk === koz).length
    ? masa.filter((m) => m.kart.renk === koz).reduce((a, m) => (guc(m.kart) > guc(a.kart) ? m : a))
    : masa.filter((m) => m.kart.renk === ilk).reduce((a, m) => (guc(m.kart) > guc(a.kart) ? m : a));
  const gecer = (k) => (k.renk === mevcut.kart.renk ? guc(k) > guc(mevcut.kart) : k.renk === koz);
  const kazananlar = yasal.filter(gecer).sort((a, b) => deger(a, koz) - deger(b, koz));
  const sonOyuncu = masa.length === 3;
  const sayar = seviye === 'usta';
  const dusuk = yasal.slice().sort((a, b) => deger(a, koz) - deger(b, koz));
  if (kazananlar.length) {
    if (sonOyuncu) return kazananlar[0];                       // son oyuncu: en ucuz kazandıran
    if (sayar) {
      const kalanOyuncu = 3 - masa.length;
      const guvenli = kazananlar.find((k) => {
        if (k.renk === koz) return gorulmeyenYuksek(g, k) === 0 || kalanOyuncu === 0;
        const ustte = gorulmeyenYuksek(g, k);
        const kesen = g.bosRenk.some((s, i) => i !== g.oyuncu && s.has(k.renk)) && gorulmeyen(g, koz) > 0;
        return ustte === 0 && !kesen;
      });
      if (guvenli) return guvenli;
      // güvenli yok: gerekliyse en büyükle dene, değilse en küçüğü ver
      const gerek = (g.ihale.kazanan === g.oyuncu) ? (g.ihale.deger - g.kazanilan[g.oyuncu]) >= (g.el.length) - 1 : g.kazanilan[g.oyuncu] === 0;
      return gerek ? kazananlar[kazananlar.length - 1] : dusuk[0];
    }
    if (seviye === 'normal') { // 4. oyuncu olmasa da ucuz kazanan, ama gereksiz As harcamaz
      const ucuz = kazananlar[0];
      if (guc(ucuz) <= 11 || ucuz.renk === koz) return ucuz;
      return kazananlar[kazananlar.length - 1];
    }
    return kazananlar[0];
  }
  // kazanamıyoruz: en küçüğü ver (renk atıyorsak en küçük koz olmayan kartı)
  const kozsuz = dusuk.filter((k) => k.renk !== koz);
  return (kozsuz.length ? kozsuz : dusuk)[0];
}

/** Atılacak kartın id'si. g = gorunum(). */
export function kartSec(g, seviye, rng) {
  const yasal = g.yasal;
  if (!yasal.length) throw new Error('yasal kart yok');
  if (yasal.length === 1) return yasal[0].id;
  if (seviye === 'kolay' && rng() < 0.4) return rast(yasal, rng).id;
  const k = g.masa.length === 0 ? acis(g, seviye, rng) : takip(g, seviye, rng);
  return (k && yasal.some((x) => x.id === k.id) ? k : yasal[0]).id;
}
