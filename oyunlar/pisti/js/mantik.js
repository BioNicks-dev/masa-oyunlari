// Pişti kural mantığı (saf JS, arayüzsüz). Kurallar için bkz. KURALLAR.md
import { yeniDeste, karistir, seedliRng, dagit } from './motor/kart.js';

/** Yöreden yöreye değişen kurallar burada toplanır. */
export const VARSAYILAN_AYARLAR = {
  hedef: 101,                 // oyun hedefi (51/101/151)
  pistiPuan: 10,              // normal pişti
  valeValePistiPuan: 20,      // Vale ile Vale üstüne pişti
  valeIleTekKartPisti: false, // tek (Vale olmayan) kart üstüne Vale ile almak pişti sayılsın mı
  puanAs: 1,
  puanVale: 1,
  puanSinek2: 2,
  puanKaro10: 3,
  cogunlukPuan: 3,            // en çok kart alana
  ilkAcikValeYenidenDagit: true, // yerdeki açık kart Vale ise baştan dağıt
  yerBaslangicKart: 4,
  elKart: 4,
};

export const puanKart = (k, a) =>
  (k.deger === 1 ? a.puanAs : 0) + (k.deger === 11 ? a.puanVale : 0) +
  (k.id === 'sn2' ? a.puanSinek2 : 0) + (k.id === 'ka10' ? a.puanKaro10 : 0);

export function yeniOyun(ayar = {}, tohum = Date.now()) {
  return {
    ayar: { ...VARSAYILAN_AYARLAR, ...ayar },
    rng: seedliRng(tohum),
    botRng: seedliRng(tohum + 7919),
    toplam: [0, 0], turNo: 0, dagitici: 1, // 0 = insan, 1 = bilgisayar
    tur: null, bitti: false, kazanan: null,
    pistiStreak: 0, turnStartTime: null, speedBonus: 0,
  };
}

/** Yeni bir 52 kartlık el (tur) başlatır. İlk oynayan = dağıtıcının karşısı. */
export function turBaslat(oyun) {
  const a = oyun.ayar;
  let deste, yer;
  for (;;) {
    deste = karistir(yeniDeste(), oyun.rng);
    const y = dagit(deste, a.yerBaslangicKart);
    yer = y.kartlar; deste = y.kalan;
    if (!(a.ilkAcikValeYenidenDagit && yer[yer.length - 1].deger === 11)) break;
  }
  const eller = [[], []];
  for (let i = 0; i < 2; i++) {
    const d = dagit(deste, a.elKart);
    eller[i] = d.kartlar; deste = d.kalan;
  }
  const t = {
    deste, yer, eller,
    yerGizli: new Set(yer.slice(0, -1).map((k) => k.id)), // sadece en üst açık
    alinan: [[], []], pisti: [0, 0], pistiPuan: [0, 0],
    sira: (oyun.dagitici + 1) % 2, sonAlan: null,
    gorulen: new Set([yer[yer.length - 1].id]), bitti: false,
  };
  oyun.turNo++;
  oyun.tur = t;
  return t;
}

/** Bir oyuncunun hamlesi. Olay nesnesi döner (arayüz animasyonu için). */
export function oyna(oyun, oyuncu, kartId) {
  const t = oyun.tur, a = oyun.ayar;
  if (t.bitti) throw new Error('El bitti');
  if (t.sira !== oyuncu) throw new Error('Sıra bu oyuncuda değil');
  const idx = t.eller[oyuncu].findIndex((k) => k.id === kartId);
  if (idx < 0) throw new Error('Kart elde yok');
  const kart = t.eller[oyuncu].splice(idx, 1)[0];
  const yerOnce = t.yer.map((k) => ({ kart: k, gizli: t.yerGizli.has(k.id) }));
  const ust = t.yer[t.yer.length - 1];
  t.gorulen.add(kart.id);

  const olay = { oyuncu, kart, yerOnce, aldi: false, alinan: [], pisti: false, pistiPuan: 0,
                 yeniDagitim: false, turBitti: false };
  if (ust && (kart.deger === 11 || kart.deger === ust.deger)) {
    olay.aldi = true;
    const tek = t.yer.length === 1;
    const valeVale = kart.deger === 11 && ust.deger === 11;
    if (tek && (kart.deger === ust.deger || a.valeIleTekKartPisti)) {
      olay.pisti = true;
      olay.pistiPuan = valeVale ? a.valeValePistiPuan : a.pistiPuan;
      t.pisti[oyuncu]++; t.pistiPuan[oyuncu] += olay.pistiPuan;
    }
    olay.alinan = [...t.yer, kart];
    t.alinan[oyuncu].push(...olay.alinan);
    olay.alinan.forEach((k) => t.gorulen.add(k.id));
    t.yer = []; t.yerGizli.clear(); t.sonAlan = oyuncu;
  } else {
    t.yer.push(kart);
  }
  if (oyuncu === 0) {
    oyun.pistiStreak = olay.pisti ? (oyun.pistiStreak || 0) + 1 : 0;
  } else if (olay.pisti) {
    oyun.pistiStreak = 0;
  }
  t.sira = 1 - oyuncu;

  if (t.eller[0].length === 0 && t.eller[1].length === 0) {
    if (t.deste.length > 0) {
      for (let i = 0; i < 2; i++) {
        const d = dagit(t.deste, a.elKart);
        t.eller[i] = d.kartlar; t.deste = d.kalan;
      }
      olay.yeniDagitim = true;
    } else {
      // Yerde kalanlar en son alan oyuncuya gider (kimse almadıysa son oynayana).
      const alan = t.sonAlan === null ? oyuncu : t.sonAlan;
      olay.kalanlar = t.yer.slice();
      olay.kalanlariAlan = alan;
      t.alinan[alan].push(...t.yer);
      t.yer = []; t.yerGizli.clear();
      t.bitti = true; olay.turBitti = true;
    }
  }
  return olay;
}

