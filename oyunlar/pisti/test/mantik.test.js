import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, turBaslat, oyna, turPuanla, turuBitir, gorunum, VARSAYILAN_AYARLAR, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } from '../js/mantik.js';
import { botSec, SEVIYELER } from '../js/bot.js';
import { seedliRng } from '../js/motor/kart.js';
import { readFileSync } from 'node:fs';

const K = (id) => {
  const m = id.match(/^(sn|ka|ku|ma)(\d+)$/);
  const renk = { sn: 'sinek', ka: 'karo', ku: 'kupa', ma: 'maca' }[m[1]];
  return { id, renk, deger: Number(m[2]) };
};
// Elle kurulmuş durumlu oyun
function kur({ yer = [], el0 = [], el1 = [], deste = [], ayar = {}, sira = 0 } = {}) {
  const o = yeniOyun(ayar, 1);
  o.tur = {
    deste: deste.map(K), yer: yer.map(K), eller: [el0.map(K), el1.map(K)], yerGizli: new Set(),
    alinan: [[], []], pisti: [0, 0], pistiPuan: [0, 0], sira, sonAlan: null,
    gorulen: new Set(), bitti: false,
  };
  return o;
}

test('tur başlangıcı: yerde 4, ellerde 4+4, deste 40, üstteki açık', () => {
  const o = yeniOyun({}, 5); const t = turBaslat(o);
  assert.equal(t.yer.length, 4);
  assert.deepEqual(t.eller.map((e) => e.length), [4, 4]);
  assert.equal(t.deste.length, 40);
  assert.equal(t.yerGizli.size, 3);
  assert.notEqual(t.yer[3].deger, 11); // açık Vale gelirse yeniden dağıtılır
  assert.equal(t.sira, 0);
});

test('aynı değerle alma', () => {
  const o = kur({ yer: ['ku5', 'ma9'], el0: ['sn9', 'ka3'], el1: ['ku1'] });
  const e = oyna(o, 0, 'sn9');
  assert.equal(e.aldi, true); assert.equal(e.pisti, false);
  assert.equal(o.tur.yer.length, 0); assert.equal(o.tur.alinan[0].length, 3);
});

test('Vale her şeyi alır', () => {
  const o = kur({ yer: ['ku5', 'ma9', 'ka2'], el0: ['sn11'], el1: ['ku1'] });
  const e = oyna(o, 0, 'sn11');
  assert.equal(e.aldi, true); assert.equal(o.tur.alinan[0].length, 4);
});

test('uymayan kart yere kalır, sıra değişir', () => {
  const o = kur({ yer: ['ku5'], el0: ['sn9', 'ka3'], el1: ['ku1'] });
  const e = oyna(o, 0, 'sn9');
  assert.equal(e.aldi, false); assert.equal(o.tur.yer.length, 2); assert.equal(o.tur.sira, 1);
});

test('boş yere atılan Vale yerde kalır', () => {
  const o = kur({ yer: [], el0: ['sn11', 'ka3'], el1: ['ku1'] });
  assert.equal(oyna(o, 0, 'sn11').aldi, false);
});

test('pişti: tek kart + aynı değer = 10', () => {
  const o = kur({ yer: ['ku5'], el0: ['sn5', 'ka3'], el1: ['ku1'] });
  const e = oyna(o, 0, 'sn5');
  assert.equal(e.pisti, true); assert.equal(e.pistiPuan, 10);
  assert.equal(o.tur.pistiPuan[0], 10);
});

test('Vale ile Vale pişti = 20 (ayarlanabilir)', () => {
  let o = kur({ yer: ['ku11'], el0: ['sn11', 'ka3'], el1: ['ku1'] });
  assert.equal(oyna(o, 0, 'sn11').pistiPuan, 20);
  o = kur({ yer: ['ku11'], el0: ['sn11', 'ka3'], el1: ['ku1'], ayar: { valeValePistiPuan: 10 } });
  assert.equal(oyna(o, 0, 'sn11').pistiPuan, 10);
});

