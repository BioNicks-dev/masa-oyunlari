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
    istaka: ['Bunlar senin 21 taşın: koyu ahşap ıstakada iki sıra.', 'Bir taşa {eylem} ya da sürükleyerek yerini değiştir.', 'Renkler: sarı, mavi, siyah, kırmızı.'],
    gosterge: ['Gösterge sarı 4: okey, aynı renkte bir büyüğü yani sarı 5.', 'Okey joker taşıdır, sarı noktası vardır.', 'Yıldızlı sahte okey de okey taşının yerine geçer.'],
    cek: ['Sıra sende: bir taş çek.', 'Kapalı desteden ya da solundaki oyuncunun attığı (parlayan) taştan alabilirsin.'],
    at: ['Her tur bir taş atarak biter: taş SAĞINA, sağ alttaki yere gider.', 'Taşa {eylem}, sonra At düğmesine {eylem} ya da taşı oraya sürükle.', 'Okey atmak 101 ceza getirir.'],
    bitir: ['Açmak için perlerin toplamı en az 101 olmalı.', 'Otomatik düğmesi en iyi perleri dizer; sonra Aç\'a {eylem}.', 'Açınca masadaki perlere taş işleyebilirsin.'],
  },
  en: {
    istaka: ['These are your 21 tiles on the dark wooden rack, in two rows.', '{Eylem} or drag a tile to move it.', 'Colors: yellow, blue, black, red.'],
    gosterge: ['The indicator is Yellow 4, so the okey is one higher in the same color: Yellow 5.', 'The okey is a joker and has a yellow dot.', 'The fake okey (star) stands for the okey tile itself.'],
    cek: ['Your turn: draw a tile.', 'Take from the face-down pile, or from the glowing discard of the player on your left.'],
    at: ['Every turn ends with a discard: it goes to your RIGHT, the spot at the bottom right.', '{Eylem} a tile, then {eylem} Discard, or drag the tile there.', 'Discarding an okey costs 101 penalty points.'],
    bitir: ['To open, your groups must add up to at least 101 points.', 'The Auto button arranges the best groups; then {eylem} Open.', 'After opening you can add tiles to the groups on the table.'],
  },
};
export const ADIMLAR = [
  { id: 'istaka', metin: 'istaka', hedef: '#istaka', bekle: 'devam' },
  { id: 'gosterge', metin: 'gosterge', hedef: '#gostergeBuyuk', bekle: 'devam' },
  { id: 'cek', metin: 'cek', hedef: ['#deste', '#pile3'], bekle: { olay: 'cekti' }, yerlesim: 'ust' },
  { id: 'at', metin: 'at', hedef: ['#atikBolge', '#bAt'], bekle: 'devam', yerlesim: 'ust' },
  { id: 'bitir', metin: 'bitir', hedef: ['#istaka', '#bAc', '#bPer'], bekle: { olay: 'acildi' }, yerlesim: 'ust' },
];
