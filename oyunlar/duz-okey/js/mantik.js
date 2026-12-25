// Okey oyun mantığı (4 oyuncu: 0 = insan, 1..3 = bilgisayar). Sıra saat yönünün tersine: 0 -> 1 -> 2 -> 3.
import { seedliRng } from './motor/rng.js';
import { jokerMi, kimlik } from './motor/tas.js';
import { zarliDeste, gostergeIkizi } from './motor/dagit.js';
import { bolumle, ciftlerMi, SEC_DUZ } from './motor/per.js';

export const VARSAYILAN_AYARLAR = {
  baslangic: 20,        // herkes bu puandan başlar; biri 0'a inince oyun biter, en yüksek puanlı kazanır
  normalKayip: 2,       // sıradan bitişte rakiplerin her birinin kaybı
  okeyAtarakKayip: 4,   // okey atarak bitişte ("çifte dönme")
  ciftCarpan: 2,        // yedi çift ile bitişte ("çifte gitme") çarpan; okey atarak bitişle birlikte 4 x 2 = 8 (varsayım: çarpım)
  gostergePuan: 1,      // ilk turunda göstergenin aynısını gösteren oyuncu bu kadar puan alır
  oyuncu: 4,
};
export const sonraki = (s) => (s + 1) % 4;
export const onceki = (s) => (s + 3) % 4;

export function yeniOyun(ayar = {}, tohum = 1) {
  const a = { ...VARSAYILAN_AYARLAR, ...ayar };
  const rng = seedliRng(tohum);
  return { ayar: a, rng, botRng: seedliRng((tohum ^ 0x9e3779b9) >>> 0), skor: new Array(4).fill(a.baslangic),
    dagitici: Math.floor(rng() * 4), elNo: 0, galibiyet: [0, 0, 0, 0], el: null, bitti: false, siralama: null, gecmis: [] };
}

/** Yeni el: dağıtıcının sonrası 15 taşla başlar ve ilk taşı atar. */
export function elBaslat(o) {
  const { deste, gosterge, okey, zar } = zarliDeste(o.rng, o.sabitZar || null);
  const ilk = sonraki(o.dagitici);
  const eller = [[], [], [], []];
  for (let p = 0; p < 4; p++) { const n = p === ilk ? 15 : 14; for (let i = 0; i < n; i++) eller[p].push(deste.pop()); }
  o.elNo++;
  o.el = { deste, gosterge, okey, eller, atik: [[], [], [], []], alinan: [[], [], [], []], sira: ilk, asama: 'at', bitti: false, sonuc: null, ilkOyuncu: ilk, son: null, zar, dagitici: o.dagitici,
    ilkTur: [true, true, true, true], gostergeGosteren: [], baslangicSkor: o.skor.slice() };
  return o.el;
}

/** İnsan/bot arayüzü için: o oyuncunun görebildiği durum. */
export function gorunum(o, p) {
  const e = o.el;
  return { oyuncu: p, el: e.eller[p].slice(), okey: e.okey, gosterge: e.gosterge, sira: e.sira, asama: e.asama,
    gostergeGoster: gostergeGosterebilir(o, p), atikUst: e.atik[onceki(p)].length ? e.atik[onceki(p)][e.atik[onceki(p)].length - 1] : null,
    atiklar: e.atik.map((x) => x.slice()), alinanlar: e.alinan.map((x) => x.slice()), desteKalan: e.deste.length, skorlar: o.skor.slice() };
}

/** Çekme: 'deste' ya da 'atik' (öndeki oyuncunun son attığı). */
export function cek(o, kaynak) {
  const e = o.el;
  if (e.bitti || e.asama !== 'cek') throw new Error('Şimdi çekilemez');
  const p = e.sira; let t;
  if (kaynak === 'atik') {
    const k = e.atik[onceki(p)]; if (!k.length) throw new Error('Atık yok');
    t = k.pop(); e.alinan[p].push(t);
  } else {
    if (!e.deste.length) throw new Error('Deste bitti');
    t = e.deste.pop();
  }
  e.eller[p].push(t); e.asama = 'at'; e.son = { tur: 'cek', oyuncu: p, kaynak, tas: t };
  return { oyuncu: p, kaynak, tas: t };
}

