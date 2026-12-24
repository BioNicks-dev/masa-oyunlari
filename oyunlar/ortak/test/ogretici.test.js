// Öğretici / zar / deste modülleri birim testi (DOM'suz mantık). Çalıştır: node --test ortak/test/ogretici.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ogretici, metinCoz, ARAYUZ_METIN, balonYerlesim, maskeAlanlari, KUCUK_YUKSEKLIK } from '../ogretici.js';
import { zarSonuc, zarAci, zarSure, zarKur } from '../zar.js';
import { desteMetni, desteRozeti } from '../deste.js';

const depo = () => { const m = {}; return { async yukle(k) { return k in m ? m[k] : null; }, async kaydet(k, v) { m[k] = v; }, m }; };
const sozluk = { tr: { a: ['Bir {eylem}.', 'İki'] }, en: { a: ['One {eylem}.', '{Eylem} two'] } };
const yap = (ek = {}) => { const d = depo(); const o = ogretici({ ui: false, depo: d, sozluk, dil: () => 'en', dokunmatik: () => false, gecikme: 0,
  adimlar: [{ id: 'bir', metin: 'a' }, { id: 'iki', metin: 'a', bekle: { olay: 'kart_oynandi' } }, { id: 'uc', metin: 'a', bekle: 'olay:x' }], ...ek }); return { o, d }; };

