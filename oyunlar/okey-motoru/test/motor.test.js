import test from 'node:test';
import assert from 'node:assert/strict';
import { seedliRng, karistir } from '../rng.js';
import { tas, desteKur, okeyBelirle, jokerMi, kimlik, TAS_SAYISI } from '../tas.js';
import { perCoz, perGenislet, bolumle, ciftlerMi, ciftSec, enIyiAcis, SEC_DUZ, SEC_101 } from '../per.js';
import { gruplaEn } from '../degerlendir.js';
import { yeniIstaka, ekle, cikar, tasi, araya, gruplar, diz, yenidenBoyutla, tasIdleri } from '../istaka.js';

import { id, bagimsizPerMi } from './yardimci.js';
const SAHTE1 = 104, SAHTE2 = 105;
const OKEY = { renk: 0, sayi: 5 };                  // sarı 5 okey
const J1 = id(0, 0, 5), J2 = id(1, 0, 5);            // gerçek okeyler

test('106 taş: 104 renkli + 2 sahte, kimlikler benzersiz', () => {
  let sahte = 0; const goruldu = new Set();
  for (let i = 0; i < TAS_SAYISI; i++) {
    const t = tas(i); if (t.sahte) sahte++; else goruldu.add(t.renk * 13 + t.sayi);
  }
  assert.equal(sahte, 2); assert.equal(goruldu.size, 52);
  for (let r = 0; r < 4; r++) for (let s = 1; s <= 13; s++) assert.equal([...Array(104).keys()].filter((i) => tas(i).renk === r && tas(i).sayi === s).length, 2);
});
test('gösterge bir fazlası okey; 13 ise 1', () => {
  assert.deepEqual(okeyBelirle(id(0, 2, 4)), { renk: 2, sayi: 5 });
  assert.deepEqual(okeyBelirle(id(0, 1, 13)), { renk: 1, sayi: 1 });
  assert.throws(() => okeyBelirle(SAHTE1));
});
test('okey: gerçek okey joker, sahte okey okey taşının kendisi', () => {
  assert.equal(jokerMi(J1, OKEY), true); assert.equal(jokerMi(SAHTE1, OKEY), false);
  assert.equal(kimlik(J1, OKEY), null);
  assert.deepEqual(kimlik(SAHTE1, OKEY), { renk: 0, sayi: 5 });
  assert.deepEqual(kimlik(id(0, 1, 5), OKEY), { renk: 1, sayi: 5 });
});
test('deste: gösterge hiçbir zaman sahte okey, taşlar toplamda 106', () => {
  for (let s = 1; s <= 200; s++) {
    const d = desteKur(seedliRng(s));
    assert.equal(tas(d.gosterge).sahte, false);
    assert.equal(d.deste.length, 105);
    assert.equal(new Set([...d.deste, d.gosterge]).size, 106);
  }
});
test('seri ve grup geçerlilik örnekleri', () => {
  assert.equal(perCoz([id(0, 1, 3), id(0, 1, 4), id(0, 1, 6)], OKEY), null);               // boşluklu
  assert.equal(perCoz([id(0, 1, 3), id(0, 1, 4), id(0, 1, 5)], OKEY).tur, 'seri');
  assert.equal(perCoz([id(0, 1, 3), id(0, 1, 4), id(0, 2, 5)], OKEY), null);               // farklı renk
  assert.equal(perCoz([id(0, 2, 7), id(0, 3, 7), id(0, 1, 7)], OKEY).tur, 'grup');
  assert.equal(perCoz([id(0, 2, 7), id(1, 2, 7), id(0, 1, 7)], OKEY), null);               // aynı renk iki kez
  assert.equal(perCoz([id(0, 2, 7), id(0, 3, 7), id(0, 1, 7), id(0, 0, 7)], OKEY).tur, 'grup');
  assert.equal(perCoz([id(0, 2, 7), id(0, 3, 7)], OKEY), null);                            // 2 taş per değil
  assert.equal(perCoz([id(0, 2, 7), id(0, 3, 7), id(0, 1, 7), id(0, 0, 7), id(1, 0, 7)], OKEY), null); // 5'li grup yok
});
test('1 en yüksek taş olarak: 12-13-1 Düz Okey\'de geçerli, 13-1-2 geçersiz, 101\'de 12-13-1 geçersiz', () => {
  const a = [id(0, 1, 12), id(0, 1, 13), id(0, 1, 1)];
  assert.ok(perCoz(a, OKEY, SEC_DUZ)); assert.equal(perCoz(a, OKEY, SEC_101), null);
  assert.equal(perCoz([id(0, 1, 13), id(0, 1, 1), id(0, 1, 2)], OKEY, SEC_DUZ), null);
  assert.ok(perCoz([id(0, 1, 1), id(0, 1, 2), id(0, 1, 3)], OKEY, SEC_101));
});
test('okey joker per: 3-J-5 seri (J=4), J-7-7 grup, 3-J-6 geçersiz, iki okey', () => {
  const m = (r, s) => id(0, r, s);
  const a = perCoz([m(1, 3), J1, m(1, 6)], OKEY); assert.equal(a, null);
  const b = perCoz([m(1, 3), J1, m(1, 4 + 1)], OKEY);                 // 3,J,5(mavi 5): J = 4
  assert.equal(b.tur, 'seri'); assert.equal(b.siralama.find((x) => x.joker).sayi, 4);
  const c = perCoz([J1, m(2, 7), m(3, 7)], OKEY); assert.equal(c.tur, 'grup'); assert.equal(c.puan, 21);
  assert.ok(perCoz([J1, J2, m(1, 9)], OKEY));
  assert.ok(perCoz([m(1, 9), J1, m(1, 10), J2], OKEY));
});
test('sahte okey okey taşının yerine geçer, joker olmaz', () => {
  // okey sarı 5: sahte okey = sarı 5 -> sarı 4,5,6 seri
  assert.ok(perCoz([id(0, 0, 4), SAHTE1, id(0, 0, 6)], OKEY));
  assert.equal(perCoz([id(0, 1, 4), SAHTE1, id(0, 1, 6)], OKEY), null);          // mavi 4, (sarı 5), mavi 6: geçersiz
});
test('seri puanı: yüksek puanlı yorum seçilir (J-12-13 -> 11-12-13 = 36)', () => {
  const p = perCoz([J1, id(0, 2, 12), id(0, 2, 13)], OKEY, SEC_101);
  assert.equal(p.puan, 36);
  assert.equal(perCoz([id(0, 2, 5 + 1), id(0, 2, 7), J1], OKEY, SEC_101).puan, 6 + 7 + 8 > 6 + 7 + 5 ? 21 : 18);
});
test('perGenislet: seriye uç taş, gruba eksik renk', () => {
  const p = perCoz([id(0, 1, 3), id(0, 1, 4), id(0, 1, 6 - 1)], OKEY);
  assert.ok(perGenislet(p, id(0, 1, 6), OKEY)); assert.ok(perGenislet(p, id(0, 1, 2), OKEY));
  assert.equal(perGenislet(p, id(0, 1, 8), OKEY), null);
  const g = perCoz([id(0, 0, 9), id(0, 1, 9), id(0, 2, 9)], OKEY);
  assert.ok(perGenislet(g, id(0, 3, 9), OKEY)); assert.equal(perGenislet(g, id(1, 2, 9), OKEY), null);
});

