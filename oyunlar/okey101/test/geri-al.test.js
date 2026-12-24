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

test('geri al: düğme oyuncunun çekim öncesi sırasında, el bitmemişken ve pencere kapalıyken görünür', () => {
  assert.match(main, /!HIZLI && !!platform\.odulluDestek && !egitimde && !dagitiliyor && !oyun\?\.bitti && !!e && !e\.bitti/);
  assert.match(main, /e\.sira === 0 && e\.asama === 'cek' && geriAlHazir && geriAlinabilir\(oyun\) && \$\('#modal'\)\.hidden/);
});

test('geri al: oyuncu hamlesi öncesi durum kaydedilir, hamle bitince bir kez geri alınabilir olur', () => {
  assert.match(main, /geriAlKaydet\(oyun\); geriAlKaydedildi = true; geriAlHazir = false/);
  assert.match(main, /if \(geriAlKaydedildi && !oyun\.bitti && !e\.bitti\) geriAlHazir = true/);
  assert.match(main, /geriAlTemizle\(oyun\)/);
  assert.match(main, /platform\.oyuncuSirasi\(false\)/);
});
