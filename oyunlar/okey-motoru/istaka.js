// Istaka: satır x sütun yuvalı raf. yuva[i] = taş kimliği ya da null.
// Bir "grup" = aynı satırda yan yana (arası boş olmayan) taşlar.
import { tas, kimlik } from './tas.js';
import { gruplaEn } from './degerlendir.js';
import { SEC_DUZ, enIyiAcis, ciftSec } from './per.js';

export function yeniIstaka(sut, satir) { return { sut, satir, yuva: new Array(sut * satir).fill(null) }; }
export const tasIdleri = (ist) => ist.yuva.filter((x) => x !== null);
export const yeriBul = (ist, id) => ist.yuva.indexOf(id);

/** İlk boş yuvaya ekler; yer yoksa false. */
export function ekle(ist, id) {
  const i = ist.yuva.indexOf(null);
  if (i < 0) return false;
  ist.yuva[i] = id; return true;
}
/** En sağdaki boş yuvaya ekler; eklendiği yuvanın indeksini (yer yoksa -1) döndürür. */
export function ekleSaga(ist, id) {
  for (let i = ist.yuva.length - 1; i >= 0; i--) if (ist.yuva[i] === null) { ist.yuva[i] = id; return i; }
  return -1;
}
export function cikar(ist, id) {
  const i = ist.yuva.indexOf(id);
  if (i >= 0) ist.yuva[i] = null;
  return i >= 0;
}
/** Taşı hedef yuvaya taşır; hedef doluysa yer değiştirir. */
export function tasi(ist, id, hedef) {
  const k = ist.yuva.indexOf(id);
  if (k < 0 || hedef < 0 || hedef >= ist.yuva.length || k === hedef) return false;
  const diger = ist.yuva[hedef];
  ist.yuva[hedef] = id; ist.yuva[k] = diger;
  return true;
}
/** Taşı hedef yuvaya sokar; doluysa aradaki taşları satırda sağa (olmazsa sola) kaydırarak yer açar. */
export function araya(ist, id, hedef) {
  const k = ist.yuva.indexOf(id);
  if (k < 0 || k === hedef) return false;
  if (ist.yuva[hedef] === null) return tasi(ist, id, hedef);
  const satir = Math.floor(hedef / ist.sut), bas = satir * ist.sut, son = bas + ist.sut - 1;
  const kopya = ist.yuva.slice(); kopya[k] = null;
  // sağda boş yuva ara
  let b = -1;
  for (let j = hedef; j <= son; j++) if (kopya[j] === null) { b = j; break; }
  if (b >= 0) { for (let j = b; j > hedef; j--) kopya[j] = kopya[j - 1]; kopya[hedef] = id; ist.yuva = kopya; return true; }
  for (let j = hedef; j >= bas; j--) if (kopya[j] === null) { b = j; break; }
  if (b >= 0) { for (let j = b; j < hedef; j++) kopya[j] = kopya[j + 1]; kopya[hedef] = id; ist.yuva = kopya; return true; }
  return tasi(ist, id, hedef);
}

/** Yan yana gruplar (aynı satırda ardışık dolu yuvalar). Her grup taş kimlik listesi. */
export function gruplar(ist) {
  const out = [];
  for (let r = 0; r < ist.satir; r++) {
    let cur = [];
    for (let c = 0; c < ist.sut; c++) {
      const v = ist.yuva[r * ist.sut + c];
      if (v === null) { if (cur.length) out.push(cur); cur = []; } else cur.push(v);
    }
    if (cur.length) out.push(cur);
  }
  return out;
}

/** Sıralı jetonlardan (taş kimliği ya da null=boşluk) ıstakayı kurar; sığmazsa kompakt dizer. */
export function jetondanKur(ist, jetonlar) {
  const yeni = new Array(ist.sut * ist.satir).fill(null);
  // parçalara böl
  const parcalar = []; let cur = [];
  for (const j of jetonlar) { if (j === null) { if (cur.length) parcalar.push(cur); cur = []; } else cur.push(j); }
  if (cur.length) parcalar.push(cur);
  let r = 0, c = 0, tasma = false;
  for (const p of parcalar) {
    let parca = p;
    while (parca.length) {
      if (c > 0 && parca.length > ist.sut - c) { // bu satıra sığmıyor
        if (parca.length <= ist.sut && r + 1 < ist.satir) { r++; c = 0; } else if (ist.sut - c < 1) { r++; c = 0; }
      }
      if (r >= ist.satir) { tasma = true; break; }
      const yer = ist.sut - c, al = parca.slice(0, yer);
      for (const x of al) yeni[r * ist.sut + c++] = x;
      parca = parca.slice(al.length);
      if (parca.length) { r++; c = 0; }
    }
    if (tasma) break;
    if (c < ist.sut) c++; else { r++; c = 0; }   // parçalar arası boşluk
  }
  if (tasma) { // kompakt
    const hepsi = jetonlar.filter((x) => x !== null);
    const k = new Array(ist.sut * ist.satir).fill(null);
    hepsi.forEach((x, i) => { k[i] = x; });
    ist.yuva = k; return false;
  }
  ist.yuva = yeni; return true;
}
/** Satır-sütun sayısı değişince düzeni korur. */
export function yenidenBoyutla(ist, sut, satir) {
  const j = [];
  let bosluk = false;
  for (const v of ist.yuva) {
    if (v === null) { bosluk = true; continue; }
    if (bosluk && j.length) j.push(null);
    bosluk = false; j.push(v);
  }
  // satır sonları da ayraç sayılsın
  const jet = []; 
  for (let r = 0; r < ist.satir; r++) {
    let any = false;
    for (let c = 0; c < ist.sut; c++) {
      const v = ist.yuva[r * ist.sut + c];
      if (v === null) { if (any && jet[jet.length - 1] !== null) jet.push(null); } else { jet.push(v); any = true; }
    }
    if (any && jet[jet.length - 1] !== null) jet.push(null);
  }
  ist.sut = sut; ist.satir = satir;
  jetondanKur(ist, jet);
}