/* ---- bölümleme: rastgele inşa edilmiş kazanan eller + bağımsız denetim ---- */
function rastgeleKazananEl(rng, okey) {
  // desteyi karıştır; rastgele geçerli perler seç (bağımsız denetimle), toplam 14 taşa ulaş
  for (let deneme = 0; deneme < 200; deneme++) {
    const deste = karistir([...Array(106).keys()], rng); const el = []; const sayim = [];
    // seri ya da grup kur
    let bos = 14, guvenlik = 0; const kullanilan = new Set();
    while (bos > 0 && guvenlik++ < 60) {
      const boy = Math.min(bos, 3 + Math.floor(rng() * 3)); if (bos - boy > 0 && bos - boy < 3) continue;
      const seri = rng() < 0.5, r = Math.floor(rng() * 4), s0 = 1 + Math.floor(rng() * (14 - boy));
      let aday = [];
      if (seri) for (let i = 0; i < boy; i++) aday.push([r, s0 + i]);
      else { if (boy > 4) continue; const s = 1 + Math.floor(rng() * 13); const rs = karistir([0, 1, 2, 3], rng).slice(0, boy); aday = rs.map((x) => [x, s]); }
      const idler = []; let ok = true;
      for (const [rr, ss] of aday) { const k = [0, 1].map((kp) => id(kp, rr, ss)).find((x) => !kullanilan.has(x)); if (k === undefined) { ok = false; break; } idler.push(k); }
      if (!ok) continue;
      idler.forEach((x) => kullanilan.add(x)); el.push(...idler); bos -= boy;
    }
    if (el.length === 14) return el;
  }
  throw new Error('el kurulamadı');
}
test('bölümleme: inşa edilmiş kazanan eller bulunur, sonuç bağımsız denetimle geçerli ve tam kaplama', () => {
  const rng = seedliRng(42);
  for (let n = 0; n < 150; n++) {
    const el = rastgeleKazananEl(rng, OKEY);
    // rastgele 0-2 taşı okeyle değiştir (okey her yerine geçer)
    const kop = el.slice(); const joker = [J1, J2]; let j = Math.floor(rng() * 3);
    for (let k = 0; k < j; k++) { const yer = Math.floor(rng() * kop.length); if (!joker.includes(kop[yer]) && !kop.includes(joker[k])) kop[yer] = joker[k]; }
    const bol = bolumle(kop, OKEY, SEC_DUZ);
    assert.ok(bol, 'bulunamadı: ' + kop.join(','));
    const hepsi = bol.flatMap((p) => p.siralama.map((x) => x.id)).sort((a, b) => a - b);
    assert.deepEqual(hepsi, kop.slice().sort((a, b) => a - b));
    for (const p of bol) assert.ok(bagimsizPerMi(p.siralama.map((x) => x.id), OKEY, SEC_DUZ), 'geçersiz per');
  }
});
// Kaba kuvvetle bölümleme: bağımsız
function kabaBolum(idler, okey, sec, memo = new Map()) {
  if (idler.length === 0) return true;
  const key = idler.slice().sort((a, b) => a - b).join(','); if (memo.has(key)) return memo.get(key);
  const ilk = idler[0], geri = idler.slice(1); let sonuc = false;
  const n = geri.length;
  for (let mask = 0; mask < (1 << n) && !sonuc; mask++) {
    const k = [ilk]; const kalan = [];
    for (let i = 0; i < n; i++) (mask & (1 << i) ? k : kalan).push(geri[i]);
    if (k.length < 3 || k.length > 13) continue;
    if (bagimsizPerMi(k, okey, sec) && kabaBolum(kalan, okey, sec, memo)) sonuc = true;
  }
  memo.set(key, sonuc); return sonuc;
}
test('bölümleme: küçük rastgele ellerde kaba kuvvetle aynı sonucu verir (okeyli/okeysiz)', () => {
  const rng = seedliRng(7);
  let olumlu = 0, toplam = 0;
  for (let n = 0; n < 2500; n++) {
    const adet = 5 + Math.floor(rng() * 4);                     // 5..8 taş
    // dar bir sayı/renk aralığı: çok per çıksın
    const havuz = []; for (let k = 0; k < 2; k++) for (let r = 0; r < 2; r++) for (let s = 3; s <= 8; s++) havuz.push(id(k, r, s));
    havuz.push(SAHTE1);
    const el = karistir(havuz, rng).slice(0, adet);
    const a = !!bolumle(el, OKEY, SEC_DUZ), b = kabaBolum(el, OKEY, SEC_DUZ);
    assert.equal(a, b, 'fark: ' + el.join(','));
    toplam++; if (b) olumlu++;
  }
  assert.ok(olumlu > 25 && olumlu < toplam, 'veri çeşitliliği: ' + olumlu + '/' + toplam);
});
test('bölümleme: 12-13-1 yalnız Düz Okey kuralında; 101 kuralında ikisi farklı', () => {
  const el = [id(0, 1, 12), id(0, 1, 13), id(0, 1, 1), id(0, 2, 4), id(0, 2, 5), id(0, 2, 6)];
  assert.ok(bolumle(el, OKEY, SEC_DUZ)); assert.equal(bolumle(el, OKEY, SEC_101), null);
});
test('yedi çift: okeyle çift tamamlanır', () => {
  const el = [id(0, 0, 1), id(1, 0, 1), id(0, 1, 2), id(1, 1, 2), id(0, 2, 3), id(1, 2, 3), id(0, 3, 4), id(1, 3, 4),
    id(0, 0, 9), id(1, 0, 9), id(0, 1, 10), id(1, 1, 10), id(0, 2, 11), J1];
  assert.ok(ciftlerMi(el, OKEY));            // 6 çift + (siyah 11, okey)
  const el2 = el.slice(); el2[13] = id(0, 3, 12);
  assert.equal(ciftlerMi(el2, OKEY), null);
  // sahte okey, okey taşıyla (sarı 5) çift olur
  const el3 = [...el.slice(0, 12), id(0, 0, 5), SAHTE1];
  assert.ok(ciftlerMi(el3, OKEY));
});
test('ciftSec: elde en çok çift', () => {
  const r = ciftSec([id(0, 0, 1), id(1, 0, 1), id(0, 1, 2), id(1, 1, 2), id(0, 2, 3), J1], OKEY);
  assert.equal(r.cift.length, 3); assert.equal(r.artan.length, 0);
});
test('enIyiAcis: ayrık perlerin toplam puanı en yüksek, en az 1 taş elde kalır', () => {
  const el = [id(0, 1, 11), id(0, 1, 12), id(0, 1, 13), id(0, 2, 13), id(0, 3, 13), id(0, 0, 13), id(0, 0, 2)];
  const r = enIyiAcis(el, OKEY, SEC_101);
  assert.ok(r.puan >= 36 + 0);
  const kul = r.perler.flatMap((p) => p.siralama.map((x) => x.id));
  assert.equal(new Set(kul).size, kul.length);
  assert.ok(kul.length < el.length);
  for (const p of r.perler) assert.ok(bagimsizPerMi(p.siralama.map((x) => x.id), OKEY, SEC_101));
  // tamamı perse bile bir taş elde kalmalı
  const tam = [id(0, 1, 11), id(0, 1, 12), id(0, 1, 13)];
  const r2 = enIyiAcis(tam, OKEY, SEC_101);
  assert.ok(r2.perler.flatMap((p) => p.siralama).length < 3 || r2.puan === 0);
});
test('gruplaEn: perleri bulur, taşları iki kez kullanmaz', () => {
  const rng = seedliRng(3);
  for (let n = 0; n < 30; n++) {
    const d = desteKur(rng), el = d.deste.slice(0, 15);
    const g = gruplaEn(el, d.okey, SEC_DUZ);
    const hepsi = [...g.perler.flatMap((p) => p.siralama.map((x) => x.id)), ...g.ikililer.flat(), ...g.kalan];
    assert.deepEqual(hepsi.sort((a, b) => a - b), el.slice().sort((a, b) => a - b));
    for (const p of g.perler) assert.ok(bagimsizPerMi(p.siralama.map((x) => x.id), d.okey, SEC_DUZ));
  }
});
test('ıstaka: ekle/çıkar/taşı/araya, gruplar, yeniden boyutlandırma taş kaybetmez', () => {
  const ist = yeniIstaka(10, 3);
  for (let i = 0; i < 14; i++) assert.ok(ekle(ist, i));
  assert.equal(tasIdleri(ist).length, 14);
  assert.ok(tasi(ist, 0, 29)); assert.equal(ist.yuva[29], 0);
  assert.ok(araya(ist, 0, 3)); assert.equal(ist.yuva[3], 0);
  assert.equal(tasIdleri(ist).length, 14);
  assert.ok(cikar(ist, 0)); assert.equal(tasIdleri(ist).length, 13);
  yenidenBoyutla(ist, 15, 2); assert.equal(tasIdleri(ist).length, 13);
  yenidenBoyutla(ist, 9, 3); assert.equal(tasIdleri(ist).length, 13);
  const d = desteKur(seedliRng(9));
  const ist2 = yeniIstaka(15, 2); d.deste.slice(0, 22).forEach((x) => ekle(ist2, x));
  diz(ist2, d.okey, 'per'); assert.equal(tasIdleri(ist2).length, 22);
  diz(ist2, d.okey, 'renk'); assert.equal(tasIdleri(ist2).length, 22);
  diz(ist2, d.okey, 'sayi'); assert.equal(tasIdleri(ist2).length, 22);
  assert.ok(gruplar(ist2).length >= 2);
});
