import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, elBaslat, ihaleVer, ihaleSecenekleri, yenidenDagit, kozSec, yasalKartlar, elKazanani, oyna, elPuanla, elBitir, gorunum, guc, kesinHepsi, hepsiniAl, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } from '../js/mantik.js';
import { ihaleKarar, kartSec, kozKarar, SEVIYELER, elTahmini } from '../js/bot.js';
import { botOyunu } from './yardimci.js';

const K = (id) => {
  const m = id.match(/^(sn|ka|ku|ma)(\d+)$/);
  return { id, renk: { sn: 'sinek', ka: 'karo', ku: 'kupa', ma: 'maca' }[m[1]], deger: Number(m[2]) };
};
/** Elle kurulmuş oyun evresi. eller: 4 dizi; masa: [[oyuncu,id],...] */
function kur({ eller = [[], [], [], []], masa = [], sira = 0, kirildi = false, ihale = [0, 5], ayar = {} } = {}) {
  const o = yeniOyun({ kozMaca: true, ...ayar }, 1);   // bu testler koz = maça varsayar
  elBaslat(o);
  const el = o.el;
  el.eller = eller.map((e) => e.map(K));
  el.masa = masa.map(([p, id]) => ({ oyuncu: p, kart: K(id) }));
  el.sira = sira; el.kirildi = kirildi; el.evre = 'oyun';
  el.ihale.kazanan = ihale[0]; el.ihale.deger = ihale[1];
  return o;
}
const idler = (kartlar) => kartlar.map((k) => k.id).sort();

test('dağıtım: 4 oyuncu x 13 kart, hepsi farklı, 52 kart', () => {
  const o = yeniOyun({}, 7); elBaslat(o);
  assert.deepEqual(o.el.eller.map((e) => e.length), [13, 13, 13, 13]);
  assert.equal(new Set(o.el.eller.flat().map((k) => k.id)).size, 52);
  assert.equal(o.el.koz, null);   // varsayılan: koz ihale sonrası ihaleci tarafından seçilir
  assert.equal(o.el.evre, 'ihale');
  assert.equal(o.el.ihale.sira, (o.dagitici + 1) % 4);
});

test('aynı tohum aynı dağıtım', () => {
  const a = yeniOyun({}, 99), b = yeniOyun({}, 99); elBaslat(a); elBaslat(b);
  assert.deepEqual(a.el.eller, b.el.eller);
});

test('ihale: en az 5, her teklif öncekinden yüksek, en çok 13', () => {
  const o = yeniOyun({}, 3); elBaslat(o);
  assert.deepEqual(ihaleSecenekleri(o), [5, 6, 7, 8, 9, 10, 11, 12, 13]);
  const s0 = o.el.ihale.sira;
  assert.throws(() => ihaleVer(o, s0, 4));
  assert.throws(() => ihaleVer(o, (s0 + 1) % 4, 5), /sıra/);
  ihaleVer(o, s0, 7);
  assert.deepEqual(ihaleSecenekleri(o), [8, 9, 10, 11, 12, 13]);
  assert.throws(() => ihaleVer(o, o.el.ihale.sira, 7));
});

test('ihale: üçü pas geçince en yüksek teklif kazanır, oyun evresi başlar, ihaleci açar (koz maça varyantı)', () => {
  const o = yeniOyun({ kozMaca: true }, 3); elBaslat(o);
  const a = o.el.ihale.sira; ihaleVer(o, a, 6);
  let s = o.el.ihale.sira; ihaleVer(o, s, 7);
  s = o.el.ihale.sira; ihaleVer(o, s, 0);
  s = o.el.ihale.sira; ihaleVer(o, s, 0);
  const son = ihaleVer(o, o.el.ihale.sira, 0);
  assert.equal(son.bitti, true);
  assert.equal(o.el.ihale.teklif[o.el.ihale.kazanan], 7);
  assert.equal(o.el.ihale.deger, 7);
  assert.equal(o.el.evre, 'oyun');
  assert.equal(o.el.sira, o.el.ihale.kazanan);
});