const renkSayi = (okey) => (a, b) => {
  const ka = tas(a), kb = tas(b);
  const ja = kimlik(a, okey) === null ? 1 : 0, jb = kimlik(b, okey) === null ? 1 : 0;
  if (ja !== jb) return ja - jb;
  const x = kimlik(a, okey) || { renk: 9, sayi: 0 }, y = kimlik(b, okey) || { renk: 9, sayi: 0 };
  void ka; void kb;
  return x.renk - y.renk || x.sayi - y.sayi || a - b;
};
const sayiRenk = (okey) => (a, b) => {
  const ja = kimlik(a, okey) === null ? 1 : 0, jb = kimlik(b, okey) === null ? 1 : 0;
  if (ja !== jb) return ja - jb;
  const x = kimlik(a, okey) || { renk: 9, sayi: 0 }, y = kimlik(b, okey) || { renk: 9, sayi: 0 };
  return x.sayi - y.sayi || x.renk - y.renk || a - b;
};

/** mod: 'renk' (renge göre seri sırası), 'sayi' (sayıya göre), 'per' (perleri bulup grupla) */
export function diz(ist, okey, mod, sec = SEC_DUZ) {
  const idler = tasIdleri(ist);
  let jet = [];
  if (mod === 'acis' || mod === 'cift') {
    // acis: önce en çok puanlı açış perleri; cift: önce çiftler. Sonra kalanlar 'per' gibi gruplanır.
    let oncelik = [];
    if (mod === 'acis') oncelik = enIyiAcis(idler, okey, sec).perler.map((p) => p.siralama.map((x) => x.id));
    else oncelik = ciftSec(idler, okey).cift;
    const kul = new Set(oncelik.flat());
    const kalan = idler.filter((x) => !kul.has(x));
    const g = gruplaEn(kalan, okey, sec);
    const parcalar = [...oncelik, ...g.perler.map((p) => p.siralama.map((x) => x.id)), ...(mod === 'acis' ? g.ikililer : [])];
    for (const p of parcalar) jet.push(...p, null);
    const yedek = jet.slice();
    const art = (mod === 'acis' ? g.kalan : [...g.ikililer.flat(), ...g.kalan]).slice().sort(renkSayi(okey));
    jet.push(...art);
    if (!jetondanKur(ist, jet)) {
      // sığmadı: öncelikli parçalar boşluklu dizilir, artanlar kalan boş yuvalara (parçalara bitişik olmayanlara öncelik) dağıtılır
      const y1 = [];
      for (const p of oncelik) y1.push(...p, null);
      const gerisi = [...g.perler.flatMap((p) => p.siralama.map((x) => x.id)), ...(mod === 'acis' ? g.ikililer.flat() : []), ...art];
      if (jetondanKur(ist, y1)) {
        const n = ist.yuva.length, bos = [];
        for (let i = 0; i < n; i++) if (ist.yuva[i] === null) bos.push(i);
        const sut = ist.sut, komsuPer = (i) => { const c = i % sut; return (c > 0 && ist.yuva[i - 1] !== null) || (c < sut - 1 && ist.yuva[i + 1] !== null); };
        const guvenli = bos.filter((i) => !komsuPer(i)), digeri = bos.filter((i) => komsuPer(i));
        const sira = [...guvenli, ...digeri];
        if (gerisi.length <= sira.length) {
          const kul = sira.slice(0, gerisi.length).sort((x, y) => x - y);
          gerisi.forEach((x, k) => { ist.yuva[kul[k]] = x; });
          return;
        }
      }
      const y2 = parcalar.flatMap((p) => p); jetondanKur(ist, [...y2, ...art]);
    }
    return;
  }
  if (mod === 'per') {
    const g = gruplaEn(idler, okey, sec);
    const perIds = g.perler.map((p) => p.siralama.map((x) => x.id));
    const kalan = g.kalan.slice().sort(renkSayi(okey));
    const ik = g.ikililer;
    for (const p of perIds) { jet.push(...p, null); }
    const yedek = jet.slice();
    for (const p of ik) { jet.push(...p, null); }
    jet.push(...kalan);
    if (!jetondanKur(ist, jet)) { // sığmadı: ikilileri ve artanları boşluksuz dizelim
      for (const p of ik) yedek.push(...p);
      yedek.push(...kalan);
      jetondanKur(ist, yedek);
    }
    return;
  } else {
    const s = idler.slice().sort(mod === 'sayi' ? sayiRenk(okey) : renkSayi(okey));
    // renkte aynı renk gruplarını boşlukla ayır, sayıda aynı sayıları
    let onceki = null;
    for (const id of s) {
      const k = kimlik(id, okey);
      const anahtar = k === null ? 'j' : mod === 'sayi' ? k.sayi : k.renk;
      if (onceki !== null && anahtar !== onceki) jet.push(null);
      jet.push(id); onceki = anahtar;
    }
  }
  jetondanKur(ist, jet);
}
