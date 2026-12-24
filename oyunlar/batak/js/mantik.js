// Batak oyun mantığı (arayüzden bağımsız, saf JS).
// Oyuncular: 0 = sen (alt), 1 = sağ, 2 = karşı (üst), 3 = sol. Oyun saat yönünün tersine döner: 0 -> 1 -> 2 -> 3.
// Kural varyantı KURALLAR.md'de yazılıdır; değişebilen her şey VARSAYILAN_AYARLAR'dadır.
import { yeniDeste, karistir, seedliRng } from './motor/kart.js';

export const VARSAYILAN_AYARLAR = {
  elSayisi: 5,        // oyun kaç elde biter (3 / 5 / 10)
  minIhale: 5,        // en düşük ihale (doğrulanmalı: bazı yerlerde 4)
  maxIhale: 13,
  kozMaca: false,     // false (varsayılan): ihaleyi alan kozu seçer; true: "Koz maça" varyantı, koz hep maça
  hepsiPas: 'zorunlu', // dördü de pas geçerse: 'zorunlu' = ilk konuşan zorunluIhale (4) ile alır; 'yeniden' = eller yeniden dağıtılır
  zorunluIhale: 4,    // herkes pas geçince ilk konuşanın zorunlu ihalesi (gamerules.com: 4)
  enFazlaYenidenDagitim: 2, // üst üste bu kadar yeniden dağıtımdan sonra ilk konuşan zorunlu alır (sonsuz döngü olmasın)
  sifirElCezasi: true, // hiç el almayan (ihale sahibi dışı) ihale kadar puan kaybeder (kullanıcı doğruladı 20 Ara: "ihaleye girmeyip hiç el alamayan cezalandırılır")
};

export const OYUNCU_SAYISI = 4;
export const RENK_SIRASI = ['maca', 'kupa', 'sinek', 'karo']; // elde gösterim sırası (kırmızı/siyah dönüşümlü)
export const sonraki = (o) => (o + 1) % OYUNCU_SAYISI;
export const guc = (k) => (k.deger === 1 ? 14 : k.deger);

export function elSirala(el) {
  return el.slice().sort((a, b) => RENK_SIRASI.indexOf(a.renk) - RENK_SIRASI.indexOf(b.renk) || guc(b) - guc(a));
}

export function yeniOyun(ayar = {}, tohum = 1) {
  const rng = seedliRng(tohum);
  return {
    ayar: { ...VARSAYILAN_AYARLAR, ...ayar },
    elNo: 0, toplam: [0, 0, 0, 0], gecmis: [],
    dagitici: Math.floor(rng() * OYUNCU_SAYISI),
    rng, botRng: seedliRng((tohum ^ 0x9e3779b9) >>> 0),
    el: null, bitti: false, kazanan: null,
  };
}

/** Yeni el: 13'er kart dağıtır, ihale evresini başlatır. */
export function elBaslat(oyun) {
  if (oyun.el && oyun.el.evre !== 'yeniden') oyun.yenidenSayisi = 0;
  const deste = karistir(yeniDeste(), oyun.rng);
  const eller = [0, 1, 2, 3].map((i) => elSirala(deste.slice(i * 13, i * 13 + 13)));
  const ilk = sonraki(oyun.dagitici);
  oyun.el = {
    eller, dagitici: oyun.dagitici, koz: oyun.ayar.kozMaca ? 'maca' : null, kirildi: false, kozSecen: null,
    evre: 'ihale', // ihale | koz | oyun | bitti
    ihale: { sira: ilk, ilk, enYuksek: null, pas: [false, false, false, false], teklif: [null, null, null, null], kazanan: null, deger: null, zorunlu: false },
    sira: ilk, acan: null, masa: [], kazanilan: [0, 0, 0, 0], elSayaci: 0, oynanan: [], sonEl: null,
    bosRenk: [new Set(), new Set(), new Set(), new Set()],
  };
  return oyun.el;
}

/* ---------------- İhale ---------------- */
/** Oyuncunun verebileceği ihale değerleri (artan). Pas her zaman serbest. */
export function ihaleSecenekleri(oyun) {
  const ih = oyun.el.ihale, a = oyun.ayar;
  const en = ih.enYuksek ? ih.enYuksek.deger + 1 : a.minIhale;
  const r = [];
  for (let d = Math.max(en, a.minIhale); d <= a.maxIhale; d++) r.push(d);
  return r;
}

function ihaleyiBitir(oyun, kazanan, deger, zorunlu) {
  const el = oyun.el, ih = el.ihale;
  ih.kazanan = kazanan; ih.deger = deger; ih.zorunlu = !!zorunlu; ih.sira = null;
  el.acan = kazanan; el.sira = kazanan;
  el.evre = oyun.ayar.kozMaca ? 'oyun' : 'koz';
}