test('ihale: pas geçen bir daha konuşmaz; 13 verilince ihale hemen biter', () => {
  const o = yeniOyun({ kozMaca: true }, 4); elBaslat(o);
  const a = o.el.ihale.sira; ihaleVer(o, a, 0);
  const b = o.el.ihale.sira; ihaleVer(o, b, 5);
  const c = o.el.ihale.sira; ihaleVer(o, c, 0);
  const d = o.el.ihale.sira; ihaleVer(o, d, 13);
  assert.equal(o.el.evre, 'oyun'); assert.equal(o.el.ihale.kazanan, d); assert.equal(o.el.ihale.deger, 13);
  assert.notEqual(a, d);
});

test('ihale: herkes pas geçerse ilk konuşan 4 ile zorunlu alır (varsayılan)', () => {
  const o = yeniOyun({}, 5); elBaslat(o);
  const ilk = o.el.ihale.sira; let son;
  for (let i = 0; i < 4; i++) son = ihaleVer(o, o.el.ihale.sira, 0);
  assert.equal(son.yeniden, false); assert.equal(son.zorunlu, true);
  assert.equal(o.el.ihale.kazanan, ilk); assert.equal(o.el.ihale.deger, 4);
  assert.equal(o.el.evre, 'koz');   // ihaleci kozu seçecek
});

test('ihale: hepsiPas=yeniden varyantında eller yeniden dağıtılır; üst üste 2 kezden sonra zorunlu 4', () => {
  const o = yeniOyun({ hepsiPas: 'yeniden' }, 5); elBaslat(o);
  for (let tur = 0; tur < 2; tur++) {
    let son;
    for (let i = 0; i < 4; i++) son = ihaleVer(o, o.el.ihale.sira, 0);
    assert.equal(son.yeniden, true); assert.equal(o.el.evre, 'yeniden');
    const eskiDagitici = o.dagitici; yenidenDagit(o);
    assert.equal(o.dagitici, (eskiDagitici + 1) % 4);
    assert.equal(o.el.evre, 'ihale');
  }
  let son;
  const ilk = o.el.ihale.sira;
  for (let i = 0; i < 4; i++) son = ihaleVer(o, o.el.ihale.sira, 0);
  assert.equal(son.zorunlu, true); assert.equal(o.el.ihale.kazanan, ilk); assert.equal(o.el.ihale.deger, 4);
});

test('koz seçimi (kozMaca=false): ihaleci seçer, sonra oyun başlar', () => {
  const o = yeniOyun({ kozMaca: false }, 8); elBaslat(o);
  assert.equal(o.el.koz, null);
  const a = o.el.ihale.sira; ihaleVer(o, a, 13);
  assert.equal(o.el.evre, 'koz');
  assert.equal(o.el.sira, a); assert.equal(o.el.acan, a);   // ilk kartı ihaleci açar
  assert.throws(() => oyna(o, a, o.el.eller[a][0].id), /oyun evresi/);   // koz seçilmeden kart oynanamaz
  assert.throws(() => kozSec(o, 'yildiz'), /geçersiz koz/);
  kozSec(o, 'kupa'); assert.equal(o.el.koz, 'kupa'); assert.equal(o.el.evre, 'oyun'); assert.equal(o.el.kozSecen, a);
  assert.throws(() => kozSec(o, 'maca'), /koz evresi/);   // koz bir kez seçilir
});

