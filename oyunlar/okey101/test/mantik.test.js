import test from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../js/mantik.js';
import { botTurunuOyna, botCek, botAc, SEVIYELER } from '../js/bot.js';
import { perCoz, SEC_101 } from '../js/motor/per.js';
import { jokerMi, tas } from '../js/motor/tas.js';
import { id, bagimsizPerMi } from '../../okey-motoru/test/yardimci.js';

const OKEY = { renk: 0, sayi: 5 }, J1 = id(0, 0, 5), J2 = id(1, 0, 5);   // okey = sarı 5
const toplam = (o) => [...o.el.deste, o.el.gosterge, ...o.el.eller.flat(), ...o.el.atik.flat(), ...o.el.masa.flatMap((m) => m.siralama.map((x) => x.id))];
function kur(el, { okey = OKEY, acilan = [], elSayisi = 3, masa = [] } = {}) {
  const o = M.yeniOyun({ elSayisi }, 4); M.elBaslat(o); const e = o.el;
  e.okey = okey; e.sira = 0; e.asama = 'at'; e.eller[0] = el.slice(); e.atik = [[], [], [], []];
  for (const p of acilan) { e.acilan[p] = true; e.aciciTur[p] = 'per'; }
  e.masa = masa; e.perSay = masa.length;
  return o;
}
// 13'lü grup (sarı,mavi,siyah)=39, kırmızı 11-12-13=36, mavi 9-10-11=30  => 105
const GRUP13 = [id(0, 0, 13), id(0, 1, 13), id(0, 2, 13)], SERI_K = [id(0, 3, 11), id(0, 3, 12), id(0, 3, 13)], SERI_M = [id(0, 1, 9), id(0, 1, 10), id(0, 1, 11)];
const ACIS_EL = [...GRUP13, ...SERI_K, ...SERI_M];
const ARTIK = [id(0, 2, 2), id(0, 0, 3), id(1, 1, 6)];

