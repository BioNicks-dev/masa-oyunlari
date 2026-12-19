// Öğretici için SABİT dağıtım (rastgelelik yok). Sahneler mantik.js'in gerçek kurallarıyla oynanır.
// A: üstte 5 var, elde 5 (adım 1-2). B: Vale her şeyi alır (adım 3). C: yerde tek kart, aynısıyla pişti (adım 4).
import { yeniOyun } from './mantik.js';
import { yeniDeste } from './motor/kart.js';

const K = (id) => {
  const m = id.match(/^(sn|ka|ku|ma)(\d+)$/);
  return { id, renk: { sn: 'sinek', ka: 'karo', ku: 'kupa', ma: 'maca' }[m[1]], deger: Number(m[2]) };
};
export const SAHNELER = {
  A: { yer: ['sn4', 'ma9', 'ku13', 'ka5'], gizli: 3, el0: ['ma5', 'ka2', 'sn12', 'ku8'], el1: ['ma3', 'ku4', 'sn10', 'ka9'], izin: ['ma5'] },
  B: { yer: ['ku3', 'sn8'], gizli: 1, el0: ['ma11', 'ka7', 'sn13', 'ku2'], el1: ['ma6', 'ku4', 'sn10', 'ka9'], izin: ['ma11'] },
  C: { yer: ['sn6'], gizli: 0, el0: ['ka6', 'ma13', 'ku2', 'sn9'], el1: ['ma3', 'ku4', 'sn10', 'ka9'], izin: ['ka6'] },
};
export function ogrOyunu(ad, ayar = {}) {
  const s = SAHNELER[ad], o = yeniOyun(ayar, 1);
  const kullanilan = new Set([...s.yer, ...s.el0, ...s.el1]);
  const yer = s.yer.map(K);
  o.tur = {
    deste: yeniDeste().filter((k) => !kullanilan.has(k.id)).slice(0, 30), yer,
    eller: [s.el0.map(K), s.el1.map(K)], yerGizli: new Set(yer.slice(0, s.gizli).map((k) => k.id)),
    alinan: [[], []], pisti: [0, 0], pistiPuan: [0, 0], sira: 0, sonAlan: null,
    gorulen: new Set([yer[yer.length - 1].id]), bitti: false,
  };
  o.ogretici = true; o.dagitici = 1; o.turNo = 1;
  return o;
}
