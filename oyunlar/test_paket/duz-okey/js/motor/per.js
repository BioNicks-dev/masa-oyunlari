// Per (seri / aynı sayı farklı renk) denetimi, bölümleme, en iyi açış.
// Taşlar kimlikle (tas.js) gelir. Okey (joker) her taşın yerine geçer; sahte okey okey taşının kendisidir.
import { tas, kimlik, jokerMi } from './tas.js';

export const SEC_DUZ = { birYuksek: true };    // Düz Okey: 12-13-1 geçerli (1 ya başta ya sonda, 13-1-2 geçersiz)
export const SEC_101 = { birYuksek: false };   // 101 Okey: 1 yalnız en küçük taş

const puanSayi = (p) => (p > 13 ? 1 : p);      // konum 14 = yüksek 1

/** Bir taş listesini {gercek:[{id,renk,sayi}], jokerler:[id]} olarak ayırır. */
function ayir(idler, okey) {
  const gercek = [], jokerler = [];
  for (const id of idler) {
    const k = kimlik(id, okey);
    if (k === null) jokerler.push(id); else gercek.push({ id, renk: k.renk, sayi: k.sayi });
  }
  return { gercek, jokerler };
}

/**
 * Taş kümesi geçerli bir per mi? (sırasız). Geçerliyse en çok puan veren yorumu döndürür:
 * { tur:'seri'|'grup', siralama:[{id,renk,sayi,joker}], puan }  yoksa null.
 */
export function perCoz(idler, okey, sec = SEC_DUZ) {
  const n = idler.length;
  if (n < 3 || n > 13) return null;
  const { gercek, jokerler } = ayir(idler, okey);
  if (gercek.length === 0) return null;
  let en = null;
  // --- seri ---
  const r = gercek[0].renk;
  if (gercek.every((g) => g.renk === r)) {
    const sonMax = sec.birYuksek ? 14 : 13;
    for (let s = 1; s + n - 1 <= sonMax; s++) {
      const e = s + n - 1, yer = new Array(n).fill(null);
      let uygun = true;
      for (const g of gercek) {
        let p = g.sayi;
        if (g.sayi === 1 && e === 14) p = 14;
        if (p < s || p > e || yer[p - s]) { uygun = false; break; }
        yer[p - s] = g;
      }
      if (!uygun) continue;
      let ji = 0, puan = 0;
      const sira = yer.map((g, i) => {
        const p = s + i; puan += puanSayi(p);
        return g ? { id: g.id, renk: r, sayi: puanSayi(p), joker: false } : { id: jokerler[ji++], renk: r, sayi: puanSayi(p), joker: true };
      });
      if (!en || puan > en.puan) en = { tur: 'seri', siralama: sira, puan };
    }
  }
  // --- grup ---
  if (n <= 4) {
    const sy = gercek[0].sayi;
    const renkler = new Set(gercek.map((g) => g.renk));
    if (gercek.every((g) => g.sayi === sy) && renkler.size === gercek.length) {
      const bos = [0, 1, 2, 3].filter((c) => !renkler.has(c));
      let ji = 0;
      const sira = gercek.map((g) => ({ id: g.id, renk: g.renk, sayi: sy, joker: false }));
      for (const jid of jokerler) sira.push({ id: jid, renk: bos[ji++], sayi: sy, joker: true });
      sira.sort((a, b) => a.renk - b.renk);
      const puan = sy * n;
      if (!en || puan > en.puan) en = { tur: 'grup', siralama: sira, puan };
    }
  }
  return en;
}

/** Var olan per'e bir taş eklenebilir mi? Yeni per'i döndürür (yorum yeniden kurulur), yoksa null. */
export function perGenislet(per, id, okey, sec = SEC_DUZ) {
  return perCoz([...per.siralama.map((x) => x.id), id], okey, sec);
}

/* ---------------- Seçenek üretici (bölümleme ve açış için ortak) ---------------- */
// Havuz: pools[k] = o türdeki taş kimlikleri (k = renk*13+sayi-1), jokerler = joker kimlikleri.
function havuz(idler, okey) {
  const pools = Array.from({ length: 52 }, () => []);
  const jokerler = [];
  for (const id of idler) {
    const k = kimlik(id, okey);
    if (k === null) jokerler.push(id); else pools[k.renk * 13 + k.sayi - 1].push(id);
  }
  return { pools, jokerler };
}
const anahtar = (pools, nj) => { let s = String(nj); for (let i = 0; i < 52; i++) s += pools[i].length; return s; };