/** Elinden (15 taş) atınca kalan 14 taş bitiş mi? 'normal' | 'cift' | null */
export function bitisTuru(idler14, okey) {
  if (idler14.length !== 14) return null;
  if (bolumle(idler14, okey, SEC_DUZ)) return 'normal';
  if (ciftlerMi(idler14, okey)) return 'cift';
  return null;
}
/** 15 taşlı elde bitiren en iyi atış: {id, tur, okeyAtar} | null (okey atarak bitmek önce). */
export function bitisTasi(el15, okey) {
  if (el15.length !== 15) return null;
  let en = null;
  for (const id of new Set(el15)) {
    const kalan = el15.filter((x) => x !== id), t = bitisTuru(kalan, okey);
    if (!t) continue;
    const okeyAtar = jokerMi(id, okey);
    const deger = (okeyAtar ? 2 : 1) * (t === 'cift' ? 2 : 1);
    if (!en || deger > en.deger) en = { id, tur: t, okeyAtar, deger };
  }
  return en;
}

export function at(o, id) {
  const e = o.el;
  if (e.bitti || e.asama !== 'at') throw new Error('Şimdi atılamaz');
  const p = e.sira, el = e.eller[p], i = el.indexOf(id);
  if (i < 0) throw new Error('Taş elde yok');
  el.splice(i, 1); e.atik[p].push(id); e.ilkTur[p] = false;
  const olay = { oyuncu: p, tas: id, bitti: false, sonuc: null };
  const t = bitisTuru(el, e.okey);
  if (t) {
    const okeyAtti = jokerMi(id, e.okey);
    return bitir(o, olay, { tur: 'bitis', kazanan: p, bitisTuru: t, okeyAtti, kayip: hesapKayip(o, t, okeyAtti) });
  }
  e.sira = sonraki(p); e.asama = 'cek'; e.son = { tur: 'at', oyuncu: p, tas: id };
  if (e.deste.length === 0) return bitir(o, olay, { tur: 'berabere', kazanan: null });
  return olay;
}
/** İlk turunda göstergenin aynısı (aynı renk ve sayı, ikinci kopya) elinde olan oyuncu gösterebilir (+1 puan). */
export function gostergeGosterebilir(o, p) {
  const e = o.el;
  if (!e || e.bitti || e.sira !== p || !e.ilkTur[p] || e.gostergeGosteren.includes(p)) return false;
  return e.eller[p].includes(gostergeIkizi(e.gosterge));
}
export function gostergeGoster(o, p) {
  if (!gostergeGosterebilir(o, p)) throw new Error('Gösterge gösterilemez');
  const e = o.el;
  e.gostergeGosteren.push(p); o.skor[p] += o.ayar.gostergePuan;
  return { oyuncu: p, tas: gostergeIkizi(e.gosterge), puan: o.ayar.gostergePuan };
}
function hesapKayip(o, t, okeyAtti) {
  let k = o.ayar.normalKayip;
  if (okeyAtti) k = o.ayar.okeyAtarakKayip;
  if (t === 'cift') k = okeyAtti ? o.ayar.okeyAtarakKayip * o.ayar.ciftCarpan : o.ayar.normalKayip * o.ayar.ciftCarpan;
  return k;
}
function bitir(o, olay, sonuc) {
  const e = o.el;
  e.bitti = true; e.asama = 'bitti';
  if (sonuc.tur === 'bitis') o.galibiyet[sonuc.kazanan]++;
  if (sonuc.tur === 'bitis') for (let p = 0; p < 4; p++) if (p !== sonuc.kazanan) o.skor[p] = Math.max(0, o.skor[p] - sonuc.kayip);
  // deltalar: bu elde değişen puan (kayıp + gösterge bonusu); puan 0'ın altına inmez
  sonuc.deltalar = o.skor.map((x, p) => x - e.baslangicSkor[p]);
  sonuc.gostergeGosteren = e.gostergeGosteren.slice();
  sonuc.ciftGitti = sonuc.bitisTuru === 'cift';
  sonuc.skorlar = o.skor.slice();
  e.sonuc = sonuc; olay.bitti = true; olay.sonuc = sonuc;
  o.gecmis.push({ el: o.elNo, ...sonuc });
  if (o.skor.some((s) => s <= 0)) {
    o.bitti = true;
    const sira = [0, 1, 2, 3].sort((a, b) => o.skor[b] - o.skor[a] || o.galibiyet[b] - o.galibiyet[a] || a - b);
    o.siralama = sira; o.kazanan = sira[0];
  }
  return olay;
}
/** Sonraki ele geç (dağıtıcı sağa kayar). */
export function sonrakiEl(o) { o.dagitici = sonraki(o.dagitici); return elBaslat(o); }