/** Elin puan dökümü. */
export function turPuanla(t, a) {
  const r = [0, 1].map((i) => {
    const k = t.alinan[i];
    const x = { kartSayisi: k.length, as: 0, vale: 0, sinek2: 0, karo10: 0 };
    for (const c of k) {
      if (c.deger === 1) x.as += a.puanAs;
      if (c.deger === 11) x.vale += a.puanVale;
      if (c.id === 'sn2') x.sinek2 = a.puanSinek2;
      if (c.id === 'ka10') x.karo10 = a.puanKaro10;
    }
    x.kartPuani = x.as + x.vale + x.sinek2 + x.karo10;
    x.pisti = t.pisti[i]; x.pistiPuan = t.pistiPuan[i];
    return x;
  });
  const [p0, p1] = r;
  p0.cogunluk = p0.kartSayisi > p1.kartSayisi ? a.cogunlukPuan : 0;
  p1.cogunluk = p1.kartSayisi > p0.kartSayisi ? a.cogunlukPuan : 0;
  for (const x of r) x.toplam = x.kartPuani + x.cogunluk + x.pistiPuan;
  return r;
}

/** Eli bitirir: puanları toplama ekler, oyun bitişini denetler. */
export function turuBitir(oyun) {
  const r = turPuanla(oyun.tur, oyun.ayar);
  oyun.toplam[0] += r[0].toplam; oyun.toplam[1] += r[1].toplam;
  const [s0, s1] = oyun.toplam, h = oyun.ayar.hedef;
  if ((s0 >= h || s1 >= h) && s0 !== s1) { oyun.bitti = true; oyun.kazanan = s0 > s1 ? 0 : 1; }
  oyun.dagitici = 1 - oyun.dagitici;
  return r;
}

/** Bota (ya da ipucuna) verilen, gizli bilgi içermeyen görünüm. */
export function gorunum(oyun, oyuncu) {
  const t = oyun.tur, gorulen = new Set(t.gorulen);
  t.eller[oyuncu].forEach((k) => gorulen.add(k.id));
  return {
    ayar: oyun.ayar, oyuncu,
    el: t.eller[oyuncu].slice(),
    yer: t.yer.map((k) => (t.yerGizli.has(k.id) ? null : k)), // gizli kart = null
    gorulen,
    rakipElSayisi: t.eller[1 - oyuncu].length,
    destedeKalan: t.deste.length,
  };
}
export { seedliRng };

/** Canlı puan (el boyunca görünen): kart puanları + pişti puanı. "En çok kart" bonusu yalnız el sonunda eklenir. */
export function canliPuan(t, a, oyuncu) {
  const k = t.alinan[oyuncu];
  const kartPuani = k.reduce((s, c) => s + puanKart(c, a), 0);
  return { kartSayisi: k.length, kartPuani, pistiPuan: t.pistiPuan[oyuncu], toplam: kartPuani + t.pistiPuan[oyuncu] };
}
/** Bir hamlenin (olay) canlı puana kattığı: alınan kartların puanı + pişti puanı. */
export function olayPuani(olay, a) {
  return (olay.alinan || []).reduce((s, c) => s + puanKart(c, a), 0) + (olay.pistiPuan || 0);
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
  if (oyun.bitti || !oyun.turNo) return null;
  return { turNo: oyun.turNo, toplam: [...oyun.toplam], dagitici: oyun.dagitici, hedef: oyun.ayar.hedef };
}
export function macGecerli(m) {
  return !!m && Number.isInteger(m.turNo) && m.turNo > 0 && [0, 1].includes(m.dagitici) && [51, 101, 151].includes(m.hedef)
    && Array.isArray(m.toplam) && m.toplam.length === 2 && m.toplam.every(Number.isFinite);
}
export function macSurdur(m, tohum) {
  const oyun = yeniOyun({ hedef: m.hedef }, tohum);
  oyun.turNo = m.turNo; oyun.toplam = [...m.toplam]; oyun.dagitici = m.dagitici;
  return oyun;
}
