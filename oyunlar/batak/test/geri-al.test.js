import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const KOK = new URL('..', import.meta.url).pathname;
const main = readFileSync(KOK + 'js/main.js', 'utf8');
const html = readFileSync(KOK + 'index.html', 'utf8');

test('geri al: düğme index.html ve main.js\'e bağlı, ödüllü reklam yalnız destek varsa ve başarılıysa geri alır', () => {
  assert.match(html, /id="bGeriAl"/);
  assert.match(main, /\$\('#bGeriAl'\)\.onclick = geriAlTikla/);
  assert.match(main, /!!platform\.odulluDestek/);
  assert.match(main, /ok = await platform\.odulluReklam\(\)/);
  assert.match(main, /if \(ok && id === oyunId && geriAl\(oyun, true\)\)/);
});

test('geri al: düğme oyuncunun oyun sırasında, el bitmemişken, öğretici yokken ve pencere kapalıyken görünür', () => {
  assert.match(main, /!!platform\.odulluDestek && !ogrDeal && !oyun\?\.bitti && !!el && !el\.bitti && el\.evre === 'oyun' && el\.sira === 0/);
  assert.match(main, /geriAlHazir && geriAlinabilir\(oyun\) && \$\('#modal'\)\.hidden/);
});

test('geri al: oyuncu hamlesi öncesi durum kaydedilir, hamle bitince bir kez geri alınabilir olur', () => {
  assert.match(main, /geriAlKaydet\(oyun\); geriAlKaydedildi = true; geriAlHazir = false/);
  assert.match(main, /if \(geriAlKaydedildi && oyun\.el && oyun\.el\.evre === 'oyun' && !oyun\.bitti\) geriAlHazir = true/);
  assert.match(main, /geriAlTemizle\(oyun\)/);
});

test('geri al: reklam sıra korumasını aşar, sonra oyuncunun sırası geri açılır', () => {
  assert.match(main, /platform\.oyuncuSirasi\(false\);.*ödüllü reklam/);
  assert.match(main, /if \(id === oyunId\) platform\.oyuncuSirasi\(true\)/);
});
