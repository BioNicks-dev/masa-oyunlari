// 101 Okey oyun mantığı (4 oyuncu: 0 = insan, 1..3 = bilgisayar). Sıra saat yönünün tersine.
// Skor: DÜŞÜK kazanır (ceza puanı). Ayrıntılar ve "doğrulanmalı" maddeleri KURALLAR.md içinde.
import { seedliRng } from './motor/rng.js';
import { jokerMi, kimlik, tas } from './motor/tas.js';
import { zarliDeste } from './motor/dagit.js';
import { perCoz, perGenislet, ciftSec, SEC_101, havuz, secenekler, uygula, geriAl as perGeriAl, ilkTur, anahtar } from './motor/per.js';

export const VARSAYILAN_AYARLAR = {
  elSayisi: 3,            // oynanacak el sayısı (3 / 5 / 11)
  acisPuani: 101,         // el açmak için en az toplam puan
  ciftMin: 5,             // çift açmak için en az çift
  bitirPuan: -101,        // sıradan bitiş ödülü
  acmayanCeza: 202,       // el açmayanın cezası
  jokerCeza: 101,         // elde kalan her okey / okey atma / işlenebilir taş atma cezası
};
export const sonraki = (s) => (s + 1) % 4;
export const onceki = (s) => (s + 3) % 4;

export function yeniOyun(ayar = {}, tohum = 1) {
  const a = { ...VARSAYILAN_AYARLAR, ...ayar };
  const rng = seedliRng(tohum);
  return { ayar: a, rng, botRng: seedliRng((tohum ^ 0x9e3779b9) >>> 0), skor: [0, 0, 0, 0], dagitici: Math.floor(rng() * 4),
    elNo: 0, el: null, bitti: false, siralama: null, galibiyet: [0, 0, 0, 0], gecmis: [] };
}

/** Yeni el: dağıtıcının sonrası 22 taşla başlar ve ilk taşı atar; diğerleri 21. Deste 20 taş. */
export function elBaslat(o) {
  const { deste, gosterge, okey, zar } = zarliDeste(o.rng, o.sabitZar || null);
  const ilk = sonraki(o.dagitici);
  const eller = [[], [], [], []];
  for (let p = 0; p < 4; p++) { const n = p === ilk ? 22 : 21; for (let i = 0; i < n; i++) eller[p].push(deste.pop()); }
  o.elNo++;
  o.el = { deste, gosterge, okey, eller, atik: [[], [], [], []], sira: ilk, asama: 'at', masa: [], acilan: [false, false, false, false],
    aciciTur: [null, null, null, null], acisPuan: [0, 0, 0, 0], cezaEl: [0, 0, 0, 0], alinan: [[], [], [], []], alinanAtik: null, bu: { acti: false, islendi: 0, aksiyon: false },
    bitti: false, sonuc: null, ilkOyuncu: ilk, perSay: 0, zar, dagitici: o.dagitici };
  return o.el;
}

export function gorunum(o, p) {
  const e = o.el, on = onceki(p);
  return { oyuncu: p, el: e.eller[p].slice(), okey: e.okey, gosterge: e.gosterge, sira: e.sira, asama: e.asama,
    atikUst: e.atik[on].length ? e.atik[on][e.atik[on].length - 1] : null, atiklar: e.atik.map((x) => x.slice()),
    alinanlar: e.alinan.map((x) => x.slice()), desteKalan: e.deste.length, masa: e.masa, acilan: e.acilan.slice(), aciciTur: e.aciciTur.slice(),
    alinanAtik: e.sira === p ? e.alinanAtik : null, skorlar: o.skor.slice(), ayar: o.ayar, kimAcildi: e.acilan.some(Boolean), elSayilari: e.eller.map((x) => x.length) };
}

/* ---------------- Per / çift doğrulama ---------------- */
const yuzDeger = (id, okey) => { const k = kimlik(id, okey); return k ? k.sayi : 0; };
/** İki taş masada özdeş mi (aynı renk-sayı; iki gerçek okey de özdeş)? Alınan atığın yerine eldeki ikizi kullanılabilir. */
export function ayniTur(a, b, okey) {
  if (a === b) return true;
  const x = kimlik(a, okey), y = kimlik(b, okey);
  if (x === null || y === null) return x === y;
  return x.renk === y.renk && x.sayi === y.sayi && tas(a).sahte === tas(b).sahte;
}
const atikKullanildiMi = (e, liste) => e.alinanAtik === null || liste.some((x) => ayniTur(x, e.alinanAtik, e.okey));
export const elPuani = (idler, okey) => idler.reduce((a, i) => a + (jokerMi(i, okey) ? 0 : yuzDeger(i, okey)), 0);

