// Pis Yedili oyun mantığı (arayüzden bağımsız, saf JS). 4 oyuncu, masanın kenarlarında: 0 = sen (alt), 1 = sol, 2 = üst, 3 = sağ.
// Oyun yönü başta 0 -> 1 -> 2 -> 3 (ekranda saat yönü); 10'lu yönü ters çevirir. Kural varyantı (varsayılan) KURALLAR.md'de.
import { yeniDeste, karistir, seedliRng } from './motor/kart.js';

export const RENKLER = ['maca', 'kupa', 'sinek', 'karo'];
export const VARSAYILAN_AYARLAR = {
  oyuncuSayisi: 4,     // sen + 3 bot
  elKartSayisi: 7,     // her oyuncuya dağıtılan kart
  yediCezasi: 3,       // 7'li gelince sıradaki kaç kart çeker (üst üste 7 atılırsa birikir: 3, 6, 9...)
  hedef: 100,          // bir oyuncu bu puana ulaşınca oyun biter, en az puanlı kazanır (ayar: 100 / 150 / 200)
  // Elde kalan kartların ceza puanı (referans/arastirma.md B2); sayı kartları yüz değeri
  puan: { vale: 25, yedi: 20, as: 15, kiz: 10, papaz: 10 },
  // Eli son kartla bitirme çarpanı: son kart 7 ise cezalar x3, Vale ise x2
  carpan: { yedi: 3, vale: 2 },
};

export const sonrakiOyuncu = (n, o, yon) => (((o + yon) % n) + n) % n;

/** Elde kalan kartın ceza puanı. */
export function kartPuani(k, ayar = VARSAYILAN_AYARLAR) {
  if (k.deger === 11) return ayar.puan.vale;
  if (k.deger === 7) return ayar.puan.yedi;
  if (k.deger === 1) return ayar.puan.as;
  if (k.deger === 12) return ayar.puan.kiz;
  if (k.deger === 13) return ayar.puan.papaz;
  return k.deger;
}
export const elPuani = (el, ayar) => el.reduce((s, k) => s + kartPuani(k, ayar), 0);
export const ozelMi = (k) => k.deger === 1 || k.deger === 7 || k.deger === 8 || k.deger === 10 || k.deger === 11;

export const RENK_SIRASI = ['maca', 'kupa', 'sinek', 'karo'];
export function elSirala(el) {
  return el.slice().sort((a, b) => RENK_SIRASI.indexOf(a.renk) - RENK_SIRASI.indexOf(b.renk) || a.deger - b.deger);
}

export function yeniOyun(ayar = {}, tohum = 1) {
  const a = { ...VARSAYILAN_AYARLAR, ...ayar, puan: { ...VARSAYILAN_AYARLAR.puan, ...(ayar.puan || {}) }, carpan: { ...VARSAYILAN_AYARLAR.carpan, ...(ayar.carpan || {}) } };
  const rng = seedliRng(tohum);
  return {
    ayar: a, elNo: 0, toplam: new Array(a.oyuncuSayisi).fill(0), gecmis: [],
    dagitici: Math.floor(rng() * a.oyuncuSayisi),
    rng, botRng: seedliRng((tohum ^ 0x85ebca6b) >>> 0),
    el: null, bitti: false, kazanan: null,
  };
}

export function elBaslat(oyun) {
  const a = oyun.ayar, n = a.oyuncuSayisi;
  let deste = karistir(yeniDeste(), oyun.rng);
  const eller = [];
  for (let i = 0; i < n; i++) eller.push(elSirala(deste.splice(0, a.elKartSayisi)));
  // açılış kartı özel (As, 7, 8, 10, Vale) olamaz: altına koy, bir sonrakini aç
  let ilk = deste.pop();
  while (ozelMi(ilk)) { deste.unshift(ilk); ilk = deste.pop(); }
  oyun.el = {
    eller, cekme: deste, atilan: [ilk], renk: ilk.renk, yon: 1, ceza: 0,
    sira: (oyun.dagitici + 1) % n, cekildi: null, kilit: 0, bitti: false, kazanan: null, kilitlendi: false,
    bosRenk: Array.from({ length: n }, () => new Set()), sayac: 0, asBonus: false,
  };
  return oyun.el;
}

/** Sabit dağıtım (öğretici ve testler): eller = kart listeleri, ust = açık kart, cekme = çekme destesi (sondan çekilir). */
export function elKur(oyun, { eller, ust: u, cekme = [], atilan = [], sira = 0, ceza = 0, yon = 1, renk } = {}) {
  const n = oyun.ayar.oyuncuSayisi;
  oyun.el = {
    eller: eller.map((e) => elSirala(e)), cekme: cekme.slice(), atilan: [...atilan, u], renk: renk || u.renk, yon, ceza,
    sira, cekildi: null, kilit: 0, bitti: false, kazanan: null, kilitlendi: false,
    bosRenk: Array.from({ length: n }, () => new Set()), sayac: 0, asBonus: false,
  };
  return oyun.el;
}