test('tek Vale olmayan kart üstüne Vale pişti değil (varsayılan), ayarla pişti', () => {
  let o = kur({ yer: ['ku5'], el0: ['sn11', 'ka3'], el1: ['ku1'] });
  let e = oyna(o, 0, 'sn11'); assert.equal(e.aldi, true); assert.equal(e.pisti, false);
  o = kur({ yer: ['ku5'], el0: ['sn11', 'ka3'], el1: ['ku1'], ayar: { valeIleTekKartPisti: true } });
  e = oyna(o, 0, 'sn11'); assert.equal(e.pisti, true); assert.equal(e.pistiPuan, 10);
});

test('iki kart varken alma pişti değil', () => {
  const o = kur({ yer: ['ku5', 'ma5'], el0: ['sn5', 'ka3'], el1: ['ku1'] });
  assert.equal(oyna(o, 0, 'sn5').pisti, false);
});

test('yanlış sıra / elde olmayan kart hata', () => {
  const o = kur({ yer: ['ku5'], el0: ['sn9'], el1: ['ku1'] });
  assert.throws(() => oyna(o, 1, 'ku1'));
  assert.throws(() => oyna(o, 0, 'ku1'));
});

test('eller bitince 4er kart yeniden dağıtılır, yer korunur', () => {
  const o = kur({ yer: ['ku5'], el0: ['sn9'], el1: ['ku1'], deste: ['ka2','ka3','ka4','ka6','ka7','ka8','ka9','ma2'] });
  oyna(o, 0, 'sn9');
  const e = oyna(o, 1, 'ku1');
  assert.equal(e.yeniDagitim, true);
  assert.deepEqual(o.tur.eller.map((x) => x.length), [4, 4]);
  assert.equal(o.tur.deste.length, 0);
  assert.equal(o.tur.yer.length, 3);
});

test('son kartlar: yerde kalanlar en son alan oyuncuya gider', () => {
  const o = kur({ yer: ['ku5', 'ma9'], el0: ['sn6'], el1: ['ku1'], sira: 0 });
  o.tur.sonAlan = 1;
  oyna(o, 0, 'sn6');
  const e = oyna(o, 1, 'ku1');
  assert.equal(e.turBitti, true); assert.equal(e.kalanlariAlan, 1);
  assert.equal(o.tur.yer.length, 0); assert.equal(o.tur.alinan[1].length, 4);
});

test('puanlama: As, Vale, Sinek 2, Karo 10, çoğunluk, pişti', () => {
  const o = kur();
  o.tur.alinan[0] = ['ku1', 'ma1', 'sn11', 'sn2', 'ka10', 'ma5'].map(K); // 1+1+1+2+3 = 8
  o.tur.alinan[1] = ['ka1', 'ku11'].map(K);                                // 2
  o.tur.pisti = [1, 0]; o.tur.pistiPuan = [10, 0];
  const [a, b] = turPuanla(o.tur, o.ayar);
  assert.equal(a.kartPuani, 8); assert.equal(a.cogunluk, 3); assert.equal(a.toplam, 21);
  assert.equal(b.kartPuani, 2); assert.equal(b.cogunluk, 0); assert.equal(b.toplam, 2);
});

test('eşit kart sayısında çoğunluk puanı verilmez', () => {
  const o = kur();
  o.tur.alinan = [['ku2', 'ku3'].map(K), ['ma2', 'ma3'].map(K)];
  const r = turPuanla(o.tur, o.ayar);
  assert.equal(r[0].cogunluk + r[1].cogunluk, 0);
});