test('dağıtım: 22/21/21/21, deste 20, 106 benzersiz taş', () => {
  for (let s = 1; s <= 40; s++) {
    const o = M.yeniOyun({}, s); M.elBaslat(o); const e = o.el;
    assert.deepEqual(e.eller.map((x) => x.length).sort(), [21, 21, 21, 22]); assert.equal(e.deste.length, 20);
    assert.equal(e.eller[e.sira].length, 22); assert.equal(e.asama, 'at');
    assert.equal(new Set(toplam(o)).size, 106);
  }
});
test('el açma: 101 puan ve üstü geçerli, eksik puan reddedilir', () => {
  const o = kur([...ACIS_EL, ...ARTIK]);
  const d = M.acisDene(o, 0, [GRUP13, SERI_K, SERI_M]); assert.equal(d.gecerli, true); assert.equal(d.puan, 105);
  const az = M.acisDene(o, 0, [GRUP13, SERI_K]); assert.equal(az.gecerli, false); assert.equal(az.hata, 'puanAz'); assert.equal(az.puan, 75);
  const r = M.ac(o, [GRUP13, SERI_K, SERI_M]);
  assert.equal(r.puan, 105); assert.equal(o.el.masa.length, 3); assert.equal(o.el.eller[0].length, 3); assert.equal(o.el.acilan[0], true);
  assert.equal(M.ac(o, [ARTIK]).hata, 'zatenAcik');
});
test('el açma hataları: geçersiz per, elde olmayan taş, tekrar, tüm taşlar, sıra', () => {
  const o = kur([...ACIS_EL, ...ARTIK, id(1, 1, 13)]);
  assert.equal(M.acisDene(o, 0, [[id(0, 0, 13), id(0, 1, 13), id(1, 1, 13)], SERI_K, SERI_M]).hata, 'perGecersiz');   // iki mavi 13
  assert.equal(M.acisDene(o, 0, [[id(0, 0, 1), id(0, 1, 1), id(0, 2, 1)]]).hata, 'elde');
  assert.equal(M.acisDene(o, 0, [GRUP13, GRUP13]).hata, 'tekrar');
  const tamEl = kur(ACIS_EL);  // hepsi per: en az bir taş kalmalı
  assert.equal(M.acisDene(tamEl, 0, [GRUP13, SERI_K, SERI_M]).hata, 'birTasKalmali');
  const o2 = kur([...ACIS_EL, ...ARTIK]); o2.el.asama = 'cek';
  assert.equal(M.acisDene(o2, 0, [GRUP13, SERI_K, SERI_M]).hata, 'sira');
});
test('okey açışta temsil ettiği değerle puanlanır; sahte okey okey taşı değerinde', () => {
  // mavi 9, mavi 10, okey (=11 en yüksek) -> 30; sahte okey = sarı 5
  const el = [id(0, 1, 9), id(0, 1, 10), J1, ...GRUP13, ...SERI_K, id(0, 2, 2)];
  const o = kur(el);
  assert.equal(M.acisDene(o, 0, [[id(0, 1, 9), id(0, 1, 10), J1], GRUP13, SERI_K]).puan, 30 + 39 + 36);
  const o2 = kur([id(0, 0, 4), 104, id(0, 0, 6), id(0, 2, 2), ...GRUP13, ...SERI_K, ...SERI_M, id(1, 2, 9)]);
  assert.equal(M.acisDene(o2, 0, [[id(0, 0, 4), 104, id(0, 0, 6)], GRUP13, SERI_K, SERI_M]).puan, 15 + 39 + 36 + 30);
});
test('101\'de 12-13-1 geçersiz (1 yalnız küçük)', () => {
  const o = kur([id(0, 3, 12), id(0, 3, 13), id(0, 3, 1), ...GRUP13, ...SERI_M, id(0, 2, 2)]);
  assert.equal(M.acisDene(o, 0, [[id(0, 3, 12), id(0, 3, 13), id(0, 3, 1)], GRUP13, SERI_M]).hata, 'perGecersiz');
});
test('çift açma: en az 5 çift, 4 reddedilir, okeyle çift olur, çift per genişletilemez', () => {
  const c = (r, s) => [id(0, r, s), id(1, r, s)];
  const cift5 = [c(0, 1), c(1, 2), c(2, 3), c(3, 4), [id(0, 1, 9), J1]];
  const el = [...cift5.flat(), id(0, 2, 12), id(0, 3, 13)];
  const o = kur(el);
  assert.equal(M.acisDene(o, 0, cift5.slice(0, 4), 'cift').hata, 'ciftAz');
  assert.equal(M.acisDene(o, 0, [...cift5.slice(0, 4), [id(0, 1, 9), id(0, 2, 12)]], 'cift').hata, 'ciftGecersiz');
  const r = M.ac(o, cift5, 'cift'); assert.equal(r.puan, 5); assert.equal(o.el.aciciTur[0], 'cift');
  assert.equal(M.isleAdaylari(o, 0, id(0, 3, 13)).length, 0);       // çift per'lere işlenmez
});
test('işleme: seriye uç taş, gruba eksik renk, açmadan işlenemez, bir taş kalmalı', () => {
  const o = kur([...ACIS_EL, id(0, 1, 12), id(1, 3, 13), id(0, 3, 9), id(1, 3, 2)]);
  assert.equal(M.isle(o, id(0, 1, 12), 0).hata, 'acik degil');
  M.ac(o, [GRUP13, SERI_K, SERI_M]);                                  // masa: 0 grup13, 1 kırmızı 11-13, 2 mavi 9-11
  assert.deepEqual(M.isleAdaylari(o, 0, id(0, 1, 12)), [2]);          // mavi 12 -> mavi 9-12
  assert.deepEqual(M.isleAdaylari(o, 0, id(1, 3, 13)), [0]);          // kırmızı 13 grubu 4'e tamamlar; seride tekrar olur
  assert.deepEqual(M.isleAdaylari(o, 0, id(0, 3, 9)), []);
  assert.equal(M.isle(o, id(0, 3, 9), 1).hata, 'uymuyor');
  assert.ok(M.isle(o, id(0, 1, 12), 2).masa); assert.equal(o.el.masa[2].siralama.length, 4);
  assert.ok(M.isle(o, id(1, 3, 13), 0).masa); assert.equal(o.el.masa[0].siralama.length, 4);
  assert.equal(M.isle(o, id(1, 3, 13), 0).hata, 'elde');
  assert.equal(o.el.eller[0].length, 2);
});
test('açmış oyuncu yeni per indirir (eşik yok), çift açan indiremez, bir taş kalmalı', () => {
  const yeni = [id(0, 0, 2), id(0, 1, 2), id(0, 2, 2)];
  const o = kur([...ACIS_EL, ...yeni, id(1, 3, 7)]);
  assert.equal(M.perKoyDene(o, 0, [yeni]).hata, 'acik degil');
  M.ac(o, [GRUP13, SERI_K, SERI_M]);
  const r = M.perKoy(o, [yeni]); assert.equal(r.puan, 6); assert.equal(o.el.masa.length, 4); assert.equal(o.el.eller[0].length, 1);
  assert.equal(M.perKoyDene(o, 0, [[id(1, 3, 7)]]).hata, 'birTasKalmali');
  const o2 = kur([...yeni, id(1, 3, 7)], { acilan: [0] }); o2.el.aciciTur[0] = 'cift';
  assert.equal(M.perKoyDene(o2, 0, [yeni]).hata, 'acik degil');
});
test('işleme: okey (joker) uca/gruba işlenir; el tek taşa inerse işlenmez', () => {
  const o = kur([...ACIS_EL, J1, id(0, 2, 2)]);
  M.ac(o, [GRUP13, SERI_K, SERI_M]);
  assert.ok(M.isleAdaylari(o, 0, J1).length >= 1);
  assert.ok(M.isle(o, J1, 2).masa);
  assert.equal(M.isle(o, id(0, 2, 2), 0).hata, 'birTasKalmali');
});
test('açılmamışken kullanılamayan atık alınamaz; bot da almaz', () => {
  const o = M.yeniOyun({}, 2); M.elBaslat(o); const e = o.el;
  e.okey = OKEY; e.sira = 1; e.asama = 'cek';
  const u = id(0, 3, 2);
  e.atik[0] = [u];
  e.eller[1] = [id(0, 0, 1), id(0, 1, 3), id(0, 2, 5), id(0, 3, 7), id(0, 0, 9), id(0, 1, 11), id(0, 2, 13), id(1, 0, 2), id(1, 1, 4), id(1, 2, 6), id(1, 3, 8), id(1, 0, 10)];
  assert.equal(M.atikKullanilabilir(o, 1, u), false);
  assert.throws(() => M.cek(o, 'atik'), /kullanamazsın/);
  assert.equal(e.alinanAtik, null); assert.equal(e.atik[0].length, 1); assert.equal(e.eller[1].length, 12); assert.equal(e.asama, 'cek');
  assert.equal(botCek(o, 1, 'normal', () => 0.9), 'deste');
});
test('açılmamışken 101 puan açılabiliyorsa atık alınabilir; alınan taş kullanılmadan atış yapılamaz', () => {
  const o = M.yeniOyun({}, 2); M.elBaslat(o); const e = o.el;
  e.okey = OKEY; e.sira = 1; e.asama = 'cek';
  const dortlu = [id(0, 0, 13), id(0, 1, 13), id(0, 2, 13), id(0, 3, 13)], seri3 = [id(0, 1, 9), id(0, 1, 10), id(0, 1, 11)];
  const grup12 = [id(0, 0, 12), id(0, 1, 12), id(0, 2, 12), id(0, 3, 12)];
  const u = id(0, 1, 12);
  e.atik[0] = [u];
  e.eller[1] = [id(0, 3, 13), id(0, 0, 13), id(0, 2, 13), id(0, 1, 13), id(0, 0, 12), id(0, 2, 12), id(0, 3, 12), id(0, 1, 9), id(0, 1, 10), id(0, 1, 11), id(1, 2, 2), id(1, 3, 3)];
  assert.equal(M.atikKullanilabilir(o, 1, u), true);
  assert.equal(botCek(o, 1, 'normal', () => 0.5), 'atik');
  const r = M.cek(o, 'atik'); assert.equal(r.tas, u); assert.equal(e.alinanAtik, u);
  assert.equal(M.at(o, id(1, 2, 2)).hata, 'atikKullan');
  assert.equal(M.ac(o, [dortlu, seri3]).hata, 'atikKullan');          // alınan taş açışta olmalı
  const res = M.ac(o, [dortlu, grup12, seri3]);
  assert.equal(res.hata, undefined); assert.equal(res.puan, 52 + 48 + 30); assert.equal(e.alinanAtik, null);
  assert.equal(M.at(o, id(1, 2, 2)).hata, undefined);
});
test('açılmamışken 5 çift açılabiliyorsa atık alınabilir (ikiz taş dahil)', () => {
  const c = (r, s) => [id(0, r, s), id(1, r, s)];
  const o = M.yeniOyun({}, 2); M.elBaslat(o); const e = o.el;
  e.okey = OKEY; e.sira = 1; e.asama = 'cek';
  const u = id(0, 0, 9);
  e.atik[0] = [u];
  e.eller[1] = [id(1, 0, 9), ...c(1, 1), ...c(2, 2), ...c(3, 3), ...c(0, 4), id(1, 2, 12)];
  assert.equal(M.atikKullanilabilir(o, 1, u), true);
  const r = M.cek(o, 'atik'); assert.equal(r.tas, u);
  const a = botAc(o, 1, 'normal', () => 0.5);
  assert.equal(a && a.tur, 'cift');
  assert.equal(M.ac(o, a.perler, a.tur).hata, undefined);
  assert.equal(e.alinanAtik, null);
});
test('açıldıktan sonra işlenebilen ya da yeni per kurabilen atık alınabilir; kullanılamayan alınamaz', () => {
  const masa = [{ pid: 0, sahip: 0, tur: 'seri', siralama: SERI_M.map((x, i) => ({ id: x, renk: 1, sayi: 9 + i, joker: false })), puan: 30 }];
  const o = kur([id(1, 3, 7), id(1, 2, 2), id(0, 0, 3)], { acilan: [0], masa });
  const e = o.el; e.asama = 'cek'; e.atik[3] = [id(0, 1, 12)];
  const u = id(0, 1, 12);
  assert.equal(M.atikKullanilabilir(o, 0, u), true);
  M.cek(o, 'atik');
  assert.ok(M.isle(o, u, 0).masa); assert.equal(e.masa[0].siralama.length, 4); assert.equal(e.alinanAtik, null);
  const o2 = kur([id(1, 3, 7), id(1, 2, 2), id(0, 0, 3)], { acilan: [0], masa });
  const e2 = o2.el; e2.asama = 'cek'; e2.atik[3] = [id(0, 3, 9)];
  assert.equal(M.atikKullanilabilir(o2, 0, id(0, 3, 9)), false);
  assert.throws(() => M.cek(o2, 'atik'), /kullanamazsın/);
  const o3 = kur([id(0, 0, 3), id(0, 0, 4), id(0, 0, 6), id(1, 2, 2)], { acilan: [0], masa });
  const e3 = o3.el; e3.asama = 'cek'; e3.atik[3] = [id(0, 0, 2)];
  assert.equal(M.atikKullanilabilir(o3, 0, id(0, 0, 2)), true);         // elinde sarı 2-3-4 yeni peri kurulur
  M.cek(o3, 'atik');
  assert.equal(M.perKoy(o3, [[id(0, 0, 2), id(0, 0, 3), id(0, 0, 4)]]).hata, undefined);
  assert.equal(e3.alinanAtik, null);
});
test('ceza: okey atmak 101; açıkken işlenebilir taş atmak 101; bitiş taşı cezasız', () => {
  const o = kur([...ACIS_EL, J1, id(0, 1, 12), id(1, 2, 2)]);
  M.ac(o, [GRUP13, SERI_K, SERI_M]);
  assert.equal(M.atisCezasi(o, 0, J1), 101);
  assert.equal(M.atisCezasi(o, 0, id(0, 1, 12)), 101);                  // mavi 12 işlenebilir
  assert.equal(M.atisCezasi(o, 0, id(1, 2, 2)), 0);
  const olay = M.at(o, J1); assert.equal(olay.ceza, 101); assert.equal(o.el.cezaEl[0], 101);
  const o2 = kur([id(0, 1, 12), id(1, 2, 2)], {}); o2.el.acilan[1] = true;
  o2.el.masa = [{ pid: 0, sahip: 1, tur: 'seri', siralama: SERI_M.map((x, i) => ({ id: x, renk: 1, sayi: 9 + i, joker: false })), puan: 30 }];
  assert.equal(M.atisCezasi(o2, 0, id(0, 1, 12)), 0);                   // açmamış oyuncuya ceza yok
});
test('bitiş: sıradan bitiş -101, açmayan 202, açan elindeki taşlar (okey 101)', () => {
  const masa = [{ pid: 0, sahip: 0, tur: 'seri', siralama: SERI_M.map((x, i) => ({ id: x, renk: 1, sayi: 9 + i, joker: false })), puan: 30 }];
  const o = kur([id(1, 2, 2)], { acilan: [0, 1], masa });
  o.el.eller[1] = [id(0, 0, 3), id(0, 2, 7), J2];                        // 3 + 7 + okey(101)
  o.el.bu = { acti: false, islendi: 0, aksiyon: true };
  const olay = M.at(o, id(1, 2, 2));
  assert.equal(olay.sonuc.tur, 'bitis'); assert.equal(olay.sonuc.carpan, 1);
  assert.deepEqual(o.skor, [-101, 10 + 101, 202, 202]);
});
test('bitiş çarpanları: okey atarak x2, çiftle x2, elden x2 (üçü x8)', () => {
  const kurBitis = ({ okeyAt, cift, direkt }) => {
    const o = kur([okeyAt ? J1 : id(1, 2, 2)], { acilan: [0] });
    o.el.aciciTur[0] = cift ? 'cift' : 'per';
    o.el.bu = { acti: direkt, islendi: 0, aksiyon: true, dahaOnceAcan: false };
    if (!direkt) { o.el.acilan[1] = true; o.el.eller[1] = [id(0, 0, 3)]; }
    return M.at(o, okeyAt ? J1 : id(1, 2, 2)).sonuc;
  };
  assert.equal(kurBitis({ okeyAt: true, cift: false, direkt: false }).carpan, 2);
  assert.equal(kurBitis({ okeyAt: false, cift: true, direkt: false }).carpan, 2);
  assert.equal(kurBitis({ okeyAt: false, cift: false, direkt: true }).carpan, 2);
  const s = kurBitis({ okeyAt: true, cift: true, direkt: true }); assert.equal(s.carpan, 8);
  assert.equal(s.deltalar[0], -101 * 8); assert.equal(s.deltalar[2], 202 * 8);
  assert.equal(kurBitis({ okeyAt: false, cift: false, direkt: true }).deltalar[3], 404);
});
test('deste biterse: biri açtıysa açmayan 202, açan elindeki taşlar; kimse açmadıysa 0', () => {
  const o = kur([id(0, 2, 2), id(0, 2, 9)], { acilan: [0] }); o.el.deste = [];
  o.el.eller[1] = [id(0, 0, 3), J1]; o.el.acilan[1] = true; o.el.aciciTur[1] = 'per';
  const olay = M.at(o, id(0, 2, 9));
  assert.equal(olay.sonuc.tur, 'deste');
  assert.deepEqual(o.skor, [2, 3 + 101, 202, 202]);
  const o2 = kur([id(0, 2, 2), id(0, 2, 9)]); o2.el.deste = [];
  M.at(o2, id(0, 2, 9)); assert.deepEqual(o2.skor, [0, 0, 0, 0]);
});
test('çift açanın elde kalan taşları 2 katı; okey düz 101', () => {
  const o = kur([id(0, 2, 2)], { acilan: [0] }); o.el.bu = { acti: false, islendi: 0, aksiyon: true };
  o.el.acilan[1] = true; o.el.aciciTur[1] = 'cift'; o.el.eller[1] = [id(0, 0, 3), J1];
  M.at(o, id(0, 2, 2)); assert.equal(o.skor[1], 6 + 101);
});
test('oyun el sayısı kadar sürer; sıralama düşük puana göre', () => {
  const o = kur([id(0, 2, 2)], { acilan: [0], elSayisi: 1 }); o.el.bu = { acti: false, islendi: 0, aksiyon: true };
  M.at(o, id(0, 2, 2));
  assert.equal(o.bitti, true); assert.equal(o.siralama[0], 0); assert.equal(M.yer(o, 0), 1);
});

