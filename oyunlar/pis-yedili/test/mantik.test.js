import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, elBaslat, elKur, oyna, cek, pas, elPuanla, elBitir, gorunum, yasalKartlar, oynanabilir, kartPuani, ust, ozelMi, VARSAYILAN_AYARLAR, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } from '../js/mantik.js';
import { karar, renkSec, SEVIYELER } from '../js/bot.js';
import { botOyunu } from './yardimci.js';

const K = (id) => {
  const m = id.match(/^(sn|ka|ku|ma)(\d+)$/);
  return { id, renk: { sn: 'sinek', ka: 'karo', ku: 'kupa', ma: 'maca' }[m[1]], deger: Number(m[2]) };
};
/** Elle kurulmuş el. ust: atılan destenin üst kartı. */
function kur({ eller = [[], [], [], []], ust: u = 'ku5', cekme = [], atilan = [], sira = 0, ceza = 0, yon = 1, renk, ayar = {} } = {}) {
  const o = yeniOyun(ayar, 1); elBaslat(o);
  const el = o.el;
  el.eller = eller.map((e) => e.map(K));
  el.atilan = [...atilan.map(K), K(u)];
  el.renk = renk || K(u).renk;
  el.cekme = cekme.map(K); el.sira = sira; el.ceza = ceza; el.yon = yon; el.cekildi = null; el.kilit = 0;
  return o;
}
const idler = (a) => a.map((k) => k.id).sort();

test('varsayılan ayarlar: 4 oyuncu, 7 kart, 7 cezası 3, hedef 100, puanlar ve çarpanlar', () => {
  assert.equal(VARSAYILAN_AYARLAR.oyuncuSayisi, 4); assert.equal(VARSAYILAN_AYARLAR.elKartSayisi, 7);
  assert.equal(VARSAYILAN_AYARLAR.yediCezasi, 3); assert.equal(VARSAYILAN_AYARLAR.hedef, 100);
  assert.deepEqual(VARSAYILAN_AYARLAR.puan, { vale: 25, yedi: 20, as: 15, kiz: 10, papaz: 10 });
  assert.deepEqual(VARSAYILAN_AYARLAR.carpan, { yedi: 3, vale: 2 });
});

test('dağıtım: 4 oyuncu x 7 kart, 1 açık kart, deste 23, toplam 52, açılış kartı özel değil', () => {
  for (let s = 1; s <= 60; s++) {
    const o = yeniOyun({}, s); const el = elBaslat(o);
    assert.deepEqual(el.eller.map((e) => e.length), [7, 7, 7, 7]);
    assert.equal(el.atilan.length, 1); assert.equal(el.cekme.length, 23);
    assert.equal(new Set([...el.cekme, ...el.atilan, ...el.eller.flat()].map((k) => k.id)).size, 52);
    assert.equal(ozelMi(el.atilan[0]), false);
    assert.equal(el.sira, (o.dagitici + 1) % 4);
  }
});

test('aynı renk ya da aynı sayı atılabilir, başka kart atılamaz', () => {
  const o = kur({ eller: [['ku9', 'ma5', 'sn2', 'ka13'], [], []], ust: 'ku5' });
  assert.deepEqual(idler(yasalKartlar(o.el, 0)), ['ku9', 'ma5']);
  assert.throws(() => oyna(o, 0, 'sn2'), /kural dışı/);
  oyna(o, 0, 'ma5');
  assert.equal(o.el.renk, 'maca'); assert.equal(ust(o.el).id, 'ma5');
});

test('Vale her kartın üstüne atılır; renk seçilmesi zorunlu; seçilen renk geçerlidir', () => {
  const o = kur({ eller: [['ma11', 'ku3'], ['sn9', 'ma2'], ['ka4', 'ka6'], []], ust: 'ku5' });
  assert.throws(() => oyna(o, 0, 'ma11'), /renk/);
  const e = oyna(o, 0, 'ma11', 'karo');
  assert.equal(e.etki, 'vale'); assert.equal(o.el.renk, 'karo');
  assert.equal(o.el.sira, 1);
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), []);            // sn9 ve ma2 karo değil
  assert.throws(() => oyna(o, 1, 'sn9'), /kural dışı/);
});