test('koz seçimi (varsayılan): herkes ihaleci kozu seçince o renk el boyunca geçerli, kazanan o rengi baz alır', () => {
  const o = yeniOyun({}, 12); elBaslat(o);
  ihaleVer(o, o.el.ihale.sira, 5);
  for (let i = 0; i < 3; i++) ihaleVer(o, o.el.ihale.sira, 0);
  kozSec(o, 'karo');
  assert.equal(o.el.koz, 'karo');
  const w = elKazanani([{ oyuncu: 0, kart: K('ma13') }, { oyuncu: 1, kart: K('ka2') }, { oyuncu: 2, kart: K('ma1') }, { oyuncu: 3, kart: K('ka3') }], o.el.koz);
  assert.equal(w.oyuncu, 3);   // koz karo: en büyük karo kazanır
});

test('koz maça varyantı (kozMaca=true): koz baştan maça, koz evresi yok', () => {
  const o = yeniOyun({ kozMaca: true }, 8); elBaslat(o);
  assert.equal(o.el.koz, 'maca');
  ihaleVer(o, o.el.ihale.sira, 13);
  assert.equal(o.el.evre, 'oyun');
});

test('koz seçimini botlar yapar: en çok ve en büyük kartın olduğu renk', () => {
  const g = { el: ['ku1', 'ku13', 'ku12', 'ku9', 'ku5', 'ku4', 'ma2', 'ma3', 'sn2', 'sn5', 'ka3', 'ka6', 'ka7'].map(K) };
  assert.equal(kozKarar(g), 'kupa');
  const h = { el: ['ma1', 'ma13', 'ma12', 'ma10', 'ma8', 'ma4', 'ku2', 'ku3', 'sn2', 'sn5', 'ka3', 'ka6', 'ka7'].map(K) };
  assert.equal(kozKarar(h, 'usta', Math.random), 'maca');
});

test('açılış: koz kırılmadan koz açılamaz, elde yalnız koz varsa açılır', () => {
  let o = kur({ eller: [['ma5', 'ku3', 'sn9'], [], [], []], sira: 0 });
  assert.deepEqual(idler(yasalKartlar(o.el, 0)), ['ku3', 'sn9']);
  o = kur({ eller: [['ma5', 'ku3', 'sn9'], [], [], []], sira: 0, kirildi: true });
  assert.deepEqual(idler(yasalKartlar(o.el, 0)), ['ku3', 'ma5', 'sn9']);
  o = kur({ eller: [['ma5', 'ma9'], [], [], []], sira: 0 });
  assert.deepEqual(idler(yasalKartlar(o.el, 0)), ['ma5', 'ma9']);
});

