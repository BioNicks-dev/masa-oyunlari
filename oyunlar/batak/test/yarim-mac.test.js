import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, elBaslat, macKaydi, macGecerli, macSurdur } from '../js/mantik.js';

test('yarım maç: kayıt JSON turundan sonra aynı tur, puan ve dağıtıcıyla sürer', () => {
  const o = yeniOyun({ elSayisi: 5 }, 7);
  assert.equal(macKaydi(o), null);                 // ilk tur bitmeden saklanacak bir şey yok
  o.elNo = 2; o.toplam = [6, -5, 3, 1]; o.dagitici = 3;
  const m = JSON.parse(JSON.stringify(macKaydi(o)));
  assert.ok(macGecerli(m));
  const y = macSurdur(m, 99);
  assert.deepEqual([y.elNo, y.toplam, y.dagitici, y.ayar.elSayisi, y.bitti], [2, [6, -5, 3, 1], 3, 5, false]);
  assert.equal(elBaslat(y).eller.flat().length, 52);
});
test('yarım maç: biten maç saklanmaz, bozuk kayıt reddedilir', () => {
  const o = yeniOyun({}, 7); o.elNo = 5; o.bitti = true;
  assert.equal(macKaydi(o), null);
  const iyi = { elNo: 1, toplam: [0, 0, 0, 0], dagitici: 0, ayar: { elSayisi: 5 } };
  assert.ok(macGecerli(iyi));
  for (const b of [null, {}, { ...iyi, elNo: 5 }, { ...iyi, toplam: [1, 2] }, { ...iyi, toplam: [1, 2, 3, null] }, { ...iyi, dagitici: 9 }]) assert.equal(macGecerli(b), false);
});
