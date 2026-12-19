// Pis Yedili botları (4 kişilik masa): 3 seviye. Yalnız görünür bilgiyle karar verir.
// kolay: çoğunlukla rastgele yasal kart; ceza varken 7'si olsa da ara sıra eklemeyip cezayı çeker.
// normal: ağır kartları önce atar, özel kartları rakibe karşı kullanır; 7'si varsa cezaya her zaman ekler (cezayı sıradakine yollar).
// usta: normal + rakiplerin hangi renkte kart çekmek zorunda kaldığını izler, Vale'yi ve 7'yi doğru zamana saklar,
//       Vale ile rengi elindeki özel kartlara ve sıradakinin boş rengine göre seçer, As + bitirici kart ikilisini kovalar.
import { kartPuani, RENKLER } from './mantik.js';

export const SEVIYELER = ['kolay', 'normal', 'usta'];
const rast = (d, rng) => d[Math.floor(rng() * d.length)];

/** Vale ile renk seçimi: elde en çok olan renk; usta ayrıca o renkteki 8/10/As/7 devam kartlarını ve sıradakinin çekmek zorunda kaldığı rengi sayar. */
export function renkSec(g, seviye, rng, haric) {
  const kalan = g.el.filter((k) => k.id !== haric);
  if (seviye === 'kolay') return rast(RENKLER, rng);
  const say = Object.fromEntries(RENKLER.map((r) => [r, 0]));
  const ozel = Object.fromEntries(RENKLER.map((r) => [r, 0]));
  for (const k of kalan) if (k.deger !== 11) { say[k.renk]++; if (k.deger === 1 || k.deger === 8 || k.deger === 10) ozel[k.renk]++; }
  const sonrakiBos = g.bosRenk[g.sonraki];
  const puan = (r) => say[r] * 10 + (seviye === 'usta' ? (sonrakiBos.has(r) ? 6 : 0) + ozel[r] * 3 : 0) + rng();
  return RENKLER.slice().sort((a, b) => puan(b) - puan(a))[0];
}

/** Cezanın üstüne 7 eklemek mantıklı mı? Normal/usta her zaman ekler: ceza sıradakine geçer, eldeki 20 puanlık kart gider. Kolay bot ara sıra çeker. */
export function yediEkle(g, seviye, rng) {
  if (seviye === 'kolay') return rng() >= 0.2;
  return true;
}

function kartPuanla(g, k, seviye, rng) {
  const el = g.el, sonrakiKart = g.kartSayilari[g.sonraki], oncekiKart = g.kartSayilari[g.onceki];
  const saydir = (r) => el.filter((x) => x.renk === r && x.id !== k.id).length;
  let p = kartPuani(k, g.ayar) * 0.7;                       // ağır kartı erken at
  const kalanKart = el.length - 1;
  if (kalanKart === 0) return 1000;
  if (k.deger === 11) p -= 28;                               // Vale kurtarıcıdır (son kart olarak elde kalırsa kesin kazandırır); zorunlu olmadıkça saklanır
  if (g.ceza > 0 && k.deger === 7) p += 20 + g.ceza;         // cezayı rakibe geri yolla (ne kadar büyükse o kadar iyi)
  else if (k.deger === 7) p += sonrakiKart <= 3 ? 24 : 5;
  if (k.deger === 1) {                                        // As: bir kart daha oynama hakkı
    p += 8;
    const sonra = el.filter((x) => x.id !== k.id && (x.renk === k.renk || x.deger === 1 || x.deger === 11));
    if (kalanKart === 1 && sonra.length) p += 400;            // As + eldeki son kart = eli bitirir
    else if (seviye === 'usta' && sonra.length) p += 6;
    else if (seviye === 'usta') p -= 4;                       // As'tan sonra atacak kart yoksa çekmek zorunda kalırız
  }
  if (k.deger === 8) p += sonrakiKart <= 3 ? 20 : 4;
  if (k.deger === 10) p += sonrakiKart <= 3 && oncekiKart > sonrakiKart ? 18 : 3;
  if (k.deger !== 11) p += saydir(k.renk) * 1.8;             // elde çok olan renkte devam et
  if (seviye === 'usta') {
    if (g.bosRenk[g.sonraki].has(k.deger === 11 ? 'x' : k.renk)) p += 7;   // sıradaki bu renkte kart bulamamıştı: çekmek zorunda kalabilir
    if (k.deger === 7 && el.filter((x) => x.deger === 7).length >= 2) p += 4; // 7'leri art arda kullan
  }
  return p + (seviye === 'normal' ? rng() * 3 : 0);
}

/** Bot kararı: { tur: 'oyna', kart: id, renk? } | { tur: 'cek' } | { tur: 'pas' } */
export function karar(g, seviye, rng) {
  if (g.ceza > 0 && g.yasal.length && g.el.length > 1 && !yediEkle(g, seviye, rng)) return { tur: 'cek' };   // 7'si var ama eklemiyor: cezayı çeker
  if (g.cekildi) {                                           // çektiği kart atılabilir
    const k = g.el.find((x) => x.id === g.cekildi);
    if (k && k.deger === 11 && seviye !== 'kolay' && g.el.length > 3) return { tur: 'pas' };
    return k.deger === 11 ? { tur: 'oyna', kart: k.id, renk: renkSec(g, seviye, rng, k.id) } : { tur: 'oyna', kart: k.id };
  }
  const yasal = g.yasal;
  if (!yasal.length) return { tur: 'cek' };
  let secilen;
  if (seviye === 'kolay') {
    secilen = (rng() < 0.7 ? rast(yasal.filter((k) => k.deger !== 11).concat(yasal.length === 1 ? yasal : []), rng) : null) || rast(yasal, rng);
  } else {
    let en = -Infinity;
    for (const k of yasal) { const p = kartPuanla(g, k, seviye, rng); if (p > en) { en = p; secilen = k; } }
  }
  return secilen.deger === 11 ? { tur: 'oyna', kart: secilen.id, renk: renkSec(g, seviye, rng, secilen.id) } : { tur: 'oyna', kart: secilen.id };
}
