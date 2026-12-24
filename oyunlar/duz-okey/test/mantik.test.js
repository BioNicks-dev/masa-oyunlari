import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, elBaslat, gorunum, cek, at, bitisTuru, bitisTasi, sonrakiEl, yer, geriAlKaydet, geriAlinabilir, geriAl, geriAlTemizle } from '../js/mantik.js';
import { botCek, botAt, SEVIYELER } from '../js/bot.js';
import { bolumle, ciftlerMi, SEC_DUZ } from '../js/motor/per.js';
import { jokerMi, tas } from '../js/motor/tas.js';
import { seedliRng } from '../js/motor/rng.js';
import { id, bagimsizPerMi } from '../../okey-motoru/test/yardimci.js';

const OKEY = { renk: 0, sayi: 5 }, J1 = id(0, 0, 5), J2 = id(1, 0, 5);
function toplamTas(o) { const e = o.el; return [...e.deste, e.gosterge, ...e.eller.flat(), ...e.atik.flat()]; }
function kur(el, okey = OKEY) { // elle durum: oyuncu 0 sırada, 15 taşla 'at' aşamasında; diğerleri 14 sahte dolgu
  const o = yeniOyun({ baslangic: 20 }, 3); elBaslat(o);
  const e = o.el; e.okey = okey; e.sira = 0; e.asama = 'at'; e.eller[0] = el.slice(); e.atik = [[], [], [], []];
  return o;
}
// Kazanan 14 taş: 1'ler (4 renk grup) + sarı 7-8-9 + mavi 10-11-12 + siyah 3-4-5-6
const KAZAN14 = [id(0, 0, 1), id(0, 1, 1), id(0, 2, 1), id(0, 3, 1), id(0, 0, 7), id(0, 0, 8), id(0, 0, 9), id(0, 1, 10), id(0, 1, 11), id(0, 1, 12),
  id(0, 2, 3), id(0, 2, 4), id(0, 2, 5), id(0, 2, 6)];