/** Çift: iki taş özdeş kimlikte mi (okey her şeyle eşleşir)? */
export function ciftGecerliMi(a, b, okey) {
  const x = kimlik(a, okey), y = kimlik(b, okey);
  if (x === null || y === null) return true;
  return x.renk === y.renk && x.sayi === y.sayi;
}

/**
 * Açış adayı denetimi (arayüz ve bot için; durumu değiştirmez).
 * perler: [[id...], ...]  tur: 'per' | 'cift'
 * -> { gecerli, puan, perler:[perCoz...]|[], hata }
 */
export function acisDene(o, p, perler, tur = 'per') {
  const e = o.el, okey = e.okey, el = e.eller[p];
  const hata = (h) => ({ gecerli: false, puan: 0, perler: [], hata: h });
  if (e.bitti) return hata('bitti');
  if (e.sira !== p || e.asama !== 'at') return hata('sira');
  if (e.acilan[p]) return hata('zatenAcik');
  const hepsi = perler.flat();
  if (new Set(hepsi).size !== hepsi.length) return hata('tekrar');
  if (!hepsi.every((x) => el.includes(x))) return hata('elde');
  if (hepsi.length >= el.length) return hata('birTasKalmali');
  if (!atikKullanildiMi(e, hepsi)) return hata('atikKullan');
  if (tur === 'cift') {
    if (!perler.length || !perler.every((c) => c.length === 2 && ciftGecerliMi(c[0], c[1], okey))) return hata('ciftGecersiz');
    if (perler.length < o.ayar.ciftMin) return hata('ciftAz');
    return { gecerli: true, puan: perler.length, perler: [], hata: null };
  }
  const cozulen = [];
  let puan = 0;
  for (const g of perler) {
    const c = perCoz(g, okey, SEC_101);
    if (!c) return hata('perGecersiz');
    cozulen.push(c); puan += c.puan;
  }
  if (!cozulen.length) return hata('perYok');
  if (puan < o.ayar.acisPuani) return { gecerli: false, puan, perler: cozulen, hata: 'puanAz' };
  return { gecerli: true, puan, perler: cozulen, hata: null };
}

/* ---------------- Hamleler ---------------- */
export function cek(o, kaynak) {
  const e = o.el;
  if (e.bitti || e.asama !== 'cek') throw new Error('Şimdi çekilemez');
  const p = e.sira; let t;
  if (kaynak === 'atik') {
    const k = e.atik[onceki(p)]; if (!k.length) throw new Error('Atık yok');
    const u = k[k.length - 1];
    if (!atikKullanilabilir(o, p, u)) throw new Error('Bu taşı bu turda kullanamazsın');
    t = k.pop(); e.alinan[p].push(t); e.alinanAtik = t;
  } else {
    if (!e.deste.length) throw new Error('Deste bitti');
    t = e.deste.pop();
  }
  e.eller[p].push(t); e.asama = 'at'; e.bu = { acti: false, islendi: 0, aksiyon: false };
  return { oyuncu: p, kaynak, tas: t };
}
/** Atıktan alınan taşı bu turda kullanılabilir mi? Açıkta işleme/yeni per, kapalıda 101/5 çift. */
export function atikKullanilabilir(o, p, u) {
  const e = o.el;
  if (!e || e.bitti || u === undefined || u === null) return false;
  const el = e.eller[p], okey = e.okey;
  const kabul = (id) => ayniTur(id, u, okey);
  if (e.acilan[p]) {
    if (isleAdaylari(o, p, u).length) return true;
    if (e.aciciTur[p] === 'per') {
      const h = [...el, u];
      if (h.length >= 4 && yeniPerAdayi(h, okey, kabul)) return true;
    }
    return false;
  }
  const h = [...el, u];
  if (enIyiAcisKosullu(h, okey, kabul, SEC_101).puan >= o.ayar.acisPuani) return true;
  return !!ciftAcisKosullu(h, okey, kabul, o.ayar.ciftMin);
}