test('metinCoz: dil sözlüğü, tıkla/dokun seçimi, anahtar yoksa düz metin', () => {
  assert.deepEqual(metinCoz(sozluk, 'a', 'en', false), ['One click.', 'Click two']);
  assert.deepEqual(metinCoz(sozluk, 'a', 'en', true), ['One tap.', 'Tap two']);
  assert.deepEqual(metinCoz(sozluk, 'a', 'tr', false), ['Bir tıkla.', 'İki']);
  assert.deepEqual(metinCoz(sozluk, 'a', 'tr', true), ['Bir dokun.', 'İki']);
  assert.deepEqual(metinCoz(sozluk, { tr: 'Merhaba', en: 'Hello' }, 'tr'), ['Merhaba']);
  assert.deepEqual(metinCoz(sozluk, 'olmayan anahtar', 'de'), ['olmayan anahtar']);   // bilinmeyen dil = İngilizce
});
test('arayüz metinleri iki dilde aynı anahtarlara sahip', () => {
  assert.deepEqual(Object.keys(ARAYUZ_METIN.tr).sort(), Object.keys(ARAYUZ_METIN.en).sort());
});
test('akış: devam adımı, olay adımı, doğru olay ilerletir, yanlış olay ilerletmez', async () => {
  const { o } = yap();
  assert.equal(o.aktif, false);
  assert.equal(await o.baslat(), true);
  assert.equal(o.adimIndex, 0); assert.equal(o.bekleyen.tur, 'devam');
  assert.equal(await o.bildir('kart_oynandi'), false, 'devam adımı olayla ilerlemez');
  await o.ilerle(); assert.equal(o.adimIndex, 1); assert.deepEqual(o.bekleyen, { tur: 'olay', olay: 'kart_oynandi' });
  assert.equal(await o.bildir('baska'), false); assert.equal(o.adimIndex, 1);
  assert.equal(await o.bildir('kart_oynandi'), true); assert.equal(o.adimIndex, 2);
  assert.deepEqual(o.bekleyen, { tur: 'olay', olay: 'x' });   // 'olay:x' kısa yazımı
});
test('son adımdan sonra biter, gördü kaydedilir, onBitir atlandi=false', async () => {
  let sonuc = null; const { o, d } = yap({ onBitir: (r) => { sonuc = r; } });
  await o.baslat(); await o.ilerle(); await o.bildir('kart_oynandi'); await o.bildir('x'); 
  assert.equal(o.aktif, false); assert.deepEqual(sonuc, { atlandi: false }); assert.equal(d.m.ogretici, true);
});
test('Geç: her adımda atlanabilir, gördü kaydedilir; otomatikBaslat bir daha açmaz, baslat tekrar açar', async () => {
  let sonuc = null; const { o, d } = yap({ onBitir: (r) => { sonuc = r; } });
  assert.equal(await o.gorulduMu(), false);
  assert.equal(await o.otomatikBaslat(), true); assert.equal(o.aktif, true);
  await o.atla(); assert.equal(o.aktif, false); assert.deepEqual(sonuc, { atlandi: true }); assert.equal(d.m.ogretici, true);
  assert.equal(await o.otomatikBaslat(), false, 'görüldü: otomatik açılmaz');
  assert.equal(await o.baslat(), true, 'menüden tekrar açılır'); assert.equal(o.adimIndex, 0);
});
test('kancalar: onBasla, hazirla, sabit dağıtım (sabitUygula) sırayla ve adım gösterilmeden çağrılır', async () => {
  const log = [];
  const { o } = yap({ onBasla: () => log.push('basla'), sabitUygula: (s) => log.push('sabit:' + s.el),
    adimlar: [{ id: 'a', metin: 'a', sabit: { el: '7K' }, hazirla: async () => log.push('hazirla') }, { id: 'b', metin: 'a' }], onBitir: () => log.push('bitti') });
  await o.baslat(); await o.ilerle(); await o.ilerle();
  assert.deepEqual(log, ['basla', 'sabit:7K', 'hazirla', 'bitti']);
});
test('boş adım listesi başlamaz; aktifken ikinci baslat yok sayılır', async () => {
  assert.equal(await yap({ adimlar: [] }).o.baslat(), false);
  const { o } = yap(); await o.baslat(); assert.equal(await o.baslat(), false);
});
test('zar: sabit sonuç, rng, geçersiz sabit rastgeleye düşer, hep 1..6', () => {
  assert.deepEqual(zarSonuc(2, Math.random, [3, 5]), [3, 5]);
  assert.deepEqual(zarSonuc(2, () => 0, null), [1, 1]); assert.deepEqual(zarSonuc(2, () => 0.9999, null), [6, 6]);
  assert.deepEqual(zarSonuc(2, () => 0.5, [9, 2]), [4, 2]);
  for (let i = 0; i < 500; i++) for (const v of zarSonuc(2)) assert.ok(v >= 1 && v <= 6 && Number.isInteger(v));
});
test('zar: açılar ve süre (0,8-1,2 sn); karşıt yüzler toplamı 7 (zıt açılar)', () => {
  assert.deepEqual(zarAci(1), { x: 0, y: 0 }); assert.deepEqual(zarAci(6), { x: 0, y: -180 });
  assert.equal(zarAci(2).y, -zarAci(5).y); assert.equal(zarAci(3).x, -zarAci(4).x);
  assert.deepEqual(zarAci(3, 2, 1), { x: -90 + 720, y: 360 });
  assert.equal(zarSure(() => 0), 800); assert.equal(zarSure(() => 1), 1200);
});
test('zar.at arayüzsüz ortamda söz ile sonucu döndürür (sabit dahil)', async () => {
  const { zarKur } = await import('../zar.js');
  const z = zarKur({ rng: () => 0.5 });
  assert.deepEqual(await z.at({ sabit: [2, 6] }), [2, 6]); assert.equal((await z.at()).length, 2);
});
test('deste: metin iki dilde, negatif/ondalık düzeltilir, arayüzsüz çalışır', () => {
  assert.equal(desteMetni('tr', 23), 'Deste: 23'); assert.equal(desteMetni('en', 23), 'Deck: 23'); assert.equal(desteMetni('de', 5), 'Deck: 5');
  assert.equal(desteMetni('tr', -4), 'Deste: 0'); assert.equal(desteMetni('tr', 7.9), 'Deste: 7');
  const r = desteRozeti({ sayi: 10, dil: () => 'tr' }); assert.equal(r.metin, 'Deste: 10'); r.guncelle(9); assert.equal(r.sayi, 9); assert.equal(r.metin, 'Deste: 9');
});
test('Playgama kuralları: yeni modüllerde Esc, depolama, dış adres, ses sentezi yok', () => {
  for (const f of ['ogretici.js', 'zar.js', 'deste.js', 'ses.js', 'kutlama.js', 'ortak.css']) {
    const s = readFileSync(new URL('../' + f, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /localStorage|sessionStorage|indexedDB|document\.cookie|createOscillator|Escape|keyCode\s*===?\s*27/i, f);
    assert.deepEqual((s.match(/https?:\/\/[^\s"'`)<>]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org')), [], f);
  }
});

// ---- balon yerleşimi ----
const kesisir = (a, b) => a.x < b.sag && a.x + a.w > b.sol && a.y < b.alt && a.y + a.h > b.ust;
const balonKutu = (r, bw, bh) => ({ x: r.x, y: r.y, w: bw, h: r.yukseklik != null ? r.yukseklik : bh });
test('balon: hedef altta -> üstte, hedef üstte -> altta, hedef örtülmez', () => {
  const alt = { sol: 100, ust: 700, sag: 300, alt: 800 }, ust = { sol: 100, ust: 40, sag: 300, alt: 140 };
  let r = balonYerlesim({ vw: 390, vh: 844, kutu: alt, bw: 360, bh: 200 });
  assert.equal(r.yer, 'ust'); assert.ok(r.y + 200 <= alt.ust); assert.ok(!kesisir(balonKutu(r, 360, 200), alt));
  r = balonYerlesim({ vw: 390, vh: 844, kutu: ust, bw: 360, bh: 200 });
  assert.equal(r.yer, 'alt'); assert.ok(r.y >= ust.alt); assert.ok(!kesisir(balonKutu(r, 360, 200), ust));
});
test('balon: yatayda karşı yana (hedef solda -> sağda) ve hedef geniş/dikeyi doluysa yana açılır', () => {
  const k = { sol: 10, ust: 20, sag: 150, alt: 800 };   // dikey boşluk yok
  const r = balonYerlesim({ vw: 800, vh: 820, kutu: k, bw: 300, bh: 200 });
  assert.equal(r.yer, 'sag'); assert.ok(r.x >= k.sag);
  const k2 = { sol: 650, ust: 20, sag: 790, alt: 800 };
  assert.equal(balonYerlesim({ vw: 800, vh: 820, kutu: k2, bw: 300, bh: 200 }).yer, 'sol');
});
test('balon: sığmıyorsa küçülür ama hedefi örtmez (Pişti dikey, Batak 360x360, Okey geniş hedef)', () => {
  const durumlar = [
    { vw: 390, vh: 844, kutu: { sol: 20, ust: 60, sag: 370, alt: 700 }, bw: 360, bh: 260 },   // geniş hedef, dikey boşluk az
    { vw: 360, vh: 360, kutu: { sol: 8, ust: 150, sag: 352, alt: 300 }, bw: 300, bh: 220 },
    { vw: 360, vh: 360, kutu: { sol: 8, ust: 8, sag: 352, alt: 200 }, bw: 300, bh: 220 },
    { vw: 1280, vh: 720, kutu: { sol: 100, ust: 100, sag: 1180, alt: 640 }, bw: 360, bh: 240 },
  ];
  for (const d of durumlar) {
    const r = balonYerlesim(d), b = balonKutu(r, d.bw, d.bh);
    assert.ok(!kesisir(b, d.kutu), JSON.stringify(d) + ' -> ' + JSON.stringify(r));
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + b.w <= d.vw + 0.5 && r.y + b.h <= d.vh + 0.5);
  }
});
test('balon: alçak ekranda (<500px) yükseklik en çok %38', () => {
  assert.equal(KUCUK_YUKSEKLIK, 500);
  const r = balonYerlesim({ vw: 360, vh: 360, kutu: { sol: 100, ust: 250, sag: 260, alt: 340 }, bw: 300, bh: 300 });
  assert.ok(r.yukseklik != null && r.yukseklik <= 360 * 0.38, 'yükseklik ' + r.yukseklik);
  const r2 = balonYerlesim({ vw: 1280, vh: 720, kutu: { sol: 100, ust: 250, sag: 260, alt: 340 }, bw: 360, bh: 300 });
  assert.equal(r2.yukseklik, null);
});
test('balon: hedef yoksa ortalanır', () => {
  const r = balonYerlesim({ vw: 400, vh: 800, kutu: null, bw: 300, bh: 200 });
  assert.equal(r.x, 50); assert.equal(r.y, 300);
});

// ---- deste rozeti: özel etiket ----
test('desteMetni: özel etiket (dil sözlüğü, düz metin, fonksiyon) ve varsayılan', () => {
  assert.equal(desteMetni('tr', 7), 'Deste: 7'); assert.equal(desteMetni('en', 7), 'Deck: 7');
  const e = { tr: 'Kalan el: {n}', en: 'Tricks left: {n}' };
  assert.equal(desteMetni('tr', 13, e), 'Kalan el: 13'); assert.equal(desteMetni('en', 13, e), 'Tricks left: 13');
  assert.equal(desteMetni('de', 2, e), 'Tricks left: 2');
  assert.equal(desteMetni('tr', 3, 'Kalan {n}'), 'Kalan 3');
  assert.equal(desteMetni('en', 3, (d, n) => d + n), 'en3');
  const r = desteRozeti({ sayi: 5, etiket: e, dil: () => 'tr' });   // arayüzsüz ortam
  assert.equal(r.metin, 'Kalan el: 5'); r.guncelle(4); assert.equal(r.metin, 'Kalan el: 4');
});
test('zar: ses verilmezse çağıranın ses ayarına uyar (kapalı/verilmemiş sessiz, açık çalar); ses fn ve false', () => {
  const eski = globalThis.Audio; let calinan = 0;
  globalThis.Audio = class { play() { calinan++; return Promise.resolve(); } };
  try {
    zarKur({}).sesCal(); assert.equal(calinan, 0, 'sesAcik verilmedi -> sessiz');
    zarKur({ sesAcik: () => false }).sesCal(); assert.equal(calinan, 0, 'ses kapalı');
    zarKur({ sesAcik: () => true }).sesCal(); assert.equal(calinan, 1, 'ses açık');
    zarKur({ ses: false, sesAcik: () => true }).sesCal(); assert.equal(calinan, 1);
    let fn = 0; zarKur({ ses: () => { fn++; } }).sesCal(); assert.equal(fn, 1); assert.equal(calinan, 1);
  } finally { globalThis.Audio = eski; }
});

test('balon: kacin alanını (el) örtmez; gerekirse küçülür/üste çekilir', () => {
  const el = { sol: 0, ust: 500, sag: 360, alt: 640 };
  const durumlar = [
    { vw: 360, vh: 640, kutu: { sol: 12, ust: 150, sag: 348, alt: 430 }, bw: 344, bh: 190 },
    { vw: 360, vh: 640, kutu: { sol: 140, ust: 560, sag: 220, alt: 620 }, bw: 320, bh: 160 },
    { vw: 360, vh: 640, kutu: null, bw: 344, bh: 180 },
  ];
  for (const d of durumlar) {
    const r = balonYerlesim({ ...d, kacin: el }), b = balonKutu(r, d.bw, d.bh);
    assert.ok(!kesisir(b, el), JSON.stringify(r));
    assert.ok(!d.kutu || !kesisir(b, d.kutu), JSON.stringify(r));
    assert.ok(r.x >= 0 && r.y >= 0 && r.x + b.w <= d.vw + 0.5 && r.y + b.h <= d.vh + 0.5, JSON.stringify(r));
  }
});

test('balon: hedef ile el arasındaki boşluğa sığar (koz paneli/el; üstteki dar boşluğa sıkışmaz)', () => {
  const k = { sol: 5, ust: 59, sag: 370, alt: 395 }, el = { sol: 0, ust: 509, sag: 375, alt: 657 };
  const r = balonYerlesim({ vw: 375, vh: 667, kutu: k, kacin: el, bw: 340, bh: 111 });
  const b = balonKutu(r, 340, 111);
  assert.equal(r.yer, 'alt');
  assert.ok(r.y >= k.alt && r.y + b.h <= el.ust, JSON.stringify(r));
  assert.ok(!kesisir(b, k) && !kesisir(b, el), JSON.stringify(r));
  assert.ok(r.yukseklik == null || r.yukseklik >= 90, 'yükseklik ' + r.yukseklik);
});
test('balon: "Geç" düğmesinin altına girmez (yana kayar ya da daralır)', () => {
  const gec = { sol: 290, ust: 8, sag: 352, alt: 52 };
  const r = balonYerlesim({ vw: 360, vh: 800, kutu: { sol: 20, ust: 600, sag: 340, alt: 780 }, bw: 344, bh: 150, gec });
  const kes = r.x < gec.sag && r.x + (r.genislik || 344) > gec.sol && r.y < gec.alt && r.y + 150 > gec.ust;
  assert.ok(!kes, JSON.stringify(r)); assert.ok(r.genislik ? r.genislik <= gec.sol : true);
});

test('maskeAlanlari: delikleri (hedef + el) açık bırakır, kalan alanı boşluksuz/çakışmasız kaplar', () => {
  const vw = 360, vh = 640, k = { sol: 78, ust: 158, sag: 282, alt: 426 }, ka = { sol: 14, ust: 486, sag: 346, alt: 630 };
  const m = maskeAlanlari(vw, vh, [k, ka]);
  assert.ok(m.length <= 15);
  const alan = (r) => Math.max(0, r.sag - r.sol) * Math.max(0, r.alt - r.ust);
  assert.equal(m.reduce((t, r) => t + alan(r), 0), vw * vh - alan(k) - alan(ka));
  for (const r of m) {
    assert.ok(r.sol >= 0 && r.ust >= 0 && r.sag <= vw && r.alt <= vh && r.sag > r.sol && r.alt > r.ust);
    for (const d of [k, ka]) assert.ok(!(r.sol < d.sag && r.sag > d.sol && r.ust < d.alt && r.alt > d.ust), 'maske deliği örtmemeli');
  }
  for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) {
    const a = m[i], b = m[j];
    assert.ok(!(a.sol < b.sag && a.sag > b.sol && a.ust < b.alt && a.alt > b.ust), 'maskeler çakışmamalı');
  }
  assert.deepEqual(maskeAlanlari(vw, vh, []), [{ sol: 0, sag: vw, ust: 0, alt: vh }]);
  assert.deepEqual(maskeAlanlari(vw, vh, [{ sol: 0, ust: 0, sag: vw, alt: vh }]), []);
});