test('dağıtım: 15/14/14/14, deste 48, toplam 106 benzersiz taş, gösterge sahte değil', () => {
  for (let s = 1; s <= 50; s++) {
    const o = yeniOyun({}, s); elBaslat(o); const e = o.el;
    assert.deepEqual(e.eller.map((x) => x.length).sort(), [14, 14, 14, 15]);
    assert.equal(e.eller[e.sira].length, 15); assert.equal(e.asama, 'at');
    assert.equal(e.deste.length, 48);
    const hepsi = toplamTas(o); assert.equal(hepsi.length, 106); assert.equal(new Set(hepsi).size, 106);
    assert.equal(tas(e.gosterge).sahte, false);
    assert.equal(e.eller[e.sira].length, 15);
    assert.equal(e.sira, (o.dagitici + 1) % 4);
  }
});
test('sıra: ilk oyuncu atar, sonraki çeker; atık yalnız öndekinden alınır; yanlış aşamada hata', () => {
  const o = yeniOyun({}, 5); elBaslat(o); const e = o.el, p0 = e.sira;
  assert.throws(() => cek(o, 'deste'));                       // ilk oyuncu 'at' aşamasında
  const at0 = e.eller[p0][0]; const olay = at(o, at0);
  assert.equal(e.sira, (p0 + 1) % 4); assert.equal(e.asama, 'cek');
  assert.equal(e.atik[p0].at(-1), at0);
  assert.throws(() => at(o, e.eller[e.sira][0]));              // çekmeden atılamaz
  const g = gorunum(o, e.sira); assert.equal(g.atikUst, at0);
  const r = cek(o, 'atik'); assert.equal(r.tas, at0); assert.equal(e.eller[e.sira].length, 15);
  assert.equal(e.atik[p0].length, 0);
  assert.equal(olay.bitti, false);
});
test('bitiş: 14 taş perlerde ise atınca el biter; diğerleri 2 puan kaybeder', () => {
  assert.ok(bitisTuru(KAZAN14, OKEY));
  const o = kur([...KAZAN14, id(1, 1, 7)]);
  const olay = at(o, id(1, 1, 7));
  assert.equal(olay.bitti, true); assert.equal(olay.sonuc.kazanan, 0); assert.equal(olay.sonuc.bitisTuru, 'normal');
  assert.deepEqual(o.skor, [20, 18, 18, 18]);
});
test('okey atarak bitiş 4 puan', () => {
  const o = kur([...KAZAN14, J1]);
  const olay = at(o, J1);
  assert.equal(olay.sonuc.okeyAtti, true); assert.deepEqual(o.skor, [20, 16, 16, 16]);
  const w = bitisTasi([...KAZAN14, J1], OKEY); assert.equal(w.id, J1);
});
test('yedi çift ile bitiş: kayıp x2', () => {
  const cift = [id(0, 0, 1), id(1, 0, 1), id(0, 1, 2), id(1, 1, 2), id(0, 2, 3), id(1, 2, 3), id(0, 3, 4), id(1, 3, 4), id(0, 0, 9), id(1, 0, 9), id(0, 1, 10), id(1, 1, 10), id(0, 2, 11), id(1, 2, 11)];
  const o = kur([...cift, id(0, 3, 13)]);
  const olay = at(o, id(0, 3, 13));
  assert.equal(olay.sonuc.bitisTuru, 'cift'); assert.deepEqual(o.skor, [20, 16, 16, 16]);
});
test('bitmeyen elle atış oyunu sürdürür', () => {
  const o = kur([...KAZAN14.slice(0, 13), id(1, 0, 12), id(1, 3, 9)]);
  const olay = at(o, id(1, 3, 9)); assert.equal(olay.bitti, false); assert.equal(o.el.sira, 1);
});
test('deste bitince el berabere, puan değişmez', () => {
  const o = kur([...KAZAN14.slice(0, 13), id(1, 0, 12), id(1, 3, 9)]);
  o.el.deste = [];
  const olay = at(o, id(1, 3, 9));
  assert.equal(olay.bitti, true); assert.equal(olay.sonuc.tur, 'berabere'); assert.deepEqual(o.skor, [20, 20, 20, 20]);
});
test('0 puana inen olunca oyun biter, sıralama puana göre', () => {
  const o = kur([...KAZAN14, id(1, 1, 7)]); o.skor = [20, 2, 18, 9];
  at(o, id(1, 1, 7));
  assert.equal(o.bitti, true); assert.deepEqual(o.siralama, [0, 2, 3, 1]); assert.equal(yer(o, 0), 1);
});
test('sahte okey joker değil: sahte okeyle çift/per okey taşı gibi sayılır', () => {
  const el = [id(0, 0, 3), id(0, 0, 4), 104, id(0, 0, 6), ...KAZAN14.slice(4)];   // sarı 3,4, sahte(=sarı 5), sarı 6
  assert.ok(bolumle(el, OKEY, SEC_DUZ));
  assert.equal(jokerMi(104, OKEY), false);
});
test('bitisTasi: bitmeyen elde null', () => {
  assert.equal(bitisTasi([...KAZAN14.slice(0, 13), id(1, 0, 12), id(1, 3, 9)], OKEY), null);
});

