// Oyundan bağımsız kart motoru (saf JS, arayüz yok).
// Kart: { id, renk, deger }  renk: sinek|karo|kupa|maca  deger: 1(As)..13(Papaz)

export const RENKLER = ['sinek', 'karo', 'kupa', 'maca'];
const KOD = { sinek: 'sn', karo: 'ka', kupa: 'ku', maca: 'ma' };
const SEMBOL = { sinek: '♣', karo: '♦', kupa: '♥', maca: '♠' };
const RENK_AD = { sinek: 'Sinek', karo: 'Karo', kupa: 'Kupa', maca: 'Maça' };
const ETIKET = { 1: 'A', 11: 'J', 12: 'Q', 13: 'K' };
const DEGER_AD = { 1: 'As', 11: 'Vale', 12: 'Kız', 13: 'Papaz' };

/** 52'lik sıralı deste. */
export function yeniDeste() {
  const deste = [];
  for (const renk of RENKLER) {
    for (let deger = 1; deger <= 13; deger++) deste.push({ id: KOD[renk] + deger, renk, deger });
  }
  return deste;
}

/** Seed'li rastgele sayı üreteci (mulberry32). 0 <= x < 1 döndürür. */
export function seedliRng(tohum) {
  let a = tohum >>> 0;
  const r = function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.durum = () => a;
  r.durumYaz = (v) => { a = v >>> 0; };
  return r;
}

/** Fisher-Yates; yeni dizi döndürür, girdiyi bozmaz. */
export function karistir(deste, rng = Math.random) {
  const d = deste.slice();
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

/** Desteden n kart çeker (en baştan). { kartlar, kalan } */
export function dagit(deste, n) {
  const sayi = Math.min(n, deste.length);
  return { kartlar: deste.slice(0, sayi), kalan: deste.slice(sayi) };
}

/** Kartın gösterim verisi (arayüz bunu çizer). */
export function kartBilgi(kart) {
  return {
    id: kart.id,
    renk: kart.renk,
    deger: kart.deger,
    etiket: ETIKET[kart.deger] || String(kart.deger),
    sembol: SEMBOL[kart.renk],
    kirmizi: kart.renk === 'karo' || kart.renk === 'kupa',
    ad: `${RENK_AD[kart.renk]} ${DEGER_AD[kart.deger] || kart.deger}`,
  };
}

/** Ortaya atılan kart için -4 ile +4 derece arası rastgele düşme açısı döndürür. */
export function dusmeAcisi(rng = Math.random) {
  return ((rng() * 8) - 4).toFixed(2) + 'deg';
}

