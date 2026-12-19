import test from 'node:test';
import assert from 'node:assert/strict';
import { yeniDeste, karistir, seedliRng, dagit, kartBilgi } from '../kart.js';

test('deste 52 benzersiz kart', () => {
  const d = yeniDeste();
  assert.equal(d.length, 52);
  assert.equal(new Set(d.map((k) => k.id)).size, 52);
});

test('aynı seed aynı sırayı verir, farklı seed farklı', () => {
  const a = karistir(yeniDeste(), seedliRng(42)).map((k) => k.id).join();
  const b = karistir(yeniDeste(), seedliRng(42)).map((k) => k.id).join();
  const c = karistir(yeniDeste(), seedliRng(43)).map((k) => k.id).join();
  assert.equal(a, b);
  assert.notEqual(a, c);
});

test('karıştırma kart kaybetmez ve girdiyi bozmaz', () => {
  const d = yeniDeste();
  const k = karistir(d, seedliRng(1));
  assert.equal(new Set(k.map((x) => x.id)).size, 52);
  assert.equal(d[0].id, 'sn1');
});

test('dağıtma', () => {
  const { kartlar, kalan } = dagit(yeniDeste(), 4);
  assert.equal(kartlar.length, 4);
  assert.equal(kalan.length, 48);
  assert.equal(dagit(kalan.slice(0, 2), 4).kartlar.length, 2);
});

test('kart bilgisi', () => {
  const b = kartBilgi({ id: 'ku11', renk: 'kupa', deger: 11 });
  assert.equal(b.etiket, 'J');
  assert.equal(b.kirmizi, true);
  assert.equal(b.ad, 'Kupa Vale');
  assert.equal(kartBilgi({ id: 'ma10', renk: 'maca', deger: 10 }).etiket, '10');
});