test('Vale üstündeyken rakip Vale ile karşılık verebilir, aynı rengi de atabilir', () => {
  const o = kur({ eller: [[], ['ka4', 'ma11'], []], ust: 'ma11', renk: 'karo', sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ka4', 'ma11']);
});

test('7: sıradaki 3 kart çeker; 7 ile karşılık verirse ceza birikir (3 -> 6 -> 9)', () => {
  const o = kur({ eller: [['ku7', 'sn2'], ['ma7', 'sn3'], ['ka7', 'ka3', 'ka4'], ['ka2', 'ka5', 'ma3']], ust: 'ku5', cekme: ['sn4', 'sn5', 'sn6', 'sn8', 'sn9', 'sn10', 'ma4', 'ma6', 'ma9', 'ma10'] });
  const e = oyna(o, 0, 'ku7');
  assert.equal(e.etki, 'yedi'); assert.equal(o.el.ceza, 3); assert.equal(o.el.sira, 1);
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ma7']);       // ceza varken yalnız 7
  oyna(o, 1, 'ma7');
  assert.equal(o.el.ceza, 6); assert.equal(o.el.sira, 2);
  oyna(o, 2, 'ka7');
  assert.equal(o.el.ceza, 9); assert.equal(o.el.sira, 3);
  assert.deepEqual(yasalKartlar(o.el, 3), []);                    // 7'si yok
  const c = cek(o, 3);
  assert.equal(c.cekilen.length, 9); assert.equal(o.el.ceza, 0); assert.equal(o.el.eller[3].length, 12);
  assert.equal(o.el.sira, 0);                                     // cezayı çeken sırayı kaybeder
});

test('7 cezasında 7\'si olan oyuncu eklemeyip çekebilir (cezanın tamamını çeker)', () => {
  const o = kur({ eller: [[], ['ma7', 'sn3'], [], []], ust: 'ku7', ceza: 3, sira: 1, cekme: ['sn4', 'sn5', 'sn6', 'sn8'] });
  const c = cek(o, 1);
  assert.equal(c.cekilen.length, 3); assert.equal(o.el.eller[1].length, 5); assert.equal(o.el.sira, 2);
});

test('ceza varken ceza dışı kart (Vale dahil) atılamaz; yalnız cezanın tamamı çekilir', () => {
  const o = kur({ eller: [[], ['ku9', 'sn2', 'ma11'], [], []], ust: 'ku7', ceza: 3, sira: 1, cekme: ['sn4', 'sn5', 'sn6'] });
  assert.throws(() => oyna(o, 1, 'ku9'), /kural dışı/);
  assert.throws(() => oyna(o, 1, 'ma11', 'kupa'), /kural dışı/);
  const c = cek(o, 1);
  assert.equal(c.ceza, true); assert.equal(c.cekilen.length, 3);
});

test('8: sıradaki oyuncu atlanır', () => {
  const o = kur({ eller: [['ku8', 'sn2'], ['ka4'], ['ma3'], ['ma4']], ust: 'ku5' });
  const e = oyna(o, 0, 'ku8');
  assert.equal(e.etki, 'sekiz'); assert.equal(e.atlanan, 1); assert.equal(o.el.sira, 2);
});

test('As: atan oyuncu bir kart daha oynar (sıra değişmez), art arda As da olur', () => {
  const o = kur({ eller: [['ku1', 'ma1', 'ku9', 'sn2'], ['ka4'], ['ma3'], ['ma4']], ust: 'ku5', cekme: ['ka6'] });
  const e = oyna(o, 0, 'ku1');
  assert.equal(e.etki, 'as'); assert.equal(e.tekrar, true); assert.equal(o.el.sira, 0); assert.equal(o.el.asBonus, true);
  assert.deepEqual(idler(yasalKartlar(o.el, 0)), ['ku9', 'ma1']);   // üstte ku1: aynı renk ya da As
  oyna(o, 0, 'ma1'); assert.equal(o.el.sira, 0);                  // art arda As: sıra yine sende
  assert.deepEqual(idler(yasalKartlar(o.el, 0)), []);              // ku9 / sn2 ma1'e uymuyor
  const c = cek(o, 0); assert.equal(c.cekilen.length, 1);
});

test('As sonrası atacak kart yoksa çekilir; çekilen uymuyorsa sıra geçer ve As bonusu biter', () => {
  const o = kur({ eller: [['ku1', 'sn2'], ['ka4'], ['ma3'], ['ma4']], ust: 'ku5', cekme: ['ka9'] });
  oyna(o, 0, 'ku1');
  assert.equal(o.el.sira, 0);
  const c = cek(o, 0);
  assert.equal(c.oynanabilir, false); assert.equal(o.el.sira, 1); assert.equal(o.el.asBonus, false);
});

test('As son kart ise el biter (bir kart daha oynama zorunluluğu yok)', () => {
  const o = kur({ eller: [['ku1'], ['ka4'], ['ma3'], ['ma4']], ust: 'ku5' });
  const e = oyna(o, 0, 'ku1');
  assert.equal(e.elBitti, true); assert.equal(o.el.bitti, true);
});

test('10: yön değişir (0 -> 3 gider, sonra 2 -> 1 yönünde)', () => {
  const o = kur({ eller: [['ku10', 'sn2'], ['ka4'], ['ku3', 'ku4'], ['ku2', 'ku6']], ust: 'ku5' });
  const e = oyna(o, 0, 'ku10');
  assert.equal(e.yonDegisti, true); assert.equal(o.el.yon, -1); assert.equal(o.el.sira, 3);
  oyna(o, 3, 'ku6'); assert.equal(o.el.sira, 2);
});

test('çekme: atacak kartı varsa çekemez; yoksa 1 kart çeker, uyuyorsa atabilir ya da pas', () => {
  let o = kur({ eller: [['ku9', 'sn2'], [], [], []], ust: 'ku5', cekme: ['sn8'] });
  assert.throws(() => cek(o, 0), /atacak kart/);
  o = kur({ eller: [['ma9', 'sn2'], [], [], []], ust: 'ku5', cekme: ['ku8'] });
  const c = cek(o, 0);
  assert.equal(c.oynanabilir, true); assert.equal(o.el.sira, 0); assert.deepEqual(idler(yasalKartlar(o.el, 0)), ['ku8']);
  assert.throws(() => cek(o, 0), /zaten/);
  pas(o, 0); assert.equal(o.el.sira, 1);
  o = kur({ eller: [['ma9', 'sn2'], [], [], []], ust: 'ku5', cekme: ['ku8'] });
  cek(o, 0); oyna(o, 0, 'ku8'); assert.equal(o.el.sira, 2);   // çekilen 8 atılırsa sıradaki atlanır
});

test('çekilen kart uymuyorsa sıra otomatik geçer', () => {
  const o = kur({ eller: [['ma9', 'sn2'], [], [], []], ust: 'ku5', cekme: ['ka2'] });
  const c = cek(o, 0);
  assert.equal(c.oynanabilir, false); assert.equal(o.el.sira, 1); assert.equal(o.el.eller[0].length, 3);
});

test('pas yalnız çekilmiş uygun kart varken geçerli', () => {
  const o = kur({ eller: [['ma9'], [], [], []], ust: 'ku5' });
  assert.throws(() => pas(o, 0), /pas/);
});

test('deste bitince üstteki hariç atılanlar karıştırılıp desteye döner', () => {
  const o = kur({ eller: [['ma9'], [], [], []], ust: 'ku5', cekme: [], atilan: ['sn2', 'sn3', 'sn4'] });
  const c = cek(o, 0);
  assert.equal(c.cekilen.length, 1); assert.equal(o.el.atilan.length, 1); assert.equal(ust(o.el).id, 'ku5');
  assert.equal(o.el.cekme.length, 2);
});

test('çekilecek kart hiç kalmadıysa sıra geçer; herkes çaresizse el kilitlenir ve biter', () => {
  const o = kur({ eller: [['ma9'], ['ma8'], ['ma6'], ['ma7']], ust: 'ku5', cekme: [], atilan: [] });
  cek(o, 0); cek(o, 1); cek(o, 2);
  assert.equal(o.el.bitti, false);
  cek(o, 3);
  assert.equal(o.el.bitti, true); assert.equal(o.el.kilitlendi, true);
  assert.equal(o.el.kazanan, 2);                                  // en az puanlı el (6)
  assert.deepEqual(elPuanla(o).delta, [9, 8, 0, 20]);              // kilitte çarpan yok
});

test('son kart atılınca el biter, kazanan 0 puan alır, diğerleri elindekilerin ceza puanını alır', () => {
  const o = kur({ eller: [['ku9'], ['ma11', 'ku1'], ['sn13', 'sn12', 'ka4', 'ka10'], ['ma7']], ust: 'ku5' });
  const e = oyna(o, 0, 'ku9');
  assert.equal(e.elBitti, true); assert.equal(o.el.bitti, true);
  const r = elPuanla(o);
  assert.equal(r.carpan, 1);
  assert.deepEqual(r.delta, [0, 25 + 15, 10 + 10 + 4 + 10, 20]);
});

test('ceza puanları: Vale 25, 7 20, As 15, Kız/Papaz 10, diğer sayılar yüz değeri (8, 10 dahil)', () => {
  const p = (id) => kartPuani(K(id));
  assert.deepEqual([p('ma11'), p('ma7'), p('ku1'), p('ka12'), p('sn13'), p('ma2'), p('ma8'), p('ma10'), p('ma9')], [25, 20, 15, 10, 10, 2, 8, 10, 9]);
});

test('eli 7 ile bitirmek cezaları x3, Vale ile bitirmek x2 yapar; diğer kartlarla x1', () => {
  const rakip = [['ma11', 'ku1'], ['sn13', 'ka4'], ['ma2']];       // 40, 14, 2
  let o = kur({ eller: [['ku7'], ...rakip], ust: 'ku5' });
  oyna(o, 0, 'ku7'); let r = elPuanla(o);
  assert.equal(r.carpan, 3); assert.deepEqual(r.delta, [0, 120, 42, 6]);
  o = kur({ eller: [['ma11'], ...rakip], ust: 'ku5' });
  oyna(o, 0, 'ma11', 'kupa'); r = elPuanla(o);
  assert.equal(r.carpan, 2); assert.deepEqual(r.delta, [0, 80, 28, 4]);
  o = kur({ eller: [['ku8'], ...rakip], ust: 'ku5' });
  oyna(o, 0, 'ku8'); r = elPuanla(o);
  assert.equal(r.carpan, 1); assert.deepEqual(r.delta, [0, 40, 14, 2]);
});

test('elBitir: puanlar toplanır; hedefe ulaşan olunca oyun biter, en az puanlı kazanır', () => {
  const o = yeniOyun({ hedef: 50 }, 1);
  const bitir = (kazanan, eller) => { elBaslat(o); o.el.bitti = true; o.el.kazanan = kazanan; o.el.eller = eller.map((e) => e.map(K)); return elBitir(o); };
  bitir(0, [[], ['ma11', 'ku1'], ['sn2'], ['sn3']]);
  assert.deepEqual(o.toplam, [0, 40, 2, 3]); assert.equal(o.bitti, false);
  bitir(2, [['ma11'], ['sn9'], [], ['sn4']]);
  assert.deepEqual(o.toplam, [25, 49, 2, 7]); assert.equal(o.bitti, false);
  bitir(2, [['ma11'], ['sn9'], [], ['sn4']]);
  assert.equal(o.bitti, true); assert.equal(o.kazanan, 2); assert.deepEqual(o.sirala, [2, 3, 0, 1]);
});

test('sıra dışı hamle ve elde olmayan kart reddedilir', () => {
  const o = kur({ eller: [['ku9'], ['ku3'], [], []], ust: 'ku5' });
  assert.throws(() => oyna(o, 1, 'ku3'), /sıra/);
  assert.throws(() => oyna(o, 0, 'ku3'), /elde yok/);
  assert.throws(() => cek(o, 1), /sıra/);
});

test('4 oyunculuda 10 sonrası ve 8 atlaması birlikte doğru yöne gider', () => {
  const o = kur({ eller: [['ku10', 'sn2'], ['ku8', 'ma2'], ['ku3', 'ku4'], ['ku2', 'ku6']], ust: 'ku5', yon: -1, sira: 0 });
  oyna(o, 0, 'ku10');              // yön +1 olur, sıra 1
  assert.equal(o.el.yon, 1); assert.equal(o.el.sira, 1);
  oyna(o, 1, 'ku8');               // 2 atlanır -> 3
  assert.equal(o.el.sira, 3);
});

test('Vale ceza yokken Vale\'nin üstüne de atılır; sabit dağıtım elKur çalışır', () => {
  const o = yeniOyun({}, 3);
  elKur(o, { eller: [[K('ma11'), K('sn4')], [K('ka2')], [K('ka3')], [K('ka4')]], ust: K('ku11'), renk: 'karo' });
  assert.deepEqual(idler(yasalKartlar(o.el, 0)), ['ma11']);
  assert.equal(o.el.sira, 0);
});

test('botlar: tüm seviyelerde oyun biter, kart sayısı hep 52, kural dışı hamle yok', () => {
  for (const lv of SEVIYELER) {
    for (let s = 1; s <= 40; s++) {
      const { oyun } = botOyunu(s, [lv, lv, lv, lv], { hedef: 60 });
      assert.equal(oyun.bitti, true);
      assert.ok(oyun.toplam.some((x) => x >= 60));
      assert.equal(oyun.toplam[oyun.kazanan], Math.min(...oyun.toplam));
    }
  }
});

test('bot kararı: ceza varken 7 varsa 7 ekler, yoksa çeker; atacak kart yoksa çeker', () => {
  let o = kur({ eller: [['ma7', 'sn3'], [], [], []], ust: 'ku7', ceza: 3 });
  for (const lv of SEVIYELER) assert.deepEqual(karar(gorunum(o, 0), lv, () => 0.5), { tur: 'oyna', kart: 'ma7' });
  o = kur({ eller: [['ma9', 'sn3'], [], [], []], ust: 'ku7', ceza: 3 });
  for (const lv of SEVIYELER) assert.deepEqual(karar(gorunum(o, 0), lv, () => 0.5), { tur: 'cek' });
  o = kur({ eller: [['ma9', 'sn3'], [], [], []], ust: 'ku5' });
  assert.deepEqual(karar(gorunum(o, 0), 'usta', () => 0.5), { tur: 'cek' });
});

test('bot 7 ekleme: normal ve usta her zaman ekler; kolay ara sıra (rng < 0.2) cezayı çeker; son kart 7 ise kolay da ekler', () => {
  let o = kur({ eller: [['ma7', 'sn3'], [], [], []], ust: 'ku7', ceza: 6 });
  for (const lv of ['normal', 'usta']) assert.equal(karar(gorunum(o, 0), lv, () => 0.0).kart, 'ma7');
  assert.deepEqual(karar(gorunum(o, 0), 'kolay', () => 0.1), { tur: 'cek' });
  assert.equal(karar(gorunum(o, 0), 'kolay', () => 0.9).kart, 'ma7');
  o = kur({ eller: [['ma7'], [], [], []], ust: 'ku7', ceza: 6 });
  assert.equal(karar(gorunum(o, 0), 'kolay', () => 0.1).kart, 'ma7');
});

test('bot As: elde As + onu izleyen son kart varsa önce As oynar (eli bitirir)', () => {
  const o = kur({ eller: [['ku1', 'ku9'], [], [], []], ust: 'ku5' });
  assert.equal(karar(gorunum(o, 0), 'normal', () => 0.5).kart, 'ku1');
  assert.equal(karar(gorunum(o, 0), 'usta', () => 0.5).kart, 'ku1');
});

test('bot kararı: Vale atarken renk de seçer (elde en çok olan renk)', () => {
  const o = kur({ eller: [['ma11', 'sn3', 'sn4', 'sn9'], [], [], []], ust: 'ku5' });
  const d = karar(gorunum(o, 0), 'usta', () => 0.5);
  assert.deepEqual(d, { tur: 'oyna', kart: 'ma11', renk: 'sinek' });
});

test('Vale rengi: usta elindeki 8/10/As devam kartlarının rengini tercih eder; kolay rastgele seçer', () => {
  const o = kur({ eller: [['ma11', 'sn3', 'ka4', 'ka8', 'sn9'], [], [], []], ust: 'ku5' });
  const g = gorunum(o, 0);
  assert.equal(renkSec(g, 'usta', () => 0, 'ma11'), 'karo');   // karo 2 kart + 8; sinek 2 kart
  assert.ok(['maca', 'kupa', 'sinek', 'karo'].includes(renkSec(g, 'kolay', () => 0.3, 'ma11')));
});

test('bot kararı: son kartı atabiliyorsa mutlaka atar', () => {
  const o = kur({ eller: [['ku9', 'ma11'], [], [], []], ust: 'ku5' });
  // iki kart: Vale son kart olarak saklanır (her şeyin üstüne atılır), ku9 önce gider
  assert.equal(karar(gorunum(o, 0), 'usta', () => 0.5).kart, 'ku9');
  const o2 = kur({ eller: [['ku9'], [], [], []], ust: 'ku5' });
  for (const lv of SEVIYELER) assert.equal(karar(gorunum(o2, 0), lv, () => 0.5).kart, 'ku9');
});

test('bot kalitesi: usta, üç kolay bota karşı daha çok kazanır (rastgele beklenti %25)', () => {
  let usta = 0, toplam = 0;
  for (let s = 1; s <= 400; s++) {
    const { oyun } = botOyunu(s, ['usta', 'kolay', 'kolay', 'kolay']);
    if (oyun.kazanan === 0) usta++; toplam++;
  }
  assert.ok(usta / toplam > 0.30, 'usta kazanma oranı ' + usta / toplam);
});

test('oynanabilir: ilk oyuncuda kart sayısı ve oynanabilirlik tutarlı (rastgele durumlar)', () => {
  const o = yeniOyun({}, 11); const el = elBaslat(o);
  for (const k of el.eller[el.sira]) assert.equal(oynanabilir(el, k), k.deger === 11 || k.renk === el.renk || k.deger === ust(el).deger);
});


test('geri al: hamle öncesi duruma döner (RNG ve Set dahil), bir kez kullanılır', () => {
  const o = yeniOyun({}, 5); elBaslat(o); o.el.sira = 0;
  const { rng, botRng, ...kalan } = o;
  const once = structuredClone(kalan), r0 = o.rng.durum(), b0 = o.botRng.durum();
  assert.equal(geriAlKaydet(o), true);
  oyna(o, 0, yasalKartlar(o.el, 0)[0].id);
  o.rng(); o.botRng();
  assert.equal(geriAlinabilir(o), true);
  assert.equal(geriAl(o, false), false);
  assert.equal(geriAl(o, true), true);
  assert.deepEqual((({ rng, botRng, ...k }) => k)(o), once);
  assert.equal(o.rng.durum(), r0); assert.equal(o.botRng.durum(), b0);
  assert.equal(geriAlinabilir(o), false); assert.equal(geriAl(o, true), false);
});
test('geri al: el bittikten sonra ve temizlenince kullanılamaz', () => {
  const o = yeniOyun({}, 7); elBaslat(o); geriAlKaydet(o); o.el.bitti = true;
  assert.equal(geriAl(o, true), false); assert.equal(geriAlinabilir(o), false);
  const o2 = yeniOyun({}, 7); elBaslat(o2); geriAlKaydet(o2); geriAlTemizle(o2);
  assert.equal(geriAl(o2, true), false);
});