// ---- Botlarla tam oyunlar: taş korunumu + her bitiş bağımsız denetçiyle doğrulanır ----
function oyna(seviyeler, tohum, baslangic = 8) {
  const o = yeniOyun({ baslangic }, tohum); let eller = 0, bitisler = 0, berabere = 0;
  while (!o.bitti && eller < 80) {
    const e = elBaslat(o); eller++; let guvenlik = 0;
    while (!e.bitti && guvenlik++ < 300) {
      const p = e.sira, g = gorunum(o, p);
      if (e.asama === 'cek') { cek(o, botCek(g, seviyeler[p], o.botRng)); }
      else {
        const secim = botAt(g, seviyeler[p], o.botRng);
        assert.ok(e.eller[p].includes(secim));
        const joker = jokerMi(secim, e.okey);
        const olay = at(o, secim);
        if (olay.bitti && olay.sonuc.tur === 'bitis') {
          bitisler++;
          const el = e.eller[p];
          assert.equal(el.length, 14);
          const bol = bolumle(el, e.okey, SEC_DUZ);
          if (bol) { for (const per of bol) assert.ok(bagimsizPerMi(per.siralama.map((x) => x.id), e.okey, SEC_DUZ), 'sahte kazanç'); assert.equal(bol.flat().length, bol.length ? bol.length : 0) ; }
          else assert.ok(ciftlerMi(el, e.okey));
          assert.equal(olay.sonuc.okeyAtti, joker);
        } else if (olay.bitti) berabere++;
      }
      assert.equal(toplamTas(o).length, 106); assert.equal(new Set(toplamTas(o)).size, 106);
    }
    assert.ok(e.bitti, 'el sonsuza dek sürdü');
  }
  return { o, eller, bitisler, berabere };
}
test('bot-bot tam oyunlar (3 seviye karışık, 36 oyun): biter, taş korunur, kazançlar geçerli', () => {
  let toplamBitis = 0;
  for (let s = 1; s <= 36; s++) {
    const sv = [SEVIYELER[s % 3], SEVIYELER[(s + 1) % 3], SEVIYELER[(s + 2) % 3], SEVIYELER[s % 3]];
    const { o, bitisler } = oyna(sv, s); assert.ok(o.bitti, 'oyun bitmedi'); toplamBitis += bitisler;
  }
  assert.ok(toplamBitis > 40);
});
test('botlar: bitiren çekmeyi alır, okey atmaz (bitiş dışında), her seviye geçerli taş verir', () => {
  const rng = seedliRng(1);
  const o = kur([...KAZAN14.slice(0, 13), id(1, 0, 12), J1]);
  for (const sv of SEVIYELER) { const s = botAt(gorunum(o, 0), sv, rng); assert.notEqual(s, J1); assert.ok(o.el.eller[0].includes(s)); }
  // atıktaki taş bitiriyorsa alınır
  const o2 = yeniOyun({}, 1); elBaslat(o2); const e = o2.el; e.sira = 1; e.asama = 'cek';
  e.eller[1] = KAZAN14.slice(0, 13).concat([id(1, 0, 12)]); e.okey = OKEY;
  e.atik[0] = [KAZAN14[13]];
  assert.equal(botCek(gorunum(o2, 1), 'kolay', () => 0.99), 'atik');
});
test('usta bot kolay botları yener (üstünlük testi)', () => {
  let usta = 0, toplam = 0;
  for (let s = 1; s <= 12; s++) {
    const o = yeniOyun({ baslangic: 30 }, 100 + s);
    for (let k = 0; k < 8; k++) {
      const e = elBaslat(o); let g = 0;
      while (!e.bitti && g++ < 300) { const p = e.sira, gv = gorunum(o, p), sv = p === 0 ? 'usta' : 'kolay'; if (e.asama === 'cek') cek(o, botCek(gv, sv, o.botRng)); else at(o, botAt(gv, sv, o.botRng)); }
      toplam++; if (e.sonuc.kazanan === 0) usta++; o.dagitici = (o.dagitici + 1) % 4;
    }
  }
  assert.ok(usta / toplam > 0.33, 'usta oranı ' + usta + '/' + toplam);   // adil pay %25
});

/* ---------------- Revizyon: puanlama (B3), gösterge gösterme, zar, öğretici, ipucu ---------------- */
import { gostergeGosterebilir, gostergeGoster } from '../js/mantik.js';
import { ipucuHamle } from '../js/bot.js';
import { egitimOyunu, betikAt, izinliAtis, ADIMLAR, SOZLUK, FAZLA } from '../js/egitim.js';
import { gostergeIkizi } from '../js/motor/dagit.js';