/** i. türden başlayan (o türün en küçük kalan taşı) tüm per seçenekleri. slot: {k:türİndeksi|-1, renk, sayi} */
function secenekler(pools, nj, i, sec) {
  const out = [];
  const r = Math.floor(i / 13), s = (i % 13) + 1;
  // seriler [a,b]
  const sonMax = sec.birYuksek ? 14 : 13;
  const kind = (p) => r * 13 + (p > 13 ? 0 : p - 1);
  for (let a = Math.max(1, s - nj); a <= s; a++) {
    for (let b = Math.max(s, a + 2); b <= sonMax; b++) {
      const len = b - a + 1;
      if (len > 13) break;
      // t (i. tür) kullanılmalı: s>1 için a<=s<=b yeter; s==1 için a==1 ya da b==14 (yüksek 1)
      if (s === 1 && a !== 1 && b !== 14) continue;
      if (s === 1 && a === 1 && b === 14) continue;
      const slots = []; let jn = 0, ok = true;
      for (let p = a; p <= b; p++) {
        const k = kind(p);
        // 1 hem alçak hem yüksek kullanılamaz (uzunluk sınırı zaten engeller)
        if (p === 1 && b === 14) { ok = false; break; }
        if (pools[k].length > 0 && !(p === 14 && s !== 1 && false)) slots.push({ k, renk: r, sayi: puanSayi(p) });
        else { jn++; slots.push({ k: -1, renk: r, sayi: puanSayi(p) }); }
      }
      if (!ok || jn > nj) continue;
      // aynı türden iki kez gerekmesin (ör. 1 hem p=1 hem p=14)
      const kullan = {}; let cakisma = false;
      for (const sl of slots) if (sl.k >= 0) { kullan[sl.k] = (kullan[sl.k] || 0) + 1; if (kullan[sl.k] > pools[sl.k].length) cakisma = true; }
      if (cakisma) continue;
      out.push({ tur: 'seri', slots, jn });
    }
  }
  // yüksek 1: (r,1) taşı 12-13-1 gibi serinin sonunda
  if (s === 1 && sec.birYuksek) {
    for (let a = 2; a <= 12; a++) {
      const slots = []; let jn = 0;
      for (let p = a; p <= 14; p++) {
        const k = kind(p);
        if (p < 14 && pools[k].length > 0) slots.push({ k, renk: r, sayi: p });
        else if (p === 14) slots.push({ k: i, renk: r, sayi: 1 });
        else { jn++; slots.push({ k: -1, renk: r, sayi: p }); }
      }
      if (jn <= nj) out.push({ tur: 'seri', slots, jn });
    }
  }
  // gruplar: sayı s, farklı renkler
  const digerler = [0, 1, 2, 3].filter((c) => c !== r && pools[c * 13 + s - 1].length > 0);
  for (let mask = 0; mask < (1 << digerler.length); mask++) {
    const sec2 = digerler.filter((_, j) => mask & (1 << j));
    for (let m = 0; m <= Math.min(2, nj); m++) {
      const toplam = 1 + sec2.length + m;
      if (toplam < 3 || toplam > 4) continue;
      const slots = [{ k: i, renk: r, sayi: s }];
      for (const c of sec2) slots.push({ k: c * 13 + s - 1, renk: c, sayi: s });
      const kul = new Set([r, ...sec2]);
      const bos = [0, 1, 2, 3].filter((c) => !kul.has(c));
      for (let j = 0; j < m; j++) slots.push({ k: -1, renk: bos[j], sayi: s });
      out.push({ tur: 'grup', slots, jn: m });
    }
  }
  return out;
}
const slotPuan = (op) => op.slots.reduce((a, s) => a + s.sayi, 0);
function uygula(op, pools, jokerler) { // taşları havuzdan al, per'i oluştur
  const siralama = op.slots.map((sl) => ({ id: sl.k >= 0 ? pools[sl.k].pop() : jokerler.pop(), renk: sl.renk, sayi: sl.sayi, joker: sl.k < 0 }));
  return { tur: op.tur, siralama, puan: slotPuan(op) };
}
function geriAl(per, pools, jokerler, op) {
  for (let j = per.siralama.length - 1; j >= 0; j--) {
    const sl = op.slots[j], x = per.siralama[j];
    if (sl.k >= 0) pools[sl.k].push(x.id); else jokerler.push(x.id);
  }
}
const ilkTur = (pools) => { for (let i = 0; i < 52; i++) if (pools[i].length) return i; return -1; };