test('renge uymak zorunlu ve büyük atmak zorunlu', () => {
  const o = kur({ eller: [[], ['ku3', 'ku9', 'ku12', 'sn2'], [], []], masa: [[0, 'ku10']], sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ku12']);
});

test('büyük yoksa o renkten herhangi biri atılır', () => {
  const o = kur({ eller: [[], ['ku3', 'ku9', 'sn2', 'ma4'], [], []], masa: [[0, 'ku13']], sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ku3', 'ku9']);
});

test('As en büyük kart sayılır', () => {
  assert.equal(guc(K('ku1')), 14);
  const o = kur({ eller: [[], ['ku1', 'ku9'], [], []], masa: [[0, 'ku13']], sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ku1']);
});

test('renk yoksa koz atmak zorunlu', () => {
  const o = kur({ eller: [[], ['sn2', 'ma4', 'ma9', 'ka5'], [], []], masa: [[0, 'ku13']], sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ma4', 'ma9']);
});

test('masada koz varsa büyük koz atmak zorunlu; büyüğü yoksa herhangi koz', () => {
  let o = kur({ eller: [[], ['ma4', 'ma11', 'sn2'], [], []], masa: [[0, 'ku13'], [3, 'ma9']], sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ma11']);
  o = kur({ eller: [[], ['ma4', 'ma6', 'sn2'], [], []], masa: [[0, 'ku13'], [3, 'ma9']], sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ma4', 'ma6']);
});

test('kesilmiş elde açılan renk elde varsa büyük atma şartı yoktur ama renge uyulur', () => {
  const o = kur({ eller: [[], ['ku3', 'ku12', 'sn2'], [], []], masa: [[0, 'ku5'], [3, 'ma2']], sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ku12', 'ku3']);
});

test('renk de koz da yoksa her kart atılır', () => {
  const o = kur({ eller: [[], ['sn2', 'ka5', 'ka7'], [], []], masa: [[0, 'ku13']], sira: 1 });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ka5', 'ka7', 'sn2']);
});

test('koz açıldıysa koza uymak ve büyük koz atmak zorunlu', () => {
  const o = kur({ eller: [[], ['ma3', 'ma12', 'ku2'], [], []], masa: [[0, 'ma10']], sira: 1, kirildi: true });
  assert.deepEqual(idler(yasalKartlar(o.el, 1)), ['ma12']);
});

test('el kazananı: koz her rengi yener, en büyük koz kazanır, renk yoksa açılan renk kazanır', () => {
  const m = (...x) => x.map(([p, id]) => ({ oyuncu: p, kart: K(id) }));
  assert.equal(elKazanani(m([0, 'ku13'], [1, 'ku1'], [2, 'ma2'], [3, 'ku5']), 'maca').oyuncu, 2);
  assert.equal(elKazanani(m([0, 'ku13'], [1, 'ma2'], [2, 'ma7'], [3, 'ku5']), 'maca').oyuncu, 2);
  assert.equal(elKazanani(m([0, 'ku9'], [1, 'sn1'], [2, 'ka13'], [3, 'ku10']), 'maca').oyuncu, 3);
  assert.equal(elKazanani(m([0, 'ku2'], [1, 'ku1'], [2, 'ku13'], [3, 'ku12']), 'maca').oyuncu, 1);
});

test('oyna: kural dışı kart ve sıra dışı oynama reddedilir', () => {
  const o = kur({ eller: [['ku3', 'sn9'], ['ku2', 'ku5'], [], []], masa: [[0, 'ku4']], sira: 1 });
  assert.throws(() => oyna(o, 0, 'sn9'), /sıra/);
  assert.throws(() => oyna(o, 1, 'ku2'), /kural dışı/);   // ku5 > ku4 zorunlu
  const e = oyna(o, 1, 'ku5'); assert.equal(e.elBitti, false); assert.equal(o.el.sira, 2);
});

test('4. kart atılınca el biter, kazanan sonraki eli açar, kazanılan sayılır, koz kırılır', () => {
  const o = kur({ eller: [['ku3', 'ku4'], ['ku9', 'ku8'], ['ma2', 'sn7'], ['ku12', 'ku2']], masa: [], sira: 0 });
  o.el.ihale.kazanan = 0;
  oyna(o, 0, 'ku3'); oyna(o, 1, 'ku9'); const e3 = oyna(o, 2, 'ma2');
  assert.equal(o.el.kirildi, true);
  const e = oyna(o, 3, 'ku12');
  assert.equal(e.elBitti, true); assert.equal(e.kazanan, 2); assert.equal(e.masa.length, 4);
  assert.equal(o.el.kazanilan[2], 1); assert.equal(o.el.sira, 2); assert.equal(o.el.masa.length, 0);
  void e3;
});

test('boş renk bilgisi: renk atmayan oyuncunun o renkte bitirdiği kaydedilir', () => {
  const o = kur({ eller: [['ku3'], ['sn2', 'sn5'], [], []], masa: [[0, 'ku4']], sira: 1 });
  oyna(o, 1, 'sn2');
  assert.ok(o.el.bosRenk[1].has('kupa'));
});

test('puanlama: ihale tutarsa aldığı el kadar, tutmazsa -ihale; diğerleri aldığı el kadar; hiç el almayan -ihale', () => {
  const o = kur({ ihale: [0, 6] });
  o.el.kazanilan = [7, 3, 3, 0];
  let r = elPuanla(o);
  assert.deepEqual(r.delta, [7, 3, 3, -6]); assert.equal(r.tuttu, true);
  o.el.kazanilan = [5, 4, 4, 0];
  r = elPuanla(o);
  assert.deepEqual(r.delta, [-6, 4, 4, -6]); assert.equal(r.tuttu, false);
  o.el.kazanilan = [6, 7, 0, 0]; r = elPuanla(o);
  assert.deepEqual(r.delta, [6, 7, -6, -6]);
});

test('puanlama: sifirElCezasi kapalıysa el almayana ceza yok', () => {
  const o = kur({ ihale: [1, 5], ayar: { sifirElCezasi: false } });
  o.el.kazanilan = [0, 5, 4, 4];
  assert.deepEqual(elPuanla(o).delta, [0, 5, 4, 4]);
});

test('elBitir: toplama eklenir, dağıtıcı ilerler, el sayısı dolunca oyun biter ve kazanan en yüksek toplam', () => {
  const o = yeniOyun({ elSayisi: 2 }, 1); const d0 = o.dagitici;
  for (let i = 0; i < 2; i++) {
    elBaslat(o); o.el.ihale.kazanan = 1; o.el.ihale.deger = 5; o.el.kazanilan = [3, 5, 3, 2];
    elBitir(o);
  }
  assert.deepEqual(o.toplam, [6, 10, 6, 4]);
  assert.equal(o.bitti, true); assert.equal(o.kazanan, 1);
  assert.equal(o.dagitici, (d0 + 2) % 4);
  assert.equal(o.gecmis.length, 2);
});

test('tur numarası: el bitti ama puanlanmadıysa hâlâ bu tur, elBitir sonrası kapandı işareti (Tur 0/5 hatası)', () => {
  const o = yeniOyun({ elSayisi: 5 }, 3);
  elBaslat(o); o.el.ihale.kazanan = 0; o.el.ihale.deger = 5; o.el.kazanilan = [5, 3, 3, 2];
  o.el.evre = 'bitti';
  assert.ok(!o.el.kapandi); assert.equal(o.elNo, 0);   // ekranda elNo+1 = 1 gösterilir
  elBitir(o);
  assert.equal(o.el.kapandi, true); assert.equal(o.elNo, 1);   // ekranda elNo = 1 gösterilir
  elBaslat(o);
  assert.ok(!o.el.kapandi);   // yeni el: ekranda 2
});

test('botlar: tüm seviyelerde 13 el, 52 kart oynanır, kural dışı hamle yok, oyun biter', () => {
  for (const lv of SEVIYELER) {
    for (let s = 1; s <= 25; s++) {
      const { oyun } = botOyunu(s, [lv, lv, lv, lv], { elSayisi: 3 });
      assert.equal(oyun.bitti, true); assert.equal(oyun.gecmis.length, 3);
      for (const r of oyun.gecmis) assert.equal(r.kazanilan.reduce((a, b) => a + b, 0), 13);
    }
  }
});

test('botlar: karışık seviyeler, farklı elSayisi ve kozMaca=false ile de bitiyor', () => {
  for (let s = 1; s <= 20; s++) {
    botOyunu(s, ['kolay', 'normal', 'usta', 'usta'], { elSayisi: 3 });
    botOyunu(s, ['usta', 'usta', 'usta', 'usta'], { elSayisi: 2, kozMaca: false });
    botOyunu(s, ['normal', 'kolay', 'usta', 'normal'], { elSayisi: 2, kozMaca: true, hepsiPas: 'yeniden' });
  }
});

test('bot ihalesi: güçlü el teklif verir, zayıf el pas geçer, kolay bot da sınır içinde kalır', () => {
  const o = yeniOyun({}, 1); elBaslat(o);
  const guclu = ['ma1', 'ma13', 'ma12', 'ma11', 'ma10', 'ma9', 'ma8', 'ku1', 'ku13', 'sn1', 'sn13', 'ka1', 'ka13'].map(K);
  const zayif = ['ma2', 'ma3', 'ku2', 'ku3', 'ku4', 'sn2', 'sn3', 'sn4', 'sn5', 'ka2', 'ka3', 'ka4', 'ka6'].map(K);
  assert.ok(elTahmini(guclu, 'maca') > 9); assert.ok(elTahmini(zayif, 'maca') < 2);
  o.el.eller[0] = guclu; o.el.eller[1] = zayif; o.el.ihale.sira = 0;
  assert.equal(ihaleKarar(gorunum(o, 0), 'usta', () => 0.5), 5);
  assert.equal(ihaleKarar(gorunum(o, 1), 'usta', () => 0.5), null);
  assert.equal(ihaleKarar(gorunum(o, 1), 'normal', () => 0.99), null);
});

test('bot kart seçimi: son oyuncu en ucuz kazandıran kartı atar; kazanamıyorsa en küçüğünü', () => {
  let o = kur({ eller: [[], [], ['ku3', 'ku12', 'ku13', 'sn2'], []], masa: [[0, 'ku5'], [1, 'ku9'], [3, 'ku8']], sira: 2, ihale: [0, 5] });
  assert.equal(kartSec(gorunum(o, 2), 'usta', Math.random), 'ku12');
  o = kur({ eller: [[], [], ['ku3', 'ku4', 'sn2'], []], masa: [[0, 'ku5'], [1, 'ku9'], [3, 'ku8']], sira: 2, ihale: [0, 5] });
  assert.equal(kartSec(gorunum(o, 2), 'usta', Math.random), 'ku3');
});

test('bot: tek yasal kart varsa onu atar; renk yokken koz zorunluluğuna uyar', () => {
  const o = kur({ eller: [[], ['sn2', 'ma4', 'ma9', 'ka5'], [], []], masa: [[0, 'ku13']], sira: 1 });
  for (const lv of SEVIYELER) assert.ok(['ma4', 'ma9'].includes(kartSec(gorunum(o, 1), lv, Math.random)));
});

test('bot kalitesi: usta, 3 kolay bota karşı ortalamada onlardan fazla puan alır', () => {
  let usta = 0, kolay = 0;
  for (let s = 1; s <= 120; s++) {
    const { oyun } = botOyunu(s, ['usta', 'kolay', 'kolay', 'kolay'], { elSayisi: 8 });
    usta += oyun.toplam[0]; kolay += (oyun.toplam[1] + oyun.toplam[2] + oyun.toplam[3]) / 3;
  }
  assert.ok(usta > kolay, `usta ${usta} kolay ${kolay}`);
});

test('gorunum: botlara yalnız kendi eli ve açık bilgi verilir', () => {
  const o = yeniOyun({}, 2); elBaslat(o);
  const g = gorunum(o, 1);
  assert.equal(g.el.length, 13); assert.equal(g.elKartSayisi.length, 4);
  assert.equal(g.eller, undefined);
});

/* ---- R10: kesin eller ("Hepsini aç") ---- */
test('kesin eller: koz kupa iken elinde A-K-Q-J kupa varsa hepsi kesin, düğme kalan 4 eli toplar', () => {
  const o = kur({ eller: [['ku1', 'ku13', 'ku12', 'ku11'], ['ku10', 'ku9', 'ku8', 'ku7'], ['ma2', 'ma3', 'ma4', 'ma5'], ['sn2', 'sn3', 'sn4', 'sn5']], sira: 0, ihale: [0, 5] });
  o.el.koz = 'kupa'; o.el.elSayaci = 9;   // 4 kart kaldı → 4 el kaldı
  assert.equal(kesinHepsi(gorunum(o, 0), 0), true);
  assert.equal(kesinHepsi(o, 0), true);   // ham oyun nesnesiyle de çalışır
  assert.equal(hepsiniAl(o, 0), 4);
  assert.equal(o.el.kazanilan[0], 4); assert.equal(o.el.elSayaci, 13); assert.equal(o.el.evre, 'bitti');
});

test('kesin eller: Vale (J) düştükten sonra elde A-K-Q-10 kupa kesin', () => {
  const o = kur({ eller: [['ku1', 'ku13', 'ku12', 'ku10'], ['ku9', 'ku8', 'ku7', 'ku6'], ['ma2', 'ma3', 'ma4', 'ma5'], ['sn2', 'sn3', 'sn4', 'sn5']], sira: 0, ihale: [0, 5] });
  o.el.koz = 'kupa'; o.el.oynanan = ['ku11']; o.el.elSayaci = 9;   // kupa Vale oynandı
  assert.equal(kesinHepsi(gorunum(o, 0), 0), true);
  assert.equal(hepsiniAl(o, 0), 4);
  assert.equal(o.el.kazanilan[0], 4);
});

test('kesin eller: Vale (J) dışarıdayken elde A-K-Q-10 kupa kesin değil', () => {
  const o = kur({ eller: [['ku1', 'ku13', 'ku12', 'ku10'], ['ku11', 'ku8', 'ku7', 'ku6'], ['ma2', 'ma3', 'ma4', 'ma5'], ['sn2', 'sn3', 'sn4', 'sn5']], sira: 0, ihale: [0, 5] });
  o.el.koz = 'kupa';   // Vale (ku11) rakibin elinde, oynanmadı
  assert.equal(kesinHepsi(gorunum(o, 0), 0), false);
  assert.throws(() => hepsiniAl(o, 0), /kesin/);
});

/* ---- Puanlama / sayaç regresyon testleri ("kart aldım ama işlemedi" şikâyeti) ---- */
const bagimsizKazanan = (masa, koz) => {   // elKazanani'dan bağımsız, düz kural okuması
  const ilk = masa[0].kart.renk; let w = masa[0];
  for (const x of masa.slice(1)) {
    const a = x.kart, b = w.kart;
    if (a.renk === koz && b.renk !== koz) w = x;
    else if (a.renk === b.renk && (a.renk === koz || a.renk === ilk) && guc(a) > guc(b)) w = x;
  }
  return w.oyuncu;
};

test('puanlama özeti: her satır kimin ne dediğini, kaç aldığını ve puanını verir; satır puanları delta ile aynı', () => {
  const o = kur({ ihale: [2, 6] });
  o.el.ihale.teklif = [5, 0, 6, 0]; o.el.kazanilan = [3, 0, 7, 3];
  const r = elPuanla(o);
  assert.deepEqual(r.delta, [3, -6, 7, 3]);
  assert.deepEqual(r.satirlar.map((x) => x.puan), r.delta);
  assert.deepEqual(r.satirlar.map((x) => x.neden), ['savunma', 'sifir', 'tuttu', 'savunma']);
  assert.deepEqual(r.satirlar.map((x) => x.soz), [5, 0, 6, 0]);   // 5 dedi ama geçildi, pas, ihale, pas
  assert.equal(r.satirlar[2].ihaleci, true);
});

test('puanlama sınırı: ihaleci tam ihale kadar el alırsa tutar, bir eksik alırsa yatar (-ihale); fazla el de aldığı tüm eller kadar puan getirir', () => {
  let o = kur({ ihale: [0, 7] }); o.el.kazanilan = [7, 2, 2, 2];
  assert.equal(elPuanla(o).delta[0], 7);
  o = kur({ ihale: [0, 7] }); o.el.kazanilan = [6, 3, 2, 2];
  assert.deepEqual(elPuanla(o).delta, [-7, 3, 2, 2]);
  o = kur({ ihale: [0, 5] }); o.el.kazanilan = [10, 1, 1, 1];
  assert.deepEqual(elPuanla(o).delta, [10, 1, 1, 1]);
});

test('puanlama: 4 dedi 6 aldı → +6', () => {
  const o = kur({ ihale: [0, 4] }); o.el.kazanilan = [6, 3, 2, 2];
  const r = elPuanla(o);
  assert.equal(r.tuttu, true);
  assert.deepEqual(r.delta, [6, 3, 2, 2]);
  assert.equal(r.satirlar[0].puan, 6);
});

test('alınan el sayacı: 4. kart atılınca yalnız kazananın sayacı 1 artar, diğerleri değişmez; 13 elde toplam 13', () => {
  const o = kur({ eller: [['ku3'], ['ku9'], ['ku12'], ['ku5']], sira: 0, ihale: [0, 5] });
  o.el.elSayaci = 12; o.el.kazanilan = [4, 3, 3, 2];
  for (const [p, id] of [[0, 'ku3'], [1, 'ku9'], [2, 'ku12']]) {
    const e = oyna(o, p, id); assert.equal(e.elBitti, false);
    assert.deepEqual(o.el.kazanilan, [4, 3, 3, 2]);   // el bitmeden sayaç oynamaz
  }
  const e = oyna(o, 3, 'ku5');
  assert.equal(e.elBitti, true); assert.equal(e.kazanan, 2); assert.equal(e.elSonu, true);
  assert.deepEqual(o.el.kazanilan, [4, 3, 4, 2]);
  assert.equal(o.el.kazanilan.reduce((a, b) => a + b, 0), 13);
  assert.deepEqual(gorunum(o, 1).kazanilan, [4, 3, 4, 2]);
});

test('tam oyun denetimi (400+ el): her elin kazananı bağımsız hesapla aynı, sayaçlar olay sayısıyla aynı, 13 el, puanlar toplama doğru işlenir', () => {
  for (let tohum = 1; tohum <= 40; tohum++) {
    for (const kozMaca of [false, true]) {
      const o = yeniOyun({ kozMaca, elSayisi: 5 }, tohum);
      while (!o.bitti) {
        elBaslat(o); const el = o.el;
        while (el.evre === 'ihale') { const p = el.ihale.sira; ihaleVer(o, p, ihaleKarar(gorunum(o, p), 'normal', o.botRng) || 0); }
        if (el.evre === 'koz') kozSec(o, kozKarar(gorunum(o, el.ihale.kazanan)));
        const say = [0, 0, 0, 0];
        while (el.evre === 'oyun') {
          const p = el.sira, ev = oyna(o, p, kartSec(gorunum(o, p), 'usta', o.botRng));
          if (ev.elBitti) {
            assert.equal(ev.kazanan, bagimsizKazanan(ev.masa, el.koz), `kazanan farkı tohum ${tohum}`);
            say[ev.kazanan]++;
            assert.deepEqual(el.kazanilan, say, `sayaç farkı tohum ${tohum}`);
          }
        }
        assert.equal(say.reduce((a, b) => a + b, 0), 13);
        const onceki = o.toplam.slice(), ih = el.ihale;
        const r = elBitir(o);
        r.satirlar.forEach((s, i) => {
          const beklenen = i === ih.kazanan ? (say[i] >= ih.deger ? say[i] : -ih.deger) : (say[i] === 0 ? -ih.deger : say[i]);
          assert.equal(s.puan, beklenen);
          assert.equal(o.toplam[i], onceki[i] + beklenen, 'toplam işlenmedi');
        });
      }
      assert.equal(o.toplam.reduce((a, b) => a + b, 0), o.gecmis.reduce((a, r) => a + r.delta.reduce((x, y) => x + y, 0), 0));
    }
  }
});


test('geri al: hamle öncesi duruma döner (RNG ve Set dahil), bir kez kullanılır', () => {
  const o = yeniOyun({ kozMaca: true }, 5); elBaslat(o);
  const { rng, botRng, ...kalan } = o;
  const once = structuredClone(kalan), r0 = o.rng.durum(), b0 = o.botRng.durum();
  assert.equal(geriAlKaydet(o), true);
  ihaleVer(o, o.el.ihale.sira, 5);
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