test('puanlama: herkes 20 ile başlar; normal 2, okey atarak 4, çiftle 4, ikisi birlikte 8', () => {
  assert.deepEqual(yeniOyun({}, 1).skor, [20, 20, 20, 20]);
  const cift = [id(0, 0, 1), id(1, 0, 1), id(0, 1, 2), id(1, 1, 2), id(0, 2, 3), id(1, 2, 3), id(0, 3, 4), id(1, 3, 4), id(0, 0, 9), id(1, 0, 9), id(0, 1, 10), id(1, 1, 10), id(0, 2, 11), id(1, 2, 11)];
  let o = kur([...KAZAN14, id(1, 1, 7)]); let s = at(o, id(1, 1, 7)).sonuc; assert.equal(s.kayip, 2); assert.deepEqual(s.deltalar, [0, -2, -2, -2]);
  o = kur([...KAZAN14, J1]); s = at(o, J1).sonuc; assert.equal(s.kayip, 4); assert.equal(s.okeyAtti, true); assert.deepEqual(o.skor, [20, 16, 16, 16]);
  o = kur([...cift, id(0, 3, 13)]); s = at(o, id(0, 3, 13)).sonuc; assert.equal(s.kayip, 4); assert.equal(s.bitisTuru, 'cift');
  o = kur([...cift, J1]); s = at(o, J1).sonuc; assert.equal(s.okeyAtti, true); assert.equal(s.bitisTuru, 'cift'); assert.equal(s.kayip, 8); assert.deepEqual(o.skor, [20, 12, 12, 12]);
});
test('puan 0\'a inince oyun biter, en yüksek puanlı kazanır; puan 0\'ın altına inmez', () => {
  const o = kur([...KAZAN14, J1]); o.skor = [20, 3, 9, 5]; o.el.baslangicSkor = o.skor.slice();
  const s = at(o, J1).sonuc;
  assert.deepEqual(o.skor, [20, 0, 5, 1]); assert.equal(o.bitti, true); assert.equal(o.kazanan, 0); assert.deepEqual(s.deltalar, [0, -3, -4, -4]);
  assert.deepEqual(o.siralama, [0, 2, 3, 1]);
});
test('gösterge gösterme: yalnız ilk turunda, ikizi elindeyse, +1 puan; bir kez', () => {
  const o = kur([...KAZAN14, id(1, 1, 7)]);
  const g = o.el.gosterge, ikiz = gostergeIkizi(g);
  o.el.eller[0] = [...KAZAN14.filter((x) => x !== ikiz), ikiz, id(1, 3, 9)].filter((x, i, a) => a.indexOf(x) === i).slice(0, 15);
  if (!o.el.eller[0].includes(ikiz)) o.el.eller[0][14] = ikiz;
  o.el.ilkTur = [true, true, true, true];
  assert.equal(gostergeGosterebilir(o, 0), true);
  assert.equal(gorunum(o, 0).gostergeGoster, true);
  const r = gostergeGoster(o, 0); assert.equal(r.puan, 1); assert.equal(o.skor[0], 21);
  assert.equal(gostergeGosterebilir(o, 0), false); assert.throws(() => gostergeGoster(o, 0));
  // ilk tur bittikten sonra gösterilemez
  const o2 = kur([...KAZAN14, ikiz]); o2.el.ilkTur[0] = false; assert.equal(gostergeGosterebilir(o2, 0), false);
  // sırası olmayan gösteremez; ikizi olmayan gösteremez
  const o3 = kur([...KAZAN14, ikiz]); o3.el.sira = 1; assert.equal(gostergeGosterebilir(o3, 0), false);
  const o4 = kur(KAZAN14.concat([id(1, 0, 13)])); o4.el.eller[0] = o4.el.eller[0].filter((x) => x !== gostergeIkizi(o4.el.gosterge)); assert.equal(gostergeGosterebilir(o4, 0), false);
});
test('gösterge bonusu el sonu deltasına girer', () => {
  const o = kur([...KAZAN14, id(1, 1, 7)]); const ikiz = gostergeIkizi(o.el.gosterge);
  o.el.eller[1] = [ikiz, ...o.el.eller[1].filter((x) => x !== ikiz).slice(0, 13)]; o.el.ilkTur[1] = true; o.el.sira = 1;
  gostergeGoster(o, 1); o.el.sira = 0;
  const s = at(o, id(1, 1, 7)).sonuc;
  assert.deepEqual(s.deltalar, [0, -1, -2, -2]); assert.deepEqual(s.gostergeGosteren, [1]);
});
test('elBaslat: zar bilgisi, ilk tur bayrakları ve göstergeler tutarlı', () => {
  for (let s = 1; s <= 30; s++) {
    const o = yeniOyun({}, s); const e = elBaslat(o);
    assert.equal(e.zar.denemeler.at(-1).tas, e.gosterge); assert.deepEqual(e.ilkTur, [true, true, true, true]); assert.equal(e.zar.yiginlar.length, 21);
  }
});
test('öğretici: sabit dağıtım tek turda kazandırır; betikli botlar bitirmez; iki çekiş yolu da çalışır', () => {
  assert.equal(ADIMLAR.length >= 4 && ADIMLAR.length <= 5, true);
  for (const dl of ['tr', 'en']) for (const a of ADIMLAR) assert.ok(Array.isArray(SOZLUK[dl][a.metin]) && SOZLUK[dl][a.metin].length > 0);
  for (const yol of ['deste', 'atik']) {
    const o = egitimOyunu(), e = o.el;
    assert.equal(e.eller[0].length, 14); assert.equal(e.deste.length, 48); assert.equal(tas(e.gosterge).sahte, false);
    assert.equal(new Set([...e.deste, e.gosterge, ...e.eller.flat()]).size, 106);
    for (const s of [1, 2, 3]) { assert.equal(e.sira, s); if (e.asama === 'cek') cek(o, 'deste'); const r = at(o, betikAt(o, s)); assert.equal(r.bitti, false, 'bot bitirmemeli'); }
    assert.equal(e.sira, 0); assert.equal(e.asama, 'cek');
    cek(o, yol); assert.equal(e.eller[0].length, 15);
    assert.deepEqual(izinliAtis(e), FAZLA);
    const r = at(o, FAZLA[0]);
    assert.equal(r.bitti, true); assert.equal(r.sonuc.kazanan, 0); assert.equal(r.sonuc.bitisTuru, 'normal'); assert.equal(r.sonuc.okeyAtti, false);
  }
});
test('ipucu her zaman geçerli ve bitiş varsa bitiren hamle (3000 rastgele durum)', () => {
  let say = { gosterge: 0, cek: 0, at: 0, bitis: 0 };
  for (let s = 1; s <= 60; s++) {
    const o = yeniOyun({}, s); elBaslat(o); const e = o.el;
    for (let adim = 0; adim < 70 && !e.bitti; adim++) {
      const p = e.sira, h = ipucuHamle(o, p);
      assert.ok(h, 'ipucu var');
      if (h.tur === 'gosterge') { say.gosterge++; assert.equal(gostergeGosterebilir(o, p), true); gostergeGoster(o, p); continue; }
      if (h.tur === 'cek') {
        say.cek++; assert.equal(e.asama, 'cek');
        if (h.kaynak === 'atik') assert.ok(e.atik[(p + 3) % 4].length > 0); else assert.ok(e.deste.length > 0);
        // atık önerildiyse: bitiriyor ya da el değeri belirgin artıyor (bot ile aynı ölçüt); en azından geçerli bir çekiş
        const g = gorunum(o, p); if (g.atikUst !== null && bitisTasi([...g.el, g.atikUst], g.okey)) assert.equal(h.kaynak, 'atik');
        cek(o, h.kaynak); continue;
      }
      say.at++; assert.equal(e.asama, 'at'); assert.ok(e.eller[p].includes(h.id));
      const w = bitisTasi(e.eller[p], e.okey);
      assert.equal(h.bitis, !!w); if (w) { say.bitis++; assert.equal(h.id, w.id); }
      else assert.equal(jokerMi(h.id, e.okey), false, 'okey asla atılması önerilmez');
      at(o, h.id);
    }
  }
  assert.ok(say.cek > 500 && say.at > 500);
});