export const ust = (el) => el.atilan[el.atilan.length - 1];

/** Kart şu an atılabilir mi? */
export function oynanabilir(el, k) {
  if (el.ceza > 0) return k.deger === 7;                 // ceza varken yalnız 7 ile karşılık verilir
  if (k.deger === 11) return true;                        // Vale her şeyin üstüne
  return k.renk === el.renk || k.deger === ust(el).deger;
}

/** Oyuncunun şu an atabileceği kartlar (çektiği kart varsa yalnız o). */
export function yasalKartlar(el, o) {
  if (el.bitti || el.sira !== o) return [];
  const hepsi = el.eller[o].filter((k) => oynanabilir(el, k));
  if (el.cekildi) return hepsi.filter((k) => k.id === el.cekildi);
  return hepsi;
}

function kartCek(oyun) {
  const el = oyun.el;
  if (!el.cekme.length && el.atilan.length > 1) {          // deste bitti: üstteki hariç atılanları karıştır
    const ustKart = el.atilan.pop();
    el.cekme = karistir(el.atilan, oyun.rng);
    el.atilan = [ustKart];
  }
  return el.cekme.length ? el.cekme.pop() : null;
}

function ilerle(oyun, atla = 0) {
  const el = oyun.el, n = oyun.ayar.oyuncuSayisi;
  let s = sonrakiOyuncu(n, el.sira, el.yon);
  for (let i = 0; i < atla; i++) s = sonrakiOyuncu(n, s, el.yon);
  el.sira = s; el.cekildi = null; el.asBonus = false;
  return s;
}

/** Kartı atar. Vale için renkSecim ('maca'|'kupa'|'sinek'|'karo') şart. */
export function oyna(oyun, o, kartId, renkSecim) {
  const el = oyun.el, a = oyun.ayar;
  if (el.bitti) throw new Error('el bitti');
  if (el.sira !== o) throw new Error('sıra bu oyuncuda değil');
  const kart = el.eller[o].find((k) => k.id === kartId);
  if (!kart) throw new Error('kart elde yok: ' + kartId);
  if (!yasalKartlar(el, o).some((k) => k.id === kartId)) throw new Error('kural dışı kart: ' + kartId);
  if (kart.deger === 11 && !RENKLER.includes(renkSecim)) throw new Error('Vale için renk seçilmeli');

  el.eller[o] = el.eller[o].filter((k) => k.id !== kartId);
  el.atilan.push(kart); el.kilit = 0; el.sayac++;
  const olay = { tur: 'oyna', oyuncu: o, kart, renk: kart.renk, etki: null, atlanan: null, elBitti: false, sonraki: null, yonDegisti: false, tekrar: false };

  if (kart.deger === 11) { el.renk = renkSecim; olay.renk = renkSecim; olay.etki = 'vale'; }
  else el.renk = kart.renk;
  if (kart.deger === 7) { el.ceza += a.yediCezasi; olay.etki = 'yedi'; }
  let atla = 0;
  if (kart.deger === 8) { atla = 1; olay.etki = 'sekiz'; }
  if (kart.deger === 10) { el.yon = -el.yon; olay.etki = 'on'; olay.yonDegisti = true; }
  if (kart.deger === 1) olay.etki = 'as';

  if (el.eller[o].length === 0) {
    el.bitti = true; el.kazanan = o; olay.elBitti = true; el.sira = o;
    return olay;
  }
  if (kart.deger === 1) {                       // As: aynı oyuncu bir kart daha oynar (sıra değişmez)
    el.cekildi = null; el.asBonus = true; olay.tekrar = true; olay.sonraki = o;
    return olay;
  }
  if (atla) olay.atlanan = sonrakiOyuncu(a.oyuncuSayisi, o, el.yon);
  olay.sonraki = ilerle(oyun, atla);
  return olay;
}

/** Kart çekme. Ceza varsa cezanın tamamı çekilir ve sıra geçer. Atacak kart varken çekilemez. */
export function cek(oyun, o) {
  const el = oyun.el, n = oyun.ayar.oyuncuSayisi;
  if (el.bitti) throw new Error('el bitti');
  if (el.sira !== o) throw new Error('sıra bu oyuncuda değil');
  if (el.cekildi) throw new Error('bu turda zaten çekildi');
  const olay = { tur: 'cek', oyuncu: o, cekilen: [], ceza: el.ceza > 0, oynanabilir: false, sonraki: null, yok: false };
  if (el.ceza > 0) {
    for (let i = 0; i < el.ceza; i++) { const k = kartCek(oyun); if (!k) break; olay.cekilen.push(k); }
    el.ceza = 0;
  } else {
    if (el.eller[o].some((k) => oynanabilir(el, k))) throw new Error('atacak kartın var, çekemezsin');
    const k = kartCek(oyun);
    if (k) olay.cekilen.push(k);
  }
  // dışarıdan çekilen kartlar elde sıralı dursun
  if (olay.cekilen.length) {
    el.eller[o] = elSirala(el.eller[o].concat(olay.cekilen)); el.kilit = 0;
    if (!olay.ceza) {  // çekilmeden önce bu renk/değerde atacak kartı yoktu
      el.bosRenk[o].add(el.renk);
    }
  } else { olay.yok = true; el.kilit++; }
  if (!olay.ceza && olay.cekilen.length && oynanabilir(el, olay.cekilen[0])) {
    el.cekildi = olay.cekilen[0].id; olay.oynanabilir = true; olay.sonraki = o;   // aynı oyuncu atabilir ya da pas
    return olay;
  }
  if (el.kilit >= n) { kilidiBitir(oyun); olay.elBitti = true; return olay; }
  olay.sonraki = ilerle(oyun);
  return olay;
}