/** deger: sayı = ihale, null/0 = pas. { bitti, kazanan, deger } döner. */
export function ihaleVer(oyun, o, deger) {
  const el = oyun.el, ih = el.ihale;
  if (el.evre !== 'ihale') throw new Error('ihale evresi değil');
  if (ih.sira !== o) throw new Error('sıra bu oyuncuda değil');
  if (deger) {
    if (!ihaleSecenekleri(oyun).includes(deger)) throw new Error('geçersiz ihale: ' + deger);
    ih.enYuksek = { oyuncu: o, deger }; ih.teklif[o] = deger;
  } else { ih.pas[o] = true; ih.teklif[o] = 0; }

  const aktif = [0, 1, 2, 3].filter((i) => !ih.pas[i]);
  if (ih.enYuksek && (aktif.length === 1 || ih.enYuksek.deger >= oyun.ayar.maxIhale)) {
    ihaleyiBitir(oyun, ih.enYuksek.oyuncu, ih.enYuksek.deger, false);
  } else if (!ih.enYuksek && aktif.length === 0) {
    if (oyun.ayar.hepsiPas === 'yeniden' && (oyun.yenidenSayisi || 0) < oyun.ayar.enFazlaYenidenDagitim) {
      el.evre = 'yeniden'; ih.sira = null;
      return { bitti: true, yeniden: true, kazanan: null, deger: null, zorunlu: false };
    }
    ih.teklif[ih.ilk] = oyun.ayar.zorunluIhale; // zorunlu (herkes pas geçti)
    ihaleyiBitir(oyun, ih.ilk, oyun.ayar.zorunluIhale, true);
  } else {
    let s = sonraki(o);
    while (ih.pas[s]) s = sonraki(s);
    ih.sira = s; el.sira = s;
  }
  return { bitti: el.evre !== 'ihale', yeniden: false, kazanan: ih.kazanan, deger: ih.deger, zorunlu: ih.zorunlu };
}

/** Herkes pas geçtiyse: dağıtıcı bir sonrakine geçer, eller yeniden dağıtılır. */
export function yenidenDagit(oyun) {
  oyun.yenidenSayisi = (oyun.yenidenSayisi || 0) + 1;
  oyun.dagitici = sonraki(oyun.dagitici);
  return elBaslat(oyun);
}

/** kozMaca=false ise ihale sahibi kozu seçer. */
export function kozSec(oyun, renk) {
  const el = oyun.el;
  if (el.evre !== 'koz') throw new Error('koz evresi değil');
  if (!RENK_SIRASI.includes(renk)) throw new Error('geçersiz koz: ' + renk);
  el.koz = renk; el.kozSecen = el.ihale.kazanan; el.evre = 'oyun';
  return renk;
}

/** Elde bu rengin kaç kartı var (koz seçim penceresi için). */
export const renkSayilari = (el, o) => Object.fromEntries(RENK_SIRASI.map((r) => [r, el.eller[o].filter((k) => k.renk === r).length]));

/** Canlı sayaç için: bu elde kaç el oynandı / kaldı (toplam 13). */
export const KALAN_EL_TOPLAM = 13;
export const kalanEl = (el) => KALAN_EL_TOPLAM - el.elSayaci;

/* ---------------- Oynama ---------------- */
/** Verilen oyuncunun kurala uygun atabileceği kartlar. */
export function yasalKartlar(el, o) {
  const elim = el.eller[o], masa = el.masa, koz = el.koz;
  if (!masa.length) {
    const kozsuz = elim.filter((k) => k.renk !== koz);
    if (!el.kirildi && kozsuz.length) return kozsuz;     // koz kırılmadan koz açılmaz (elde yalnız koz varsa açılır)
    return elim.slice();
  }
  const ilk = masa[0].kart.renk;
  const ayni = elim.filter((k) => k.renk === ilk);
  const enYuksek = (renk) => Math.max(0, ...masa.filter((m) => m.kart.renk === renk).map((m) => guc(m.kart)));
  if (ayni.length) {
    if (ilk !== koz && masa.some((m) => m.kart.renk === koz)) return ayni; // kozla kesildi: büyük atma şartı yok
    const e = enYuksek(ilk), yuksek = ayni.filter((k) => guc(k) > e);
    return yuksek.length ? yuksek : ayni;                // büyük atma zorunluluğu
  }
  const kozlar = elim.filter((k) => k.renk === koz);
  if (kozlar.length) {                                    // renk yoksa koz atmak zorunlu
    const e = enYuksek(koz), yuksek = kozlar.filter((k) => guc(k) > e);
    return e && yuksek.length ? yuksek : kozlar;         // masada koz varsa büyük koz zorunlu
  }
  return elim.slice();
}