test('oyun hedefi: hedefe ulaşan kazanır, eşitlikte devam', () => {
  const o = kur({ ayar: { hedef: 51 } });
  o.toplam = [45, 40];
  o.tur.alinan = [['ku1', 'sn2', 'ka10', 'ku11', 'ku5', 'ku6', 'ku7'].map(K), ['ma2'].map(K)];
  turuBitir(o);
  assert.equal(o.bitti, true); assert.equal(o.kazanan, 0);
  const p = kur({ ayar: { hedef: 51 } });
  p.toplam = [55, 55]; p.tur.alinan = [[], []];
  turuBitir(p);
  assert.equal(p.bitti, false);
});

test('bot gizli bilgi görmez: görünümde rakip eli ve deste yok, gizli yer kartı null', () => {
  const o = yeniOyun({}, 9); turBaslat(o);
  const g = gorunum(o, 1);
  assert.equal(g.el.length, 4);
  assert.equal(g.yer.filter((k) => k === null).length, 3);
  assert.ok(!('eller' in g) && !('deste' in g));
  assert.equal(typeof g.rakipElSayisi, 'number');
});

test('bot her seviyede geçerli kart seçer; normal pişti fırsatını kullanır', () => {
  for (const s of SEVIYELER) {
    for (let i = 0; i < 40; i++) {
      const o = yeniOyun({}, 100 + i); turBaslat(o);
      const g = gorunum(o, 0);
      assert.ok(g.el.some((k) => k.id === botSec(g, s, seedliRng(i))), s);
    }
  }
  const o = kur({ yer: ['ku5'], el0: ['sn9', 'ma5', 'sn11'], el1: ['ku1'] });
  const g = gorunum(o, 0);
  assert.equal(botSec(g, 'normal', seedliRng(1)), 'ma5');
  assert.equal(botSec(g, 'usta', seedliRng(1)), 'ma5');
});

test('normal bot Vale\'yi boş yere harcamaz, değerli yığını alır', () => {
  let o = kur({ yer: ['ku4', 'ma8'], el0: ['sn11', 'ka3'], el1: ['ku1'] });
  assert.equal(botSec(gorunum(o, 0), 'normal', seedliRng(1)), 'ka3');
  o = kur({ yer: ['ku4', 'ma1', 'ka10', 'ma8'], el0: ['sn11', 'ka3'], el1: ['ku1'] });
  assert.equal(botSec(gorunum(o, 0), 'normal', seedliRng(1)), 'sn11');
});

function tamOyun(tohum, seviyeler, ayar = {}) {
  const o = yeniOyun(ayar, tohum);
  let turSay = 0, guvenlik = 0;
  const hepsi = [];
  while (!o.bitti && guvenlik++ < 100) {
    const t = turBaslat(o);
    const tumKartlar = [...t.yer, ...t.eller[0], ...t.eller[1], ...t.deste];
    assert.equal(new Set(tumKartlar.map((k) => k.id)).size, 52);
    let adim = 0;
    while (!t.bitti) {
      const s = t.sira;
      assert.ok(adim++ < 60);
      oyna(o, s, botSec(gorunum(o, s), seviyeler[s], o.botRng));
    }
    const alinanSay = t.alinan[0].length + t.alinan[1].length;
    assert.equal(alinanSay, 52, 'kart kaybolmadı');
    assert.equal(new Set([...t.alinan[0], ...t.alinan[1]].map((k) => k.id)).size, 52);
    const [a, b] = turPuanla(t, o.ayar);
    // As4 + Vale4 + Sinek2 (2) + Karo10 (3) = 13, çoğunluk en çok 3, pişti ayrı
    assert.equal(a.kartPuani + b.kartPuani, 13);
    assert.equal(a.cogunluk + b.cogunluk, a.kartSayisi === b.kartSayisi ? 0 : 3);
    const onceki = o.toplam.slice();
    turuBitir(o); turSay++; hepsi.push([a, b]);
    assert.equal(o.toplam[0], onceki[0] + a.toplam); assert.equal(o.toplam[1], onceki[1] + b.toplam);
  }
  assert.ok(o.bitti); assert.ok(Math.max(...o.toplam) >= o.ayar.hedef);
  return { o, turSay };
}