// ---- Botlarla tam oyunlar: taş korunumu, masadaki her per bağımsız denetçiyle geçerli ----
function oyna(seviyeler, tohum, elSayisi = 2) {
  const o = M.yeniOyun({ elSayisi }, tohum); let bitisler = 0, acilanEl = 0;
  while (!o.bitti) {
    const e = M.elBaslat(o); let g = 0;
    while (!e.bitti && g++ < 200) {
      const p = e.sira; botTurunuOyna(o, p, seviyeler[p], o.botRng, M);
      assert.equal(new Set(toplam(o)).size, 106); assert.equal(toplam(o).length, 106);
    }
    assert.ok(e.bitti, 'el sürüp gitti');
    for (const m of e.masa) { if (m.tur === 'cift') continue; assert.ok(bagimsizPerMi(m.siralama.map((x) => x.id), e.okey, SEC_101), 'masada geçersiz per'); }
    if (e.sonuc.tur === 'bitis') { bitisler++; assert.equal(e.eller[e.sonuc.kazanan].length, 0); }
    if (e.acilan.some(Boolean)) acilanEl++;
    assert.ok(e.sonuc.deltalar.every(Number.isFinite));
    o.dagitici = (o.dagitici + 1) % 4;
  }
  return { o, bitisler, acilanEl };
}
test('bot-bot tam oyunlar (3 seviye karışık, 9 oyun): biter, taş korunur, masa geçerli', () => {
  let a = 0;
  for (let s = 1; s <= 9; s++) { const sv = [SEVIYELER[s % 3], SEVIYELER[(s + 1) % 3], SEVIYELER[(s + 2) % 3], SEVIYELER[s % 3]]; a += oyna(sv, s).acilanEl; }
  assert.ok(a >= 5, 'hiç el açılmadı: ' + a);
});
test('bot seviyeleri: usta, kolaya karşı daha az ceza alır (3 el x 20 oyun)', () => {
  let usta = 0, kolay = 0;
  for (let s = 1; s <= 20; s++) { const r = oyna(['usta', 'kolay', 'kolay', 'kolay'], 500 + s, 3); usta += r.o.skor[0]; kolay += (r.o.skor[1] + r.o.skor[2] + r.o.skor[3]) / 3; }
  assert.ok(usta < kolay, 'usta ' + usta + ' kolay ort ' + kolay);
});