/** İnsanın sıralaması (1..4). */
export const yer = (o, p = 0) => (o.siralama ? o.siralama.indexOf(p) + 1 : 0);
export { kimlik };


/* ---- Geri alma: son oyuncu hamlesinden önceki durumun kopyası ---- */
function kopyaDeger(v) {
  if (Array.isArray(v)) return v.map(kopyaDeger);
  if (v instanceof Set) return new Set([...v].map(kopyaDeger));
  if (v instanceof Map) return new Map([...v].map(([a, b]) => [kopyaDeger(a), kopyaDeger(b)]));
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v)) o[k] = kopyaDeger(v[k]);
    return o;
  }
  return v;
}
const geriAlGecmis = new WeakMap();
export function geriAlKaydet(oyun) {
  if (!oyun || typeof oyun !== 'object') return false;
  const durum = {
    oyun: {}, kullanildi: false,
    rng: oyun.rng && typeof oyun.rng.durum === 'function' ? oyun.rng.durum() : null,
    botRng: oyun.botRng && typeof oyun.botRng.durum === 'function' ? oyun.botRng.durum() : null,
  };
  for (const k of Object.keys(oyun)) durum.oyun[k] = kopyaDeger(oyun[k]);
  geriAlGecmis.set(oyun, durum);
  return true;
}
export function geriAlinabilir(oyun) {
  if (!oyun || !geriAlGecmis.has(oyun)) return false;
  const k = geriAlGecmis.get(oyun);
  if (k.kullanildi || oyun.bitti) return false;
  if (oyun.el && oyun.el.bitti) return false;
  if (oyun.tur && oyun.tur.bitti) return false;
  return true;
}
export function geriAl(oyun, basarili = true) {
  if (!basarili || !geriAlinabilir(oyun)) return false;
  const k = geriAlGecmis.get(oyun);
  for (const a of Object.keys(oyun)) if (!(a in k.oyun)) delete oyun[a];
  for (const a of Object.keys(k.oyun)) oyun[a] = kopyaDeger(k.oyun[a]);
  if (k.rng !== null && oyun.rng && typeof oyun.rng.durumYaz === 'function') oyun.rng.durumYaz(k.rng);
  if (k.botRng !== null && oyun.botRng && typeof oyun.botRng.durumYaz === 'function') oyun.botRng.durumYaz(k.botRng);
  k.kullanildi = true;
  return true;
}
export function geriAlTemizle(oyun) { if (oyun) geriAlGecmis.delete(oyun); }

/* ---------- Yarım kalan maç: el aralarında saklanır, sayfa yenilenince son biten elden sürer ---------- */
export function macKaydi(oyun) {
  if (oyun.bitti || !oyun.elNo) return null;
  return { elNo: oyun.elNo, skor: [...oyun.skor], dagitici: oyun.dagitici, ayar: { zorluk: oyun.ayar.zorluk } };
}
export function macGecerli(m) {
  return !!m && !!m.ayar && ['kolay', 'normal', 'usta'].includes(m.ayar.zorluk)
    && Number.isInteger(m.elNo) && m.elNo > 0
    && [0, 1, 2, 3].includes(m.dagitici)
    && Array.isArray(m.skor) && m.skor.length === 4 && m.skor.every(Number.isFinite);
}
export function macSurdur(m, tohum) {
  const oyun = yeniOyun(m.ayar, tohum);
  oyun.elNo = m.elNo; oyun.skor = [...m.skor]; oyun.dagitici = m.dagitici;
  return oyun;
}