test('seed\'li tam oyun simülasyonu (her seviye karşılaşması)', () => {
  let n = 0;
  for (const s0 of SEVIYELER) for (const s1 of SEVIYELER) {
    for (let i = 0; i < 5; i++) { tamOyun(1000 * n + i, [s0, s1]); }
    n++;
  }
  const a = tamOyun(77, ['usta', 'normal']), b = tamOyun(77, ['usta', 'normal']);
  assert.deepEqual(a.o.toplam, b.o.toplam); // deterministik
  tamOyun(5, ['normal', 'kolay'], { hedef: 151 });
});

test('usta bot kolay botu ezici çoğunlukla yener', () => {
  let usta = 0, toplam = 60;
  for (let i = 0; i < toplam; i++) {
    const { o } = tamOyun(5000 + i, ['usta', 'kolay'], { hedef: 51 });
    if (o.kazanan === 0) usta++;
  }
  assert.ok(usta / toplam > 0.8, 'usta galibiyet oranı ' + usta / toplam);
});

test('motor kopyası kart-motoru ile aynı', () => {
  const a = readFileSync(new URL('../js/motor/kart.js', import.meta.url), 'utf8');
  const b = readFileSync(new URL('../../kart-motoru/kart.js', import.meta.url), 'utf8');
  assert.equal(a, b);
});

test('ses dosyaları ortak/ses ile aynı ve sentez kodu yok', async () => {
  const { readdirSync } = await import('node:fs');
  const a = readdirSync(new URL('../ses/', import.meta.url)).sort();
  const b = readdirSync(new URL('../../ortak/ses/', import.meta.url)).filter((f) => f.endsWith('.ogg')).sort();
  assert.deepEqual(a, b);
  for (const f of a) {
    assert.ok(readFileSync(new URL('../ses/' + f, import.meta.url)).equals(readFileSync(new URL('../../ortak/ses/' + f, import.meta.url))));
  }
  const kod = readFileSync(new URL('../js/ses.js', import.meta.url), 'utf8');
  assert.ok(!/createOscillator/.test(kod));
});


test('geri al: hamle öncesi duruma döner (RNG dahil), bir kez kullanılır', () => {
  const o = yeniOyun({}, 5); turBaslat(o);
  const { rng, botRng, ...kalan } = o;
  const once = structuredClone(kalan), r0 = o.rng.durum(), b0 = o.botRng.durum();
  assert.equal(geriAlKaydet(o), true);
  oyna(o, 0, o.tur.eller[0][0].id);
  oyna(o, 1, o.tur.eller[1][0].id);
  o.rng(); o.botRng();
  assert.equal(geriAlinabilir(o), true);
  assert.equal(geriAl(o, false), false);
  assert.equal(geriAl(o, true), true);
  assert.deepEqual((({ rng, botRng, ...k }) => k)(o), once);
  assert.equal(o.rng.durum(), r0); assert.equal(o.botRng.durum(), b0);
  assert.equal(geriAlinabilir(o), false);
  assert.equal(geriAl(o, true), false, 'aynı hamle ikinci kez geri alınamaz');
  geriAlKaydet(yeniOyun({}, 1));
});
test('geri al: el bittikten sonra ve temizlenince kullanılamaz', () => {
  const o = yeniOyun({}, 7); turBaslat(o);
  geriAlKaydet(o); o.tur.bitti = true;
  assert.equal(geriAl(o, true), false); assert.equal(geriAlinabilir(o), false);
  const o2 = yeniOyun({}, 7); turBaslat(o2); geriAlKaydet(o2); geriAlTemizle(o2);
  assert.equal(geriAlinabilir(o2), false); assert.equal(geriAl(o2, true), false);
});
test('RNG durum yazma: aynı durumdan aynı dizi gelir', () => {
  const r = seedliRng(123), s = seedliRng(123);
  r(); r(); const d = r.durum(); s.durumYaz(d);
  for (let i = 0; i < 5; i++) assert.equal(r(), s());
});