/** Bu elde, kabul edilen bir taşı içeren en az 3 taşlık geçerli bir per var mı? (en az 1 taş dışarıda kalır) */
function yeniPerAdayi(idler, okey, kabul) {
  if (idler.length < 4) return null;
  const n = idler.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) {
    const trio = [idler[i], idler[j], idler[k]];
    if (trio.some(kabul) && perCoz(trio, okey, SEC_101)) return trio;
  }
  return null;
}

/** Kural: 101 puan ya da 5 çift açışında alınan atık (veya ikizi) mutlaka kullanılmalı. */
export function enIyiAcisKosullu(idler, okey, kabul, sec = SEC_101, sinir = 25000) {
  const { pools, jokerler } = havuz(idler, okey);
  const NEG = -Infinity;
  let dugum = 0;
  const memo = new Map();
  function f(kul, birak) {
    const i = ilkTur(pools);
    if (i < 0) {
      if (jokerler.length) birak = true;
      return kul && birak ? { puan: 0, yol: [] } : { puan: NEG, yol: [] };
    }
    const key = anahtar(pools, jokerler.length) + (kul ? '1' : '0') + (birak ? '1' : '0');
    const m = memo.get(key); if (m) return m;
    const sakla = pools[i].pop();
    let en = f(kul, true);
    pools[i].push(sakla);
    if (++dugum < sinir) {
      for (const op of secenekler(pools, jokerler.length, i, sec)) {
        const per = uygula(op, pools, jokerler);
        const kullan = per.siralama.some((x) => kabul(x.id));
        const alt = f(kul || kullan, birak);
        if (alt.puan !== NEG) {
          const toplam = per.puan + alt.puan;
          if (toplam > en.puan) en = { puan: toplam, yol: [per, ...alt.yol] };
        }
        perGeriAl(per, pools, jokerler, op);
      }
    }
    memo.set(key, en);
    return en;
  }
  const sonuc = f(false, false);
  return sonuc.puan === NEG ? { puan: 0, perler: [] } : { puan: sonuc.puan, perler: sonuc.yol };
}

/** Çift açışı için kabul edilen taşı içeren en çok çift (en az 1 taş elde kalır). */
export function ciftAcisKosullu(idler, okey, kabul, ciftMin = 5) {
  const n = idler.length, maxPairs = Math.floor((n - 1) / 2);
  if (maxPairs < ciftMin) return null;
  const hi = idler.findIndex(kabul); if (hi < 0) return null;
  for (let j = 0; j < n; j++) {
    if (j === hi || !ciftGecerliMi(idler[hi], idler[j], okey)) continue;
    const kalan = idler.filter((_, x) => x !== hi && x !== j);
    let ciftler = [[idler[hi], idler[j]], ...ciftSec(kalan, okey).cift];
    if (ciftler.length > maxPairs) ciftler = ciftler.slice(0, maxPairs);
    if (ciftler.length >= ciftMin) return ciftler;
  }
  return null;
}

/** El aç. Başarılıysa {perler:[masaKaydı...]}; geçersizse {hata}. */
export function ac(o, perler, tur = 'per') {
  const e = o.el, p = e.sira;
  const d = acisDene(o, p, perler, tur);
  if (!d.gecerli) return { hata: d.hata, puan: d.puan };
  const onceAcan = e.acilan.some(Boolean);
  const yeni = [];
  if (tur === 'cift') {
    for (const c of perler) {
      const k = c.map((x) => kimlik(x, e.okey)).find(Boolean) || { renk: e.okey.renk, sayi: e.okey.sayi };
      const sira = c.map((x) => ({ id: x, renk: k.renk, sayi: k.sayi, joker: jokerMi(x, e.okey) }));
      yeni.push({ pid: e.perSay++, sahip: p, tur: 'cift', siralama: sira, puan: 0 });
    }
  } else d.perler.forEach((c) => yeni.push({ pid: e.perSay++, sahip: p, tur: c.tur, siralama: c.siralama, puan: c.puan }));
  for (const x of perler.flat()) e.eller[p].splice(e.eller[p].indexOf(x), 1);
  e.masa.push(...yeni);
  e.acilan[p] = true; e.aciciTur[p] = tur; e.acisPuan[p] = d.puan;
  e.bu.acti = true; e.bu.aksiyon = true; e.bu.dahaOnceAcan = onceAcan;
  if (atikKullanildiMi(e, perler.flat())) e.alinanAtik = null;
  return { perler: yeni, puan: d.puan };
}

