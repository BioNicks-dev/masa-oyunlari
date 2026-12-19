// 106 taş: 2 x (4 renk x 1..13) + 2 sahte okey. Taşlar tamsayı kimliğiyle (0..105) taşınır.
//  id = kopya*52 + renk*13 + (sayi-1)   (0..103),   104 ve 105 = sahte okey
import { karistir } from './rng.js';

export const RENKLER = ['sari', 'mavi', 'siyah', 'kirmizi'];
export const TAS_SAYISI = 106;

const TABLO = [];
for (let id = 0; id < 104; id++) {
  const k = id % 52;
  TABLO.push({ id, renk: Math.floor(k / 13), sayi: (k % 13) + 1, sahte: false });
}
TABLO.push({ id: 104, renk: -1, sayi: 0, sahte: true });
TABLO.push({ id: 105, renk: -1, sayi: 0, sahte: true });

/** Kimlikten taş bilgisi: {id, renk, sayi, sahte} */
export const tas = (id) => TABLO[id];

/** Gösterge taşından okey (joker) belirlenir: aynı renk, bir fazla sayı (13 -> 1). */
export function okeyBelirle(gostergeId) {
  const g = TABLO[gostergeId];
  if (g.sahte) throw new Error('Gösterge sahte okey olamaz');
  return { renk: g.renk, sayi: (g.sayi % 13) + 1 };
}
/** Gerçek okey (joker) taşı mı? Sahte okey joker DEĞİLDİR. */
export const jokerMi = (id, okey) => { const t = TABLO[id]; return !t.sahte && t.renk === okey.renk && t.sayi === okey.sayi; };
/** Taşın per'de temsil ettiği kimlik. Joker için null; sahte okey = okey taşının kendisi. */
export function kimlik(id, okey) {
  const t = TABLO[id];
  if (t.sahte) return { renk: okey.renk, sayi: okey.sayi };
  if (t.renk === okey.renk && t.sayi === okey.sayi) return null;
  return { renk: t.renk, sayi: t.sayi };
}
/** Tür indeksi 0..51 (renk*13 + sayi-1) */
export const tur = (k) => k.renk * 13 + k.sayi - 1;

/** Karıştırılmış deste + gösterge. Gösterge sahte okey çıkarsa taşı geri koyup tekrar çeker. */
export function desteKur(rng) {
  const hepsi = karistir(Array.from({ length: TAS_SAYISI }, (_, i) => i), rng);
  let gi = 0;
  while (TABLO[hepsi[gi]].sahte) gi++;
  const gosterge = hepsi.splice(gi, 1)[0];
  return { deste: hepsi, gosterge, okey: okeyBelirle(gosterge) };
}
