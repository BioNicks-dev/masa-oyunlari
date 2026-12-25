import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, elBaslat, macKaydi, macGecerli, macSurdur } from '../js/mantik.js';

test('yarım maç: kayıt JSON turundan sonra aynı el, puan, hedef ve dağıtıcıyla sürer', () => {
  const o = yeniOyun({ hedef: 150 }, 7);
  assert.equal(macKaydi(o), null);                 // ilk el bitmeden saklanacak bir şey yok
  o.elNo = 2; o.toplam = [6, 25, 3, 11]; o.dagitici = 3;
  const m = JSON.parse(JSON.stringify(macKaydi(o)));
  assert.ok(macGecerli(m));
  const y = macSurdur(m, 99);
  assert.deepEqual([y.elNo, y.toplam, y.dagitici, y.ayar.hedef, y.bitti], [2, [6, 25, 3, 11], 3, 150, false]);
  const el = elBaslat(y);
  assert.equal(el.eller.flat().length, 28);
  assert.equal(el.eller.flat().length + el.cekme.length + el.atilan.length, 52);
});
test('yarım maç: biten maç saklanmaz, bozuk kayıt reddedilir', () => {
  const o = yeniOyun({}, 7); o.elNo = 5; o.bitti = true;
  assert.equal(macKaydi(o), null);
  const iyi = { elNo: 1, toplam: [0, 0, 0, 0], dagitici: 0, ayar: { hedef: 100 } };
  assert.ok(macGecerli(iyi));
  for (const b of [null, {}, { ...iyi, ayar: {} }, { ...iyi, elNo: 0 }, { ...iyi, toplam: [1, 2] }, { ...iyi, toplam: [1, 2, 3, null] }, { ...iyi, dagitici: 9 }, { ...iyi, ayar: { hedef: 0 } }]) assert.equal(macGecerli(b), false);
});