/** Açmış (per ile açan) oyuncu, elinden yeni seri/grup indirir (puan eşiği yok). En az 1 taş elde kalır. */
export function perKoyDene(o, p, perler) {
  const e = o.el, el = e.eller[p];
  const hata = (h) => ({ gecerli: false, puan: 0, perler: [], hata: h });
  if (e.bitti || e.sira !== p || e.asama !== 'at') return hata('sira');
  if (!e.acilan[p] || e.aciciTur[p] !== 'per') return hata('acik degil');
  const hepsi = perler.flat();
  if (!hepsi.length) return hata('perYok');
  if (new Set(hepsi).size !== hepsi.length) return hata('tekrar');
  if (!hepsi.every((x) => el.includes(x))) return hata('elde');
  if (hepsi.length >= el.length) return hata('birTasKalmali');
  const c = [];
  for (const g of perler) { const x = perCoz(g, e.okey, SEC_101); if (!x) return hata('perGecersiz'); c.push(x); }
  return { gecerli: true, puan: c.reduce((a, x) => a + x.puan, 0), perler: c, hata: null };
}
export function perKoy(o, perler) {
  const e = o.el, p = e.sira, d = perKoyDene(o, p, perler);
  if (!d.gecerli) return { hata: d.hata };
  const yeni = d.perler.map((c) => ({ pid: e.perSay++, sahip: p, tur: c.tur, siralama: c.siralama, puan: c.puan }));
  for (const x of perler.flat()) e.eller[p].splice(e.eller[p].indexOf(x), 1);
  e.masa.push(...yeni);
  if (atikKullanildiMi(e, perler.flat())) e.alinanAtik = null;
  e.bu.aksiyon = true; e.bu.islendi++;
  return { perler: yeni, puan: d.puan };
}

/** Taş masadaki hangi perlere işlenebilir? -> masa indeksleri (yeni per'le birlikte) */
export function isleAdaylari(o, p, id) {
  const e = o.el, out = [];
  if (!e.acilan[p]) return out;
  e.masa.forEach((m, i) => {
    if (m.tur === 'cift') return;                       // çiftler genişletilemez
    const y = perGenislet(m, id, e.okey, SEC_101);
    if (y) out.push(i);
  });
  return out;
}
export function isle(o, id, masaIndeks) {
  const e = o.el, p = e.sira;
  if (e.bitti || e.asama !== 'at' || !e.acilan[p]) return { hata: 'acik degil' };
  if (!e.eller[p].includes(id)) return { hata: 'elde' };
  if (e.eller[p].length <= 1) return { hata: 'birTasKalmali' };
  const m = e.masa[masaIndeks]; if (!m || m.tur === 'cift') return { hata: 'per' };
  const y = perGenislet(m, id, e.okey, SEC_101);
  if (!y) return { hata: 'uymuyor' };
  m.siralama = y.siralama; m.puan = y.puan; m.tur = y.tur;
  e.eller[p].splice(e.eller[p].indexOf(id), 1);
  if (e.alinanAtik !== null && ayniTur(id, e.alinanAtik, e.okey)) e.alinanAtik = null;
  e.bu.islendi++; e.bu.aksiyon = true;
  return { masa: m, indeks: masaIndeks };
}

/** Atış cezası önizlemesi: okey atmak ya da işlenebilir taş atmak (el açıksa) 101. Bitiş taşı hariç. */
export function atisCezasi(o, p, id) {
  const e = o.el;
  if (e.eller[p].length === 1) return 0;                   // bitiş taşı
  if (jokerMi(id, e.okey)) return o.ayar.jokerCeza;
  if (e.acilan[p] && isleAdaylari(o, p, id).length) return o.ayar.jokerCeza;
  return 0;
}
export function at(o, id) {
  const e = o.el;
  if (e.bitti || e.asama !== 'at') throw new Error('Şimdi atılamaz');
  const p = e.sira, el = e.eller[p], i = el.indexOf(id);
  if (i < 0) throw new Error('Taş elde yok');
  if (e.alinanAtik !== null) return { hata: 'atikKullan' };
  const ceza = atisCezasi(o, p, id);
  el.splice(i, 1); e.atik[p].push(id);
  if (ceza) e.cezaEl[p] += ceza;
  const olay = { oyuncu: p, tas: id, ceza, bitti: false, sonuc: null };
  if (el.length === 0) return bitir(o, olay, p);
  e.sira = sonraki(p); e.asama = 'cek'; e.alinanAtik = null; e.bu = { acti: false, islendi: 0, aksiyon: false };
  if (e.deste.length === 0) return bitir(o, olay, null);
  return olay;
}