/* ---- Revizyon: zar/gösterge, ipucu, öğretici ---- */
import { ipucuHamle } from '../js/bot.js';
import * as EG from '../js/egitim.js';
import { yerlesimHesapla } from '../../okey-motoru/arayuz.js';

test('elBaslat: zarlı gösterge bilgisi, okey = gösterge+1, dağıtıcının sağı 22 taşla başlar', () => {
  for (let s = 1; s <= 12; s++) {
    const o = M.yeniOyun({ elSayisi: 3 }, s); M.elBaslat(o); const e = o.el;
    assert.ok(e.zar && e.zar.denemeler.length >= 1);
    assert.equal(e.dagitici, o.dagitici);
    assert.equal(e.sira, M.sonraki(o.dagitici));
    assert.equal(e.eller[e.sira].length, 22);
    assert.equal(e.eller.flat().length + e.deste.length + 1, 106);
    const son = e.zar.denemeler.at(-1); assert.equal(son.sahte, false);
  }
});

test('ipucu her zaman geçerli: ipucuna uyan insan, taş korunur ve el biter', () => {
  for (let s = 1; s <= 8; s++) {
    const o = M.yeniOyun({ elSayisi: 1 }, 700 + s); M.elBaslat(o); const e = o.el;
    let adim = 0;
    while (!e.bitti && adim++ < 3000) {
      if (e.sira !== 0) { botTurunuOyna(o, e.sira, 'normal', o.botRng, M); continue; }
      for (let g = 0; g < 12 && !e.bitti && e.sira === 0; g++) {
        const h = ipucuHamle(o, 0); assert.ok(h);
        let r;
        if (h.tur === 'cek') r = M.cek(o, h.kaynak);
        else if (h.tur === 'ac') { r = M.ac(o, h.perler, h.aciTur); assert.ok(!r.hata, 'ac ' + r.hata); }
        else if (h.tur === 'koy') { r = M.perKoy(o, h.perler); assert.ok(!r.hata, 'koy ' + r.hata); }
        else if (h.tur === 'isle') { r = M.isle(o, h.id, h.masaIndeks); assert.ok(!r.hata, 'isle ' + r.hata); }
        else { assert.notEqual(h.tur, 'geri'); r = M.at(o, h.id); assert.ok(!r.hata, 'at ' + r.hata); break; }
      }
    }
    assert.ok(e.bitti, 'el bitmeli (tohum ' + (700 + s) + ')');
    assert.equal(toplam(o).length, 106);
  }
});

