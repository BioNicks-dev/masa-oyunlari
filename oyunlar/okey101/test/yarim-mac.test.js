import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, elBaslat, macKaydi, macGecerli, macSurdur } from '../js/mantik.js';

test('yarım maç: kayıt JSON turundan sonra aynı el, puan ve dağıtıcıyla sürer', () => {
  const o = yeniOyun({ elSayisi: 5, zorluk: 'normal' }, 7);
  assert.equal(macKaydi(o), null);                 // ilk el bitmeden saklanacak bir şey yok
  o.elNo = 2; o.skor = [-10, 30, 20, 40]; o.dagitici = 3;
  const m = JSON.parse(JSON.stringify(macKaydi(o)));
  assert.ok(macGecerli(m));
  const y = macSurdur(m, 99);
  assert.deepEqual([y.elNo, y.skor, y.dagitici, y.ayar.elSayisi, y.ayar.zorluk, y.bitti], [2, [-10, 30, 20, 40], 3, 5, 'normal', false]);
  assert.equal(elBaslat(y).eller.flat().length, 85);
});
test('yarım maç: biten maç saklanmaz, bozuk kayıt reddedilir', () => {
  const o = yeniOyun({ elSayisi: 5, zorluk: 'normal' }, 7); o.elNo = 5; o.bitti = true;
  assert.equal(macKaydi(o), null);
  const iyi = { elNo: 1, skor: [0, 0, 0, 0], dagitici: 0, ayar: { elSayisi: 5, zorluk: 'normal' } };
  assert.ok(macGecerli(iyi));
  for (const b of [null, {}, { ...iyi, elNo: 5 }, { ...iyi, elNo: 0 }, { ...iyi, skor: [1, 2] }, { ...iyi, skor: [1, 2, 3, null] }, { ...iyi, dagitici: 9 }, { ...iyi, ayar: {} }, { ...iyi, ayar: { elSayisi: 5 } }, { ...iyi, ayar: { ...iyi.ayar, zorluk: 'bilinmez' } }]) assert.equal(macGecerli(b), false);
});
