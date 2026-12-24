import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniOyun, elBaslat, macKaydi, macGecerli, macSurdur } from '../js/mantik.js';

test('yarım maç: kayıt JSON turundan sonra aynı el, puan ve dağıtıcıyla sürer', () => {
  const o = yeniOyun({ zorluk: 'normal' }, 7);
  assert.equal(macKaydi(o), null);                 // ilk el bitmeden saklanacak bir şey yok
  o.elNo = 2; o.skor = [6, 14, 8, 12]; o.dagitici = 3;
  const m = JSON.parse(JSON.stringify(macKaydi(o)));
  assert.ok(macGecerli(m));
  const y = macSurdur(m, 99);
  assert.deepEqual([y.elNo, y.skor, y.dagitici, y.ayar.zorluk, y.bitti], [2, [6, 14, 8, 12], 3, 'normal', false]);
  assert.equal(elBaslat(y).eller.flat().length, 57);
});
test('yarım maç: biten maç saklanmaz, bozuk kayıt reddedilir', () => {
  const o = yeniOyun({ zorluk: 'normal' }, 7); o.elNo = 5; o.bitti = true;
  assert.equal(macKaydi(o), null);
  const iyi = { elNo: 1, skor: [14, 18, 16, 20], dagitici: 0, ayar: { zorluk: 'normal' } };
  assert.ok(macGecerli(iyi));
  for (const b of [null, {}, { ...iyi, elNo: 0 }, { ...iyi, skor: [1, 2] }, { ...iyi, skor: [1, 2, 3, null] }, { ...iyi, dagitici: 9 }, { ...iyi, ayar: {} }, { ...iyi, ayar: { zorluk: 'bilinmez' } }]) assert.equal(macGecerli(b), false);
});