test('öğretici: sabit el; ilk çekişten sonra 3 per en az 101 puanla açılır', () => {
  const o = EG.egitimOyunu(); const e = o.el;
  for (const s of [1, 2, 3]) { if (s !== 1) M.cek(o, 'deste'); M.at(o, EG.betikAt(o, s)); }
  M.cek(o, 'deste');
  const perler = [[...EG.ADAM.slice(0, 3)], [...EG.ADAM.slice(3, 6)], [...EG.ADAM.slice(6, 9)]];
  const r = M.acisDene(o, 0, perler, 'per');
  assert.ok(r.gecerli, String(r.hata)); assert.ok(r.puan >= 101);
});

test('yerleşim: 28 yuvalık iki satırlı ıstaka 390x844 için taş genişliği >= 22px', () => {
  assert.ok(yerlesimHesapla(390, 844, 28, 0, [2]).tw >= 22);
});

/* ---- 20 Ara 18:57: ortadan çekilen taş tıklanınca en sağdaki boş yuvaya gider, yuva kısa parlar ---- */
import { readFileSync } from 'node:fs';
import { yeniIstaka, ekle, ekleSaga } from '../js/motor/istaka.js';

test('tıklamada çekilen taş ıstakanın en sağdaki boş yuvasına düşer, yuvası kısa parlar', () => {
  const ist = yeniIstaka(12, 2);                    // 101 Okey: 22 taş soldan dolu, boş yuvalar 22 ve 23
  for (let i = 0; i < 22; i++) ekle(ist, i);
  assert.equal(ekleSaga(ist, 500), 23);
  assert.equal(ist.yuva[23], 500); assert.equal(ist.yuva[22], null);
  const dolu = yeniIstaka(2, 1); ekle(dolu, 1); ekle(dolu, 2);
  assert.equal(ekleSaga(dolu, 3), -1);               // yer yoksa -1
  // insan tıklayarak çekince (main.js insanTur) en sağdaki boş yuvaya eklenir ve yuva parlatılır
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const tur = main.slice(main.indexOf('async function insanTur'), main.indexOf('function istakayiEsle'));
  assert.match(tur, /const yuva = ekleSaga\(ist, r\.tas\)/);
  assert.match(tur, /yuvaParla\(yuva\)/);
  assert.doesNotMatch(tur, /ekle\(ist, r\.tas\)/);
  assert.match(main, /function yuvaParla\(i\)[\s\S]{0,500}classList\.remove\('parla'\)/);
  // ilk dağıtım hâlâ soldan doldurulur
  const el = yeniIstaka(12, 2); for (let i = 0; i < 22; i++) ekle(el, i);
  assert.equal(el.yuva[0], 0); assert.equal(el.yuva[22], null);
  // CSS: kısa parlama animasyonu
  const css = readFileSync(new URL('../okey-ortak.css', import.meta.url), 'utf8');
  assert.match(css, /\.yuva\.parla\s*\{[^}]*animation:\s*yuvaParla/);
  assert.match(css, /@keyframes\s+yuvaParla/);
});


