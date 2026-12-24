import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, turBaslat, macKaydi, macGecerli, macSurdur } from '../js/mantik.js';

test('yarım maç: kayıt JSON turundan sonra aynı puan, hedef ve dağıtıcıyla sürer', () => {
  const o = yeniOyun({ hedef: 151 }, 7);
  assert.equal(macKaydi(o), null);                 // ilk el bitmeden saklanacak bir şey yok
  o.turNo = 3; o.toplam = [44, 31]; o.dagitici = 0;
  const m = JSON.parse(JSON.stringify(macKaydi(o)));
  assert.ok(macGecerli(m));
  const y = macSurdur(m, 99);
  assert.deepEqual([y.turNo, y.toplam, y.dagitici, y.ayar.hedef, y.bitti], [3, [44, 31], 0, 151, false]);
  assert.equal(turBaslat(y).eller.flat().length, 8);
});
test('yarım maç: biten maç saklanmaz, bozuk kayıt reddedilir', () => {
  const o = yeniOyun({}, 7); o.turNo = 5; o.bitti = true;
  assert.equal(macKaydi(o), null);
  const iyi = { turNo: 1, toplam: [0, 0], dagitici: 0, hedef: 101 };
  assert.ok(macGecerli(iyi));
  for (const b of [null, {}, { ...iyi, hedef: 7 }, { ...iyi, toplam: [1] }, { ...iyi, toplam: [1, null] }, { ...iyi, dagitici: 9 }]) assert.equal(macGecerli(b), false);
});
