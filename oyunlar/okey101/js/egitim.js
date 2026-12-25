// 101 Okey öğreticisi: sabit dağıtım (hep aynı el), betikli botlar, 5 adım. Metinler TR + EN.
// Akış: 1) ıstaka 2) okey ve gösterge 3) desteden ya da soldaki atıktan taş çek 4) taş SAĞA atılır (bilgi) 5) per kur ve aç (101 puan).
import { yeniOyun, elBaslat } from './mantik.js';

const I = (k, r, s) => k * 52 + r * 13 + s - 1;   // kopya, renk (0 sarı, 1 mavi, 2 siyah, 3 kırmızı), sayı
// Gösterge: sarı 4, okey: sarı 5.
export const GOSTERGE = I(0, 0, 4), OKEY_TAS = I(0, 0, 5), SAHTE = 104;
const GRUP13 = [I(0, 0, 13), I(0, 1, 13), I(0, 2, 13)];       // 39
const SERI_K = [I(0, 3, 11), I(0, 3, 12), I(0, 3, 13)];       // 36
const SERI_M = [I(0, 1, 9), I(0, 1, 10), I(0, 1, 11)];        // 30  -> toplam 105 (en az 101)
const ARTIK = [I(0, 0, 1), I(0, 0, 8), I(0, 1, 2), I(0, 1, 6), I(0, 2, 2), I(0, 2, 6), I(0, 3, 2), I(0, 3, 5), I(1, 0, 9), I(1, 2, 8)];
export const ADAM = [...GRUP13, ...SERI_K, ...SERI_M, OKEY_TAS, SAHTE, ...ARTIK];   // 21 taş
const CEKILEN = I(0, 2, 10);                                     // insanın 1. çekeceği taş (işe yaramaz)

/** Betikli oyun: dağıtıcı insan (0), ilk oynayan 1. bot (22 taş). İnsan 21 taşla çekmeyi bekler. */
export function egitimOyunu() {
  const o = yeniOyun({}, 11);
  o.dagitici = 0; o.egitim = true;
  elBaslat(o);
  const e = o.el;
  const kullanilan = new Set([...ADAM, GOSTERGE, CEKILEN]);
  const havuz = Array.from({ length: 106 }, (_, i) => i).filter((x) => !kullanilan.has(x));
  const b1 = havuz.splice(0, 22), b2 = havuz.splice(0, 21), b3 = havuz.splice(0, 21);
  e.gosterge = GOSTERGE; e.okey = { renk: 0, sayi: 5 };
  e.eller = [ADAM.slice(), b1, b2, b3];
  e.sira = 1; e.asama = 'at'; e.ilkOyuncu = 1; e.dagitici = 0;
  e.atik = [[], [], [], []]; e.alinan = [[], [], [], []]; e.masa = []; e.acilan = [false, false, false, false]; e.aciciTur = [null, null, null, null];
  e.alinanAtik = null; e.bu = { acti: false, islendi: 0, aksiyon: false };
  const f1 = havuz.pop(), f2 = havuz.pop();
  e.deste = [...havuz, CEKILEN, f2, f1];
  // Betik: botlar desteden çeker; atacakları taş okey değil (ceza yok).
  const secBot = (l) => l.find((x) => x !== OKEY_TAS && x !== SAHTE);
  o.betik = { 1: secBot(b1), 2: secBot(b2), 3: secBot(b3) };
  return o;
}
export const betikAt = (o, p) => (o.el.eller[p].includes(o.betik[p]) ? o.betik[p] : o.el.eller[p].find((x) => x !== OKEY_TAS && x !== SAHTE));

export const SOZLUK = {
  tr: {
    istaka: ['Taşlarını ıstakada istediğin gibi diz.'],
    gosterge: ['Gösterge sarı 4, okey sarı 5.'],
    cek: ['Desteden çek; soldaki atığı yalnız hemen kullanabiliyorsan al.'],
    at: ['Fazla taşı sağa at.'],
    bitir: ['101 puanlık perleri kur ve aç.'],
  },
  en: {
    istaka: ['Arrange your tiles on the rack.'],
    gosterge: ['Indicator Yellow 4, okey Yellow 5.'],
    cek: ['Draw from the pile; take the left discard only if you can use it at once.'],
    at: ['Discard an extra tile to the right.'],
    bitir: ['Build 101 points of groups, then open.'],
  },
};
export const ADIMLAR = [
  { id: 'istaka', metin: 'istaka', hedef: '#istaka', bekle: 'devam' },
  { id: 'gosterge', metin: 'gosterge', hedef: '#gostergeBuyuk', bekle: 'devam' },
  { id: 'cek', metin: 'cek', hedef: ['#deste', '#desteRozet'], kacin: ['#pile3', '#siraSerit'], bekle: { olay: 'cekti' }, yerlesim: 'alt' },
  { id: 'at', metin: 'at', hedef: ['#atikBolge', '#bAt'], bekle: 'devam', yerlesim: 'ust' },
  { id: 'bitir', metin: 'bitir', hedef: ['#istaka', '#bAc', '#bPer'], kacin: '#siraSerit', bekle: { olay: 'acildi' }, yerlesim: 'ust' },
];