test('geri al: hamle öncesi duruma döner (RNG ve Set dahil), bir kez kullanılır', () => {
  const o = M.yeniOyun({}, 5); M.elBaslat(o);
  const { rng, botRng, ...kalan } = o;
  const once = structuredClone(kalan), r0 = o.rng.durum(), b0 = o.botRng.durum();
  assert.equal(M.geriAlKaydet(o), true);
  M.at(o, o.el.eller[o.el.sira][0]);
  o.rng(); o.botRng();
  assert.equal(M.geriAlinabilir(o), true);
  assert.equal(M.geriAl(o, false), false);
  assert.equal(M.geriAl(o, true), true);
  assert.deepEqual((({ rng, botRng, ...k }) => k)(o), once);
  assert.equal(o.rng.durum(), r0); assert.equal(o.botRng.durum(), b0);
  assert.equal(M.geriAlinabilir(o), false); assert.equal(M.geriAl(o, true), false);
});
test('geri al: el bittikten sonra ve temizlenince kullanılamaz', () => {
  const o = M.yeniOyun({}, 7); M.elBaslat(o); M.geriAlKaydet(o); o.el.bitti = true;
  assert.equal(M.geriAl(o, true), false); assert.equal(M.geriAlinabilir(o), false);
  const o2 = M.yeniOyun({}, 7); M.elBaslat(o2); M.geriAlKaydet(o2); M.geriAlTemizle(o2);
  assert.equal(M.geriAl(o2, true), false);
});
