// Testlerde ortak: motor kodundan BAĞIMSIZ yazılmış yavaş per denetçisi.
import { kimlik } from '../tas.js';
export const id = (k, r, s) => k * 52 + r * 13 + s - 1;   // kopya, renk, sayı
/* ---- Bağımsız (yavaş, saf) per denetçisi: okeyleri 52 türden her birine ata ---- */
export function bagimsizPerMi(idler, okey, sec) {
  const gercek = [], joker = [];
  for (const i of idler) { const k = kimlik(i, okey); if (k) gercek.push(k); else joker.push(i); }
  const n = idler.length; if (n < 3) return false;
  const turler = []; for (let r = 0; r < 4; r++) for (let s = 1; s <= 13; s++) turler.push({ renk: r, sayi: s });
  const atamalar = joker.length === 0 ? [[]] : joker.length === 1 ? turler.map((x) => [x]) : turler.flatMap((x) => turler.map((y) => [x, y]));
  for (const at of atamalar) {
    const hepsi = [...gercek, ...at];
    if (grupMu(hepsi) || seriMi(hepsi, sec)) return true;
  }
  return false;
}
export function grupMu(t) { if (t.length < 3 || t.length > 4) return false; return t.every((x) => x.sayi === t[0].sayi) && new Set(t.map((x) => x.renk)).size === t.length; }
export function seriMi(t, sec) {
  if (t.length < 3 || t.length > 13 || !t.every((x) => x.renk === t[0].renk)) return false;
  const sy = t.map((x) => x.sayi).sort((a, b) => a - b);
  if (new Set(sy).size !== sy.length) return false;
  const dizi = (a) => a.every((v, i) => i === 0 || v === a[i - 1] + 1);
  if (dizi(sy)) return true;
  if (sec.birYuksek && sy[0] === 1) { const y = sy.slice(1).concat([14]); if (dizi(y)) return true; }
  return false;
}

