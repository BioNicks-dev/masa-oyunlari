// Tohumlu rastgele sayı üreteci (mulberry32). Aynı tohum = aynı oyun.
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
export function karistir(dizi, rng) {
  const a = dizi.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
