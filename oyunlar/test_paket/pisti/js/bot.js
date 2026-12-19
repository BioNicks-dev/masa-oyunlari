// Bilgisayar rakip. Yalnız gorunum() çıktısını görür (kendi eli + açık kartlar).
import { puanKart } from './mantik.js';

export const SEVIYELER = ['kolay', 'normal', 'usta'];
const rastgeleSec = (dizi, rng) => dizi[Math.floor(rng() * dizi.length)];

function alirMi(kart, yer) {
  const ust = yer[yer.length - 1];
  return !!ust && (kart.deger === 11 || kart.deger === ust.deger);
}
// Yerdeki bilinen kartların puanı (gizli kart = null, ortalama ~0.3 sayılır)
function yerDegeri(yer, a) {
  return yer.reduce((s, k) => s + (k ? puanKart(k, a) : 0.3), 0);
}
function pistiMi(kart, yer, a) {
  const ust = yer[yer.length - 1];
  return yer.length === 1 && (kart.deger === ust.deger || a.valeIleTekKartPisti);
}

function kolay(g, rng) { return rastgeleSec(g.el, rng).id; }

function normal(g, rng) {
  const a = g.ayar, { el, yer } = g;
  const alanlar = el.filter((k) => alirMi(k, yer));
  const pistiler = alanlar.filter((k) => pistiMi(k, yer, a));
  if (pistiler.length) {
    // Önce Vale'siz pişti (Vale'yi sakla), yoksa Vale-Vale
    return (pistiler.find((k) => k.deger !== 11) || pistiler[0]).id;
  }
  const deger = yerDegeri(yer, a);
  const duz = alanlar.filter((k) => k.deger !== 11);
  if (duz.length && (deger >= 1 || yer.length >= 2)) return rastgeleSec(duz, rng).id;
  const vale = alanlar.find((k) => k.deger === 11);
  if (vale && (deger >= 2 || yer.length >= 3)) return vale.id;
  // Alamıyor ya da almaya değmiyor: en değersiz kartı at, Vale'yi ve puanlıları sakla
  const adaylar = el.filter((k) => !alanlar.includes(k) || k.deger !== 11);
  const havuz = adaylar.length ? adaylar : el;
  const en = Math.min(...havuz.map((k) => puanKart(k, a) + (k.deger === 11 ? 5 : 0)));
  return rastgeleSec(havuz.filter((k) => puanKart(k, a) + (k.deger === 11 ? 5 : 0) === en), rng).id;
}

// Usta: görülmeyen kartlardan rakibin elinde eşleşme olasılığını kestirir.
function usta(g, rng) {
  const a = g.ayar, { el, yer, gorulen } = g;
  const bilinmeyen = 52 - gorulen.size;
  const sayac = (f) => { let n = 0; for (const id of gorulen) if (f(id)) n++; return n; };
  const kalanDeger = (d) => 4 - sayac((id) => Number(id.slice(2)) === d);
  const kalanVale = kalanDeger(11);
  const h = g.rakipElSayisi;
  // N bilinmeyen kartın içinde m tanesinden en az biri h kartlık elde var mı
  const olasilik = (m) => {
    if (m <= 0 || bilinmeyen <= 0 || h <= 0) return 0;
    let p = 1;
    for (let i = 0; i < h; i++) p *= Math.max(0, (bilinmeyen - m - i) / (bilinmeyen - i));
    return 1 - p;
  };
  let enIyi = null, enSkor = -Infinity;
  for (const k of el) {
    let skor;
    if (alirMi(k, yer)) {
      const deger = yerDegeri(yer, a) + puanKart(k, a);
      skor = deger + (yer.length + 1) * 0.35;
      if (pistiMi(k, yer, a)) skor += (k.deger === 11 ? a.valeValePistiPuan : a.pistiPuan);
      if (k.deger === 11 && !pistiMi(k, yer, a)) {
        // Vale değerlidir: küçük yığına harcama
        skor -= 1.2 + (yer.length < 3 && deger < 2 ? 1.5 : 0);
      }
    } else {
      // Atıp yerde bırakırsak rakip alabilir
      const yeniDeger = yerDegeri(yer, a) + puanKart(k, a);
      const pEsles = olasilik(kalanDeger(k.deger));
      const pVale = olasilik(kalanVale);
      const yeniSayi = yer.length + 1;
      const pistiRiski = yer.length === 0 ? a.pistiPuan * pEsles : 0;
      skor = -(pEsles * (yeniDeger + yeniSayi * 0.35) + pVale * (yeniDeger + yeniSayi * 0.35) * 0.6 + pistiRiski);
      if (k.deger === 11) skor -= 2; // Vale'yi boş yere atma
    }
    skor += rng() * 0.01;
    if (skor > enSkor) { enSkor = skor; enIyi = k; }
  }
  return enIyi.id;
}

export function botSec(gorunum, seviye, rng = Math.random) {
  if (!gorunum.el.length) throw new Error('Elde kart yok');
  if (seviye === 'kolay') return kolay(gorunum, rng);
  if (seviye === 'usta') return usta(gorunum, rng);
  return normal(gorunum, rng);
}
