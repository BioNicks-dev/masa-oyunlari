// Okey öğreticisi: sabit dağıtım (hep aynı el), betikli botlar ve 5 adım. Metinler TR + EN.
// Akış: 1) ıstaka 2) okey ve gösterge 3) desteden ya da soldaki atıktan taş çek 4) fazla taşı sağa at 5) per kurup bitir.
import { yeniOyun, elBaslat } from './mantik.js';

// Kimlik = kopya*52 + renk*13 + (sayı-1); renk 0 sarı, 1 mavi, 2 siyah, 3 kırmızı; 104/105 sahte okey.
const I = (k, r, s) => k * 52 + r * 13 + s - 1;
// Gösterge: mavi 5, dolayısıyla okey mavi 6.
export const GOSTERGE = I(0, 1, 5), OKEY_TAS = I(0, 1, 6), SAHTE = 104;
export const FAZLA = [I(0, 2, 2)];                      // siyah 2: atılacak fazla taş
const ADAM = [
  I(0, 0, 3), I(0, 0, 4), I(0, 0, 5),                     // sarı 3-4-5 (seri)
  I(0, 0, 6), I(0, 3, 6), SAHTE,                          // sarı 6, kırmızı 6, sahte okey (= mavi 6): aynı sayı, farklı renk
  I(0, 2, 9), I(0, 2, 10), OKEY_TAS, I(0, 2, 12),         // siyah 9-10-[okey = 11]-12
  I(0, 3, 10), I(0, 3, 11), I(0, 3, 13),                  // kırmızı 10-11-13 (12 gelecek)
  ...FAZLA,
];
const K12 = [I(0, 3, 12), I(1, 3, 12)];                   // tamamlayan taş: iki kopyası da var (deste ve soldaki atık)

/** Betikli oyun: dağıtıcı insan (0), ilk oynayan 1. bot. İnsan 14 taşla çekmeyi bekler; tek turda bitirir. */
export function egitimOyunu() {
  const o = yeniOyun({}, 11);
  o.dagitici = 0; o.egitim = true;
  elBaslat(o);
  const e = o.el;
  const kullanilan = new Set([...ADAM, GOSTERGE, ...K12]);
  const havuz = Array.from({ length: 106 }, (_, i) => i).filter((x) => !kullanilan.has(x));
  const b1 = havuz.splice(0, 15), b2 = havuz.splice(0, 14), b3 = [K12[0], ...havuz.splice(0, 13)];
  e.gosterge = GOSTERGE; e.okey = { renk: 1, sayi: 6 };
  e.eller = [ADAM.slice(), b1, b2, b3];
  e.sira = 1; e.asama = 'at'; e.ilkOyuncu = 1; e.dagitici = 0;
  e.atik = [[], [], [], []]; e.alinan = [[], [], [], []];
  e.ilkTur = [true, true, true, true]; e.gostergeGosteren = []; e.baslangicSkor = o.skor.slice();
  // Deste sondan çekilir: 1. ve 2. taşı botlar, 3. taşı insan çeker (K12). İnsan atıktan alırsa bot3'ün attığı K12 gelir.
  const f1 = havuz.pop(), f2 = havuz.pop();
  e.deste = [...havuz, K12[1], f2, f1];
  // Betik: botlar hep desteden çeker; atacakları taşlar önceden belli (bot3 K12'yi atar: insan soldan alabilir).
  o.betik = { 1: [b1[0]], 2: [b2[0]], 3: [K12[0]] };
  return o;
}
/** Betikli botun atışı. */
export function betikAt(o, p) {
  const e = o.el, id = o.betik[p][0];
  return e.eller[p].includes(id) ? id : e.eller[p][0];
}
/** İnsanın atabileceği taşlar (öğreticide yalnız fazla taş). */
export const izinliAtis = (e) => FAZLA.filter((x) => e.eller[0].includes(x));
export const ikinciTur = () => false;

/* ---------------- Adımlar ---------------- */
export const SOZLUK = {
  tr: {
    istaka: ['Taşlarını ıstakada istediğin gibi diz.'],
    gosterge: ['Gösterge mavi 5, okey mavi 6.'],
    cek: ['Desteden ya da soldaki atıktan bir taş çek.'],
    at: ['Fazla taşı sağa at.'],
    bitir: ['Perleri diz, fazla taşı at.'],
  },
  en: {
    istaka: ['Arrange your tiles on the rack.'],
    gosterge: ['Indicator Blue 5, okey Blue 6.'],
    cek: ['Draw from the pile or the left discard.'],
    at: ['Discard an extra tile to the right.'],
    bitir: ['Build groups, then discard the extra tile.'],
  },
};
export const ADIMLAR = [
  { id: 'istaka', metin: 'istaka', hedef: '#istaka', bekle: 'devam' },
  { id: 'gosterge', metin: 'gosterge', hedef: '#gostergeBuyuk', bekle: 'devam' },
  { id: 'cek', metin: 'cek', hedef: ['#deste', '#pile3'], bekle: { olay: 'cekti' }, yerlesim: 'ust' },
  { id: 'at', metin: 'at', hedef: ['#atikBolge', '#bAt'], bekle: 'devam', yerlesim: 'ust' },
  { id: 'bitir', metin: 'bitir', hedef: ['#istaka', '#atikBolge', '#bAt', '#bPer'], bekle: { olay: 'bitti' }, yerlesim: 'ust' },
];