/* ---- 20 Ara 18:57: ortadan çekilen taş tıklanınca en sağdaki boş yuvaya gider, yuva kısa parlar ---- */
import { readFileSync } from 'node:fs';
import { yeniIstaka, ekle, ekleSaga } from '../js/motor/istaka.js';

test('tıklamada çekilen taş ıstakanın en sağdaki boş yuvasına düşer, yuvası kısa parlar', () => {
  const ist = yeniIstaka(11, 2);                    // Okey: 15 taş soldan dolu, boş yuvalar 15..21
  for (let i = 0; i < 15; i++) ekle(ist, i);
  assert.equal(ekleSaga(ist, 500), 21);
  assert.equal(ist.yuva[21], 500); assert.equal(ist.yuva[15], null);
  const dolu = yeniIstaka(2, 1); ekle(dolu, 1); ekle(dolu, 2);
  assert.equal(ekleSaga(dolu, 3), -1);               // yer yoksa -1
  // insan tıklayarak çekince (main.js insanTur) en sağdaki boş yuvaya eklenir ve yuva parlatılır
  const main = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  const tur = main.slice(main.indexOf('async function insanTur'), main.indexOf('async function botTur'));
  assert.match(tur, /const yuva = ekleSaga\(ist, r\.tas\)/);
  assert.match(tur, /yuvaParla\(yuva\)/);
  assert.doesNotMatch(tur, /ekle\(ist, r\.tas\)/);
  assert.match(main, /function yuvaParla\(i\)[\s\S]{0,500}classList\.remove\('parla'\)/);
  // ilk dağıtım hâlâ soldan doldurulur
  const el = yeniIstaka(11, 2); for (let i = 0; i < 15; i++) ekle(el, i);
  assert.equal(el.yuva[0], 0); assert.equal(el.yuva[15], null);
  // CSS: kısa parlama animasyonu
  const css = readFileSync(new URL('../okey-ortak.css', import.meta.url), 'utf8');
  assert.match(css, /\.yuva\.parla\s*\{[^}]*animation:\s*yuvaParla/);
  assert.match(css, /@keyframes\s+yuvaParla/);
});


test('geri al: hamle öncesi duruma döner (RNG dahil), bir kez kullanılır', () => {
  const o = yeniOyun({}, 5); elBaslat(o);
  const { rng, botRng, ...kalan } = o;
  const once = structuredClone(kalan), r0 = o.rng.durum(), b0 = o.botRng.durum();
  assert.equal(geriAlKaydet(o), true);
  at(o, o.el.eller[o.el.sira][0]);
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
