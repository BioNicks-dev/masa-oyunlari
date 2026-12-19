import test from 'node:test';
import assert from 'node:assert/strict';
import { seedliRng } from '../rng.js';
import { tas, jokerMi } from '../tas.js';
import { yiginKur, gostergeBul, zarliDeste, zarAt, gostergeIkizi, YIGIN_SAYISI } from '../dagit.js';

test('yığınlar: 21 yığın x 5 taş + 1 artan, 106 benzersiz taş', () => {
  for (let s = 1; s <= 30; s++) {
    const { yiginlar, artan } = yiginKur(seedliRng(s));
    assert.equal(yiginlar.length, YIGIN_SAYISI);
    assert.ok(yiginlar.every((y) => y.length === 5));
    assert.equal(new Set([...yiginlar.flat(), artan]).size, 106);
  }
});
test('1. zar yığını, 2. zar o yığında alttan kaçıncı taş olduğunu seçer; artan taş üstte (6. taş)', () => {
  const { yiginlar, artan } = yiginKur(seedliRng(5));
  for (let z1 = 1; z1 <= 6; z1++) for (let z2 = 1; z2 <= 6; z2++) {
    const r = gostergeBul(yiginlar, artan, z1, z2);
    assert.equal(r.yigin, z1 - 1); assert.equal(r.sira, z2 - 1);
    assert.equal(r.gosterge, z2 === 6 ? artan : yiginlar[z1 - 1][z2 - 1]);
  }
});
test('zarlı deste: gösterge sahte okey olamaz, deste 105, hepsi benzersiz, okey göstergeden bir büyük', () => {
  for (let s = 1; s <= 300; s++) {
    const d = zarliDeste(seedliRng(s));
    assert.equal(tas(d.gosterge).sahte, false);
    assert.equal(d.deste.length, 105);
    assert.equal(new Set([...d.deste, d.gosterge]).size, 106);
    const g = tas(d.gosterge); assert.deepEqual(d.okey, { renk: g.renk, sayi: (g.sayi % 13) + 1 });
    const son = d.zar.denemeler.at(-1); assert.equal(son.tas, d.gosterge); assert.equal(son.sahte, false);
    assert.ok(d.zar.denemeler.slice(0, -1).every((x) => x.sahte));      // yalnız sahte çıkınca yeniden atıldı
    assert.ok(d.zar.denemeler.every((x) => x.z1 >= 1 && x.z1 <= 6 && x.z2 >= 1 && x.z2 <= 6));
  }
});
test('sabit zar: öğretici/test için ilk atış belirlenir; sahte çıkarsa yeniden atılır', () => {
  const d = zarliDeste(seedliRng(8), [3, 2]);
  assert.equal(d.zar.denemeler[0].z1, 3); assert.equal(d.zar.denemeler[0].z2, 2);
  assert.equal(d.zar.denemeler[0].yigin, 2);
  // sahte okey çıkan bir atış bulup yeniden atmayı doğrula
  let bulundu = false;
  for (let s = 1; s < 4000 && !bulundu; s++) {
    const { yiginlar, artan } = yiginKur(seedliRng(s));
    for (let z1 = 1; z1 <= 6 && !bulundu; z1++) for (let z2 = 1; z2 <= 6 && !bulundu; z2++) {
      if (gostergeBul(yiginlar, artan, z1, z2).sahte) {
        const r = zarliDeste(seedliRng(s), [z1, z2]);
        assert.ok(r.zar.denemeler.length >= 2); assert.equal(r.zar.denemeler[0].sahte, true); assert.equal(tas(r.gosterge).sahte, false); bulundu = true;
      }
    }
  }
  assert.ok(bulundu);
});
test('zar dağılımı 1..6 ve göstergenin ikizi aynı renk-sayı', () => {
  const r = seedliRng(2), say = new Array(7).fill(0);
  for (let i = 0; i < 6000; i++) say[zarAt(r)]++;
  for (let v = 1; v <= 6; v++) assert.ok(say[v] > 800 && say[v] < 1200);
  for (let id = 0; id < 104; id++) { const a = tas(id), b = tas(gostergeIkizi(id)); assert.equal(a.renk, b.renk); assert.equal(a.sayi, b.sayi); assert.notEqual(id, gostergeIkizi(id)); }
  assert.equal(jokerMi(18, { renk: 1, sayi: 6 }), true);
});
