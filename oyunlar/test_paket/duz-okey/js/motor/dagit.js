// Gösterge belirleme (iki zar atışlı) ve deste kurma. Saf mantık: arayüz yok, testlenebilir.
// Kural (pagat.com/rummy/okey.html): 106 taş karılır, kapalı 5'erli 21 yığın dizilir, 1 taş artar. Dağıtıcı zar atar:
//  1. zar yığını seçer (yığınlar dağıtıcının satırının solundan sayılır), artan taş o yığının üstüne konur (yığın 6 taş olur).
//  2. zar o yığında ALTTAN kaçıncı taşın gösterge olacağını belirler. Gösterge açılır. Sahte okey çıkarsa iki zar yeniden atılır.
// Kaynaklar tek/iki zar konusunda tutarsız; iki atışlı sürüm uygulanır. Yığınları 4 satıra bölme (dağıtıcının sıradaki
// oyuncuya taşması) yerine tek halka sayılır: zar 1..6 olduğundan yığın 1..6 arasından seçilir.
import { karistir } from './rng.js';
import { TAS_SAYISI, tas, okeyBelirle } from './tas.js';

export const YIGIN_SAYISI = 21;
export const YIGIN_BOY = 5;

/** 1..6 zar değeri. */
export const zarAt = (rng) => 1 + Math.min(5, Math.floor(rng() * 6));

/** Karılmış taşlardan 21 yığın (5'er) + artan taş. */
export function yiginKur(rng) {
  const hepsi = karistir(Array.from({ length: TAS_SAYISI }, (_, i) => i), rng);
  const yiginlar = [];
  for (let i = 0; i < YIGIN_SAYISI; i++) yiginlar.push(hepsi.slice(i * YIGIN_BOY, (i + 1) * YIGIN_BOY));
  return { yiginlar, artan: hepsi[YIGIN_SAYISI * YIGIN_BOY] };
}

/** z1 yığını seçer (1 = ilk yığın), artan taş üstüne konur; z2 alttan sayılan taşı gösterge yapar. */
export function gostergeBul(yiginlar, artan, z1, z2) {
  const yigin = yiginlar[z1 - 1].concat([artan]);
  const gosterge = yigin[z2 - 1];
  return { yigin: z1 - 1, sira: z2 - 1, gosterge, sahte: tas(gosterge).sahte };
}

/**
 * Deste + gösterge. sabit = [z1, z2] verilirse ilk atış o değerlerdir (öğretici/test).
 * Dönen: { deste (kalan 105, deste.pop() ile çekilir), gosterge, okey, zar: { yiginlar, artan, denemeler, yigin, sira } }
 * denemeler: yapılan tüm atışlar (sahte okey çıkınca yeniden atılanlar dahil), sonuncusu geçerli olandır.
 */
export function zarliDeste(rng, sabit = null) {
  const { yiginlar, artan } = yiginKur(rng);
  const denemeler = [];
  let sec = null;
  for (let i = 0; i < 200 && !sec; i++) {
    const z1 = sabit && i === 0 && Number.isInteger(sabit[0]) ? sabit[0] : zarAt(rng);
    const z2 = sabit && i === 0 && Number.isInteger(sabit[1]) ? sabit[1] : zarAt(rng);
    const r = gostergeBul(yiginlar, artan, z1, z2);
    denemeler.push({ z1, z2, yigin: r.yigin, sira: r.sira, tas: r.gosterge, sahte: r.sahte });
    if (!r.sahte) sec = r;
  }
  if (!sec) throw new Error('Gösterge bulunamadı');
  const deste = [];
  yiginlar.forEach((y, i) => { for (const x of y) deste.push(x); if (i === sec.yigin) deste.push(artan); });
  // yığınlardan göstergeyi çıkar; artan taş bir yığına eklendiği için 106 taşın hepsi desteye girdi
  const gi = deste.indexOf(sec.gosterge); deste.splice(gi, 1);
  return { deste, gosterge: sec.gosterge, okey: okeyBelirle(sec.gosterge),
    zar: { yiginlar: yiginlar.map((y) => y.slice()), artan, denemeler, yigin: sec.yigin, sira: sec.sira } };
}

/** Göstergenin aynısı (aynı renk ve sayı) olan DİĞER gerçek taşın kimliği. */
export const gostergeIkizi = (gosterge) => (gosterge + 52) % 104;