/** Kesin eller: sırası gelen oyuncu, dışarıda kalan tüm kartlara karşı elindeki her kartla kazanıyorsa true.
 *  Muhafazakâr: yalnız el başında (masa boş), eller eşitken, elindeki tüm kartlar kozsa ve o kartlardan daha
 *  büyük hiçbir koz dışarıda (oynanmamış) değilse true. durum = gorunum() çıktısı (ya da oyun).
 *  Emin olunamayan durumda false döner. */
export function kesinHepsi(durum, oyuncu) {
  const g = durum && durum.el && durum.el.eller ? gorunum(durum, oyuncu) : durum;   // ham oyun ya da gorunum()
  if (!g || !g.koz || g.oyuncu !== oyuncu) return false;
  if (!g.yasal || !g.el.length || g.yasal.length !== g.el.length) return false;
  if (g.masa.length) return false;                              // yalnız el başında / açarken kesin
  if (!g.elKartSayisi.every((x) => x === g.el.length)) return false;
  if (!g.el.every((k) => k.renk === g.koz)) return false;       // her kart koz olmalı
  const kod = ({ maca: 'ma', kupa: 'ku', sinek: 'sn', karo: 'ka' })[g.koz];
  const elim = new Set(g.el.map((k) => k.id));
  for (const k of g.el) {                                       // her kart için daha büyük koz kalmamalı
    for (let d = guc(k) + 1; d <= 14; d++) {
      const id = kod + (d === 14 ? 1 : d);
      if (elim.has(id)) continue;
      if (g.oynanan && g.oynanan.has(id)) continue;
      return false;
    }
  }
  return true;
}

/** Bir el (4 kart) kazananı: en büyük koz, koz yoksa açılan renkteki en büyük kart. masa: [{oyuncu, kart}] */
export function elKazanani(masa, koz) {
  const ilk = masa[0].kart.renk;
  const kozlar = masa.filter((m) => m.kart.renk === koz);
  const havuz = kozlar.length ? kozlar : masa.filter((m) => m.kart.renk === ilk);
  return havuz.reduce((en, m) => (guc(m.kart) > guc(en.kart) ? m : en));
}

/** Kartı oynar. Olay döner: { oyuncu, kart, elBitti, kazanan, masa, elSonu } */
export function oyna(oyun, o, kartId) {
  const el = oyun.el;
  if (el.evre !== 'oyun') throw new Error('oyun evresi değil');
  if (el.sira !== o) throw new Error('sıra bu oyuncuda değil');
  const yasal = yasalKartlar(el, o);
  const kart = yasal.find((k) => k.id === kartId);
  if (!kart) throw new Error('kural dışı kart: ' + kartId);
  if (el.masa.length) {                                    // renk atılmadıysa o rengi bitirmiş
    const ilk = el.masa[0].kart.renk;
    if (kart.renk !== ilk) el.bosRenk[o].add(ilk);
  }
  el.eller[o] = el.eller[o].filter((k) => k.id !== kartId);
  el.masa.push({ oyuncu: o, kart });
  el.oynanan.push(kart.id);
  if (kart.renk === el.koz) el.kirildi = true;
  const olay = { oyuncu: o, kart, elBitti: false, kazanan: null, masa: null, elSonu: false };
  if (el.masa.length === OYUNCU_SAYISI) {
    const w = elKazanani(el.masa, el.koz);
    el.kazanilan[w.oyuncu]++; el.elSayaci++;
    olay.elBitti = true; olay.kazanan = w.oyuncu; olay.masa = el.masa.slice();
    el.sonEl = olay.masa; el.masa = []; el.sira = w.oyuncu; el.acan = w.oyuncu;
    if (el.elSayaci === 13) { el.evre = 'bitti'; olay.elSonu = true; }
  } else el.sira = sonraki(o);
  return olay;
}

/** Kesin ellerde kalan tüm elleri oyuncuya yazar ve eli bitirir. Yazılan el sayısını döner. */
export function hepsiniAl(oyun, oyuncu) {
  const el = oyun.el;
  if (el.evre !== 'oyun') throw new Error('oyun evresi değil');
  if (el.sira !== oyuncu) throw new Error('sıra bu oyuncuda değil');
  if (!kesinHepsi(gorunum(oyun, oyuncu), oyuncu)) throw new Error('kesin eller değil');
  const n = el.eller[oyuncu].length;
  el.kazanilan[oyuncu] += n;
  el.elSayaci += n;
  el.eller[oyuncu] = [];
  el.masa = [];
  el.evre = 'bitti';
  return n;
}

/* ---------------- Puanlama ---------------- */
/** Puanlama (B1): ihaleci tutturursa aldığı TÜM eller kadar puan alır (+aldığı el), batarsa -ihale;
 *  savunmacı aldığı her el için +1; savunmada hiç el alamayan (sifirElCezasi açıksa) -ihale.
 *  satirlar: el sonu özeti için oyuncu başına döküm. */