/**
 * Tüm taşlar perlere tam olarak bölünebilir mi? Bölünebiliyorsa per listesi, yoksa null.
 * (Düz Okey'de bitiş denetimi: 14 taş.)
 */
export function bolumle(idler, okey, sec = SEC_DUZ) {
  const { pools, jokerler } = havuz(idler, okey);
  const basarisiz = new Set();
  const yol = [];
  function coz() {
    const i = ilkTur(pools);
    if (i < 0) return jokerler.length === 0;
    const key = anahtar(pools, jokerler.length);
    if (basarisiz.has(key)) return false;
    for (const op of secenekler(pools, jokerler.length, i, sec)) {
      const per = uygula(op, pools, jokerler);
      yol.push(per);
      if (coz()) return true;
      yol.pop(); geriAl(per, pools, jokerler, op);
    }
    basarisiz.add(key);
    return false;
  }
  return coz() ? yol.slice() : null;
}

/** Yedi çift ile bitiş (Düz Okey): 14 taş, 7 özdeş çift. Okey her taşla çift olur. Çiftleri döndürür ya da null. */
export function ciftlerMi(idler, okey) {
  const r = ciftSec(idler, okey);
  return idler.length >= 2 && r.cift.length * 2 === idler.length ? r.cift : null;
}

/** Elde yapılabilecek en çok çift. { cift:[[id,id],...], artan:[id...] } (okey eşleşmesi dahil). */
export function ciftSec(idler, okey) {
  const { pools, jokerler } = havuz(idler, okey);
  const cift = [], artan = [], js = jokerler.slice();
  for (let k = 0; k < 52; k++) {
    const p = pools[k].slice();
    while (p.length >= 2) cift.push([p.pop(), p.pop()]);
    if (p.length === 1) { if (js.length) cift.push([p.pop(), js.pop()]); else artan.push(p.pop()); }
  }
  while (js.length >= 2) cift.push([js.pop(), js.pop()]);
  artan.push(...js);
  return { cift, artan };
}

/**
 * 101 için en iyi açış: ayrık perlerin toplam puanı en çok olan seçim. En az 1 taş elde kalmalı.
 * { puan, perler:[per...] }  (perler: perCoz biçimi)
 */
export function enIyiAcis(idler, okey, sec = SEC_101, sinir = 12000) {
  const { pools, jokerler } = havuz(idler, okey);
  let dugum = 0;
  const memo = new Map();
  function f() {
    const i = ilkTur(pools);
    if (i < 0) return { puan: 0, yol: [] };
    const key = anahtar(pools, jokerler.length);
    const m = memo.get(key); if (m) return m;
    // bu taşı elde bırak
    const sakla = pools[i].pop();
    let en = f();
    pools[i].push(sakla);
    if (++dugum < sinir) {
      for (const op of secenekler(pools, jokerler.length, i, sec)) {
        const per = uygula(op, pools, jokerler);
        const alt = f();
        const toplam = per.puan + alt.puan;
        if (toplam > en.puan) en = { puan: toplam, yol: [per, ...alt.yol] };
        geriAl(per, pools, jokerler, op);
      }
    }
    memo.set(key, en);
    return en;
  }
  let sonuc = f();
  const kullanilan = sonuc.yol.reduce((a, p) => a + p.siralama.length, 0);
  if (kullanilan >= idler.length && idler.length > 0) { // hepsi kullanıldı: bir taşı elde bırak
    let enSon = { puan: 0, perler: [] };
    for (const id of new Set(idler)) {
      const kalan = idler.filter((x) => x !== id);
      const alt = enIyiAcis(kalan, okey, sec, sinir);
      if (alt.puan > enSon.puan) enSon = alt;
    }
    return enSon;
  }
  return { puan: sonuc.puan, perler: sonuc.yol };
}

/** Taşın yüz değeri (101'de elde kalan taş puanı): okey = temsil ettiği değil; elde kalırken 101 ayrı hesaplanır. */
export const yuzDegeri = (id, okey) => { const k = kimlik(id, okey); return k ? k.sayi : 0; };
export { jokerMi, kimlik, tas, havuz, secenekler, uygula, geriAl, ilkTur, anahtar, slotPuan };
