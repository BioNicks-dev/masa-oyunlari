// El değerlendirme (bot ve "otomatik diz" için): ele ne kadar "per'e yakın" olduğuna puan verir.
import { havuz, secenekler, uygula, geriAl, ilkTur, anahtar, SEC_DUZ } from './per.js';

export const AG = { tamPer: 3.0, bitisik: 1.05, aralikli: 0.8, ayniSayi: 0.85, ikiz: 0.55, joker: 2.6 };

/**
 * En iyi gruplama: { puan, perler:[per...], ikililer:[[id,id]...], kalan:[id...] }
 * sinir: en çok incelenecek düğüm sayısı (aşılırsa mevcut en iyi ile devam eder).
 */
export function gruplaEn(idler, okey, sec = SEC_DUZ, sinir = 20000) {
  const { pools, jokerler } = havuz(idler, okey);
  let dugum = 0;
  const memo = new Map();
  function f() {
    const i = ilkTur(pools);
    if (i < 0) return { puan: jokerler.length * AG.joker, per: [], ik: [], kal: jokerler.slice() };
    const key = anahtar(pools, jokerler.length);
    const m = memo.get(key); if (m) return m;
    let en = null;
    const tId = pools[i].pop();
    // 1) taş tek başına
    { const alt = f(); en = { puan: alt.puan, per: alt.per, ik: alt.ik, kal: [tId, ...alt.kal] }; }
    pools[i].push(tId);
    if (++dugum < sinir) {
      // 2) tam per
      for (const op of secenekler(pools, jokerler.length, i, sec)) {
        const per = uygula(op, pools, jokerler);
        const alt = f();
        const toplam = per.siralama.length * AG.tamPer + alt.puan;
        if (toplam > en.puan) en = { puan: toplam, per: [per, ...alt.per], ik: alt.ik, kal: alt.kal };
        geriAl(per, pools, jokerler, op);
      }
      // 3) yarım per (iki taş)
      const r = Math.floor(i / 13), s = (i % 13) + 1;
      const dene = (j, deg) => {
        if (j < 0 || j > 51 || pools[j].length === 0) return;
        const a = pools[i].pop(); const b = pools[j].pop();
        const alt = f();
        const toplam = deg + alt.puan;
        if (toplam > en.puan) en = { puan: toplam, per: alt.per, ik: [[a, b], ...alt.ik], kal: alt.kal };
        pools[j].push(b); pools[i].push(a);
      };
      if (s < 13) dene(i + 1, (s === 1 ? AG.bitisik * 0.7 : AG.bitisik) * 2);
      if (s === 13 && sec.birYuksek) dene(r * 13, AG.bitisik * 1.4);
      if (s < 12) dene(i + 2, AG.aralikli * 2);
      for (let c = r + 1; c < 4; c++) dene(c * 13 + s - 1, AG.ayniSayi * 2);
      // ikiz (aynı taş)
      if (pools[i].length >= 2) {
        const a = pools[i].pop(), b = pools[i].pop();
        const alt = f(); const toplam = AG.ikiz * 2 + alt.puan;
        if (toplam > en.puan) en = { puan: toplam, per: alt.per, ik: [[a, b], ...alt.ik], kal: alt.kal };
        pools[i].push(b); pools[i].push(a);
      }
    }
    memo.set(key, en);
    return en;
  }
  const r = f();
  return { puan: r.puan, perler: r.per, ikililer: r.ik, kalan: r.kal };
}

/** Yalnız puan (hızlı). */
export const eldeger = (idler, okey, sec = SEC_DUZ) => gruplaEn(idler, okey, sec).puan;