/** Elde kalan taşların cezası: okey 101, diğerleri yüz değeri. */
export function kalanCeza(o, p) {
  const e = o.el, jokerSay = e.eller[p].filter((x) => jokerMi(x, e.okey)).length;
  return { jokerSay, taban: elPuani(e.eller[p], e.okey) };
}
function bitir(o, olay, kazanan) {
  const e = o.el, A = o.ayar;
  e.bitti = true; e.asama = 'bitti';
  const delta = [0, 0, 0, 0];
  const sonuc = { tur: kazanan === null ? 'deste' : 'bitis', kazanan, okeyAtti: false, cift: false, direkt: false, carpan: 1, deltalar: delta, ayrinti: [] };
  if (kazanan !== null) {
    const son = olay.tas;
    sonuc.okeyAtti = jokerMi(son, e.okey);
    sonuc.cift = e.aciciTur[kazanan] === 'cift';
    sonuc.direkt = e.bu.acti && !e.bu.dahaOnceAcan;       // aynı turda açıp bitirdi, kimse daha önce açmamıştı
    const m = Math.pow(2, (sonuc.okeyAtti ? 1 : 0) + (sonuc.cift ? 1 : 0) + (sonuc.direkt ? 1 : 0));
    sonuc.carpan = m;
    for (let p = 0; p < 4; p++) {
      if (p === kazanan) { delta[p] = A.bitirPuan * m; continue; }
      if (!e.acilan[p]) delta[p] = A.acmayanCeza * m;
      else {
        const k = kalanCeza(o, p);
        delta[p] = k.taban * (e.aciciTur[p] === 'cift' ? 2 : 1) * (sonuc.okeyAtti ? 2 : 1) + k.jokerSay * A.jokerCeza;
      }
    }
  } else if (e.acilan.some(Boolean)) {
    // deste bitti ve en az biri açtı: açmayan 202, açan elindeki taşlar
    for (let p = 0; p < 4; p++) {
      if (!e.acilan[p]) delta[p] = A.acmayanCeza;
      else { const k = kalanCeza(o, p); delta[p] = k.taban * (e.aciciTur[p] === 'cift' ? 2 : 1) + k.jokerSay * A.jokerCeza; }
    }
  }
  for (let p = 0; p < 4; p++) { delta[p] += e.cezaEl[p]; o.skor[p] += delta[p]; }
  sonuc.cezaEl = e.cezaEl.slice(); sonuc.skorlar = o.skor.slice();
  e.sonuc = sonuc; olay.bitti = true; olay.sonuc = sonuc;
  if (kazanan !== null) o.galibiyet[kazanan]++;
  o.gecmis.push({ el: o.elNo, ...sonuc });
  if (o.elNo >= A.elSayisi) {
    o.bitti = true;
    const sira = [0, 1, 2, 3].sort((a, b) => o.skor[a] - o.skor[b] || o.galibiyet[b] - o.galibiyet[a] || a - b);
    o.siralama = sira; o.kazanan = sira[0];
  }
  return olay;
}
export function sonrakiEl(o) { o.dagitici = sonraki(o.dagitici); return elBaslat(o); }
export const yer = (o, p = 0) => (o.siralama ? o.siralama.indexOf(p) + 1 : 0);

/** Elden bitirebilir mi? (bot/ipucu): perler dışında kalan tek taşı atarak biten açış. */
export function ciftAdaylari(idler, okey) { return ciftSec(idler, okey); }
export { tas };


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
  return { elNo: oyun.elNo, skor: [...oyun.skor], dagitici: oyun.dagitici, ayar: { elSayisi: oyun.ayar.elSayisi, zorluk: oyun.ayar.zorluk } };
}
export function macGecerli(m) {
  return !!m && !!m.ayar && Number.isInteger(m.ayar.elSayisi) && ['kolay', 'normal', 'usta'].includes(m.ayar.zorluk)
    && Number.isInteger(m.elNo) && m.elNo > 0 && m.elNo < m.ayar.elSayisi
    && [0, 1, 2, 3].includes(m.dagitici)
    && Array.isArray(m.skor) && m.skor.length === 4 && m.skor.every(Number.isFinite);
}
export function macSurdur(m, tohum) {
  const oyun = yeniOyun(m.ayar, tohum);
  oyun.elNo = m.elNo; oyun.skor = [...m.skor]; oyun.dagitici = m.dagitici;
  return oyun;
}