export function elPuanla(oyun) {
  const el = oyun.el, ih = el.ihale, a = oyun.ayar;
  const delta = [0, 0, 0, 0], satirlar = [];
  const tuttu = el.kazanilan[ih.kazanan] >= ih.deger;
  for (let i = 0; i < 4; i++) {
    let neden;
    if (i === ih.kazanan) { delta[i] = tuttu ? el.kazanilan[i] : -ih.deger; neden = tuttu ? 'tuttu' : 'yatti'; }
    else if (el.kazanilan[i] === 0 && a.sifirElCezasi) { delta[i] = -ih.deger; neden = 'sifir'; }
    else { delta[i] = el.kazanilan[i]; neden = 'savunma'; }
    const soz = i === ih.kazanan ? ih.deger : (ih.teklif[i] > 0 ? ih.teklif[i] : 0); // 0 = pas
    satirlar.push({ oyuncu: i, ihaleci: i === ih.kazanan, soz, zorunlu: i === ih.kazanan && ih.zorunlu, kazanilan: el.kazanilan[i], puan: delta[i], neden });
  }
  return { delta, tuttu, ihaleci: ih.kazanan, ihale: ih.deger, zorunlu: ih.zorunlu, kozRenk: el.koz, kazanilan: el.kazanilan.slice(), satirlar };
}

/** Eli kapatır: puanı toplama ekler, oyun bitişini ve sonraki dağıtıcıyı belirler. */
export function elBitir(oyun) {
  const r = elPuanla(oyun);
  for (let i = 0; i < 4; i++) oyun.toplam[i] += r.delta[i];
  oyun.gecmis.push(r);
  oyun.elNo++;
  oyun.el.kapandi = true;   // ekrandaki tur numarası bu andan sonra elNo'yu gösterir
  oyun.dagitici = sonraki(oyun.dagitici);
  if (oyun.elNo >= oyun.ayar.elSayisi) {
    oyun.bitti = true;
    let en = 0;
    for (let i = 1; i < 4; i++) {
      if (oyun.toplam[i] > oyun.toplam[en] || (oyun.toplam[i] === oyun.toplam[en] && r.delta[i] > r.delta[en])) en = i;
    }
    oyun.kazanan = en;
    oyun.sirala = [0, 1, 2, 3].sort((x, y) => oyun.toplam[y] - oyun.toplam[x] || r.delta[y] - r.delta[x]);
  }
  return r;
}

/** Botların gördüğü durum (yalnız açık bilgi + kendi eli). */
export function gorunum(oyun, o) {
  const el = oyun.el;
  return {
    oyuncu: o, el: el.eller[o].slice(), masa: el.masa.slice(), koz: el.koz, kirildi: el.kirildi,
    yasal: el.evre === 'oyun' && el.sira === o ? yasalKartlar(el, o) : [],
    ihale: { kazanan: el.ihale.kazanan, deger: el.ihale.deger, teklif: el.ihale.teklif.slice(), enYuksek: el.ihale.enYuksek, sira: el.ihale.sira, pas: el.ihale.pas.slice() },
    ihaleSecenekleri: el.evre === 'ihale' ? ihaleSecenekleri(oyun) : [],
    kazanilan: el.kazanilan.slice(), elSayaci: el.elSayaci,
    oynanan: new Set(el.oynanan), bosRenk: el.bosRenk.map((s) => new Set(s)),
    elKartSayisi: el.eller.map((e) => e.length),
    minIhale: oyun.ayar.minIhale, toplam: oyun.toplam.slice(), dagitici: el.dagitici,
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

/* ---------- Yarım kalan maç: tur aralarında saklanır, sayfa yenilenince kaldığı turdan sürer ---------- */
export function macKaydi(oyun) {
  if (oyun.bitti || !oyun.elNo) return null;
  return { elNo: oyun.elNo, toplam: [...oyun.toplam], dagitici: oyun.dagitici, ayar: { elSayisi: oyun.ayar.elSayisi, kozMaca: !!oyun.ayar.kozMaca } };
}
export function macGecerli(m) {
  return !!m && !!m.ayar && Number.isInteger(m.elNo) && Number.isInteger(m.ayar.elSayisi) && m.elNo > 0 && m.elNo < m.ayar.elSayisi
    && [0, 1, 2, 3].includes(m.dagitici) && Array.isArray(m.toplam) && m.toplam.length === 4 && m.toplam.every(Number.isFinite);
}
export function macSurdur(m, tohum) {
  const oyun = yeniOyun(m.ayar, tohum);
  oyun.elNo = m.elNo; oyun.toplam = [...m.toplam]; oyun.dagitici = m.dagitici;
  return oyun;
}