/** Çektiği (atılabilir) kartı atmak istemeyen oyuncu pas der. */
export function pas(oyun, o) {
  const el = oyun.el;
  if (el.sira !== o || !el.cekildi) throw new Error('pas geçilemez');
  return { tur: 'pas', oyuncu: o, sonraki: ilerle(oyun) };
}

function kilidiBitir(oyun) {
  const el = oyun.el;
  const p = el.eller.map((e) => elPuani(e, oyun.ayar));
  let en = 0; for (let i = 1; i < p.length; i++) if (p[i] < p[en]) en = i;
  el.bitti = true; el.kazanan = en; el.kilitlendi = true;
}

/** Biten elin puanları: kazanan 0, diğerleri elindeki kartların ceza puanı. */
export function elPuanla(oyun) {
  const el = oyun.el, a = oyun.ayar;
  // Eli bitiren son kart 7 ise cezalar x3, Vale ise x2 (kilitle biten elde çarpan yok)
  const son = el.kilitlendi ? null : ust(el);
  const carpan = son && son.deger === 7 ? a.carpan.yedi : son && son.deger === 11 ? a.carpan.vale : 1;
  const delta = el.eller.map((e, i) => (i === el.kazanan ? 0 : elPuani(e, a) * carpan));
  return { delta, kazanan: el.kazanan, kilitlendi: el.kilitlendi, kartlar: el.eller.map((e) => e.length), carpan };
}

export function elBitir(oyun) {
  const r = elPuanla(oyun), n = oyun.ayar.oyuncuSayisi;
  for (let i = 0; i < n; i++) oyun.toplam[i] += r.delta[i];
  oyun.gecmis.push(r);
  oyun.elNo++;
  oyun.dagitici = (oyun.dagitici + 1) % n;
  if (oyun.toplam.some((x) => x >= oyun.ayar.hedef)) {
    oyun.bitti = true;
    const sira = [...Array(n).keys()].sort((x, y) => oyun.toplam[x] - oyun.toplam[y] || r.delta[x] - r.delta[y] || x - y);
    oyun.sirala = sira; oyun.kazanan = sira[0];
  }
  return r;
}

/** Botların gördüğü durum. */
export function gorunum(oyun, o) {
  const el = oyun.el, n = oyun.ayar.oyuncuSayisi;
  return {
    oyuncu: o, n, el: el.eller[o].slice(), ust: ust(el), renk: el.renk, yon: el.yon, ceza: el.ceza,
    cekildi: el.cekildi, asBonus: el.asBonus, yasal: yasalKartlar(el, o), kartSayilari: el.eller.map((e) => e.length),
    sonraki: sonrakiOyuncu(n, o, el.yon), onceki: sonrakiOyuncu(n, o, -el.yon),
    bosRenk: el.bosRenk.map((s) => new Set(s)), cekmeSayisi: el.cekme.length, ayar: oyun.ayar,
    toplam: oyun.toplam.slice(),
  };
}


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

/* ---------- Yarım kalan maç: eller arasında saklanır, sayfa yenilenince aynı puandan sürer ---------- */
export function macKaydi(oyun) {
  if (oyun.bitti || !oyun.elNo) return null;
  return { elNo: oyun.elNo, toplam: [...oyun.toplam], dagitici: oyun.dagitici, ayar: { hedef: oyun.ayar.hedef } };
}
export function macGecerli(m) {
  return !!m && !!m.ayar && Number.isInteger(m.elNo) && m.elNo > 0 && Number.isInteger(m.ayar.hedef) && m.ayar.hedef > 0
    && [0, 1, 2, 3].includes(m.dagitici) && Array.isArray(m.toplam) && m.toplam.length === 4 && m.toplam.every(Number.isFinite);
}
export function macSurdur(m, tohum) {
  const oyun = yeniOyun({ hedef: m.ayar.hedef }, tohum);
  oyun.elNo = m.elNo; oyun.toplam = [...m.toplam]; oyun.dagitici = m.dagitici;
  return oyun;
}
