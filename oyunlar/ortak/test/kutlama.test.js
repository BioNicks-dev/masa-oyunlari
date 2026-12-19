// Ortak kutlama modülü birim testi (DOM'suz mantık). Çalıştır: node --test ortak/test/kutlama.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { kutla, kutlamaPlani, gucSinirla, azHareket, KONFETI_SAYISI, YAZI_BOYUTU, GUC_EN_AZ, GUC_EN_COK } from '../kutlama.js';

test('gucSinirla: 1-5 sınırları, ondalık ve geçersiz değerler', () => {
  assert.equal(GUC_EN_AZ, 1); assert.equal(GUC_EN_COK, 5);
  assert.equal(gucSinirla(0), 1); assert.equal(gucSinirla(1), 1);
  assert.equal(gucSinirla(3), 3); assert.equal(gucSinirla(5), 5);
  assert.equal(gucSinirla(6), 5); assert.equal(gucSinirla(99), 5);
  assert.equal(gucSinirla(-4), 1); assert.equal(gucSinirla(2.6), 3);
  assert.equal(gucSinirla('4'), 4); assert.equal(gucSinirla(NaN), 1);
  assert.equal(gucSinirla(undefined), 1); assert.equal(gucSinirla(null), 1);
});
test('kutlamaPlani: güç arttıkça konfeti ve yazı büyür', () => {
  let oncekiKonfeti = 0, oncekiYazi = 0;
  for (let g = 1; g <= 5; g++) {
    const p = kutlamaPlani(g, { azalt: false });
    assert.equal(p.guc, g); assert.equal(p.konfeti, KONFETI_SAYISI[g]); assert.equal(p.yaziPx, YAZI_BOYUTU[g]);
    assert.ok(p.konfeti > oncekiKonfeti, 'konfeti artmalı: ' + g); assert.ok(p.yaziPx > oncekiYazi, 'yazı büyümeli: ' + g);
    assert.equal(p.ses, true);
    oncekiKonfeti = p.konfeti; oncekiYazi = p.yaziPx;
  }
});
test('reduced-motion: yalnız yazı (konfeti ve ses yok, yazı boyutu korunur)', () => {
  const p = kutlamaPlani(5, { azalt: true });
  assert.equal(p.azalt, true); assert.equal(p.konfeti, 0); assert.equal(p.ses, false);
  assert.equal(p.yaziPx, YAZI_BOYUTU[5]);
  assert.equal(kutlamaPlani(3, { azalt: true }).yaziPx, YAZI_BOYUTU[3]);
});
test('azHareket: matchMedia yoksa false döner', () => {
  const eski = globalThis.matchMedia;
  try {
    delete globalThis.matchMedia;
    assert.equal(azHareket(), false);
    globalThis.matchMedia = (s) => ({ matches: s.includes('reduced-motion') });
    assert.equal(azHareket(), true);
  } finally {
    if (eski === undefined) delete globalThis.matchMedia; else globalThis.matchMedia = eski;
  }
});
test('kutla: arayüzsüz ortamda çökmez, planı döndürür, sesi bir kez çağırır', () => {
  let ses = 0;
  const p = kutla(4, { yazi: 'Kazandın!', sesCal: () => { ses++; } });
  assert.equal(p.guc, 4); assert.equal(p.konfeti, KONFETI_SAYISI[4]); assert.equal(ses, 1);
  assert.equal(kutla(9).guc, 5);
  assert.equal(kutla(0, { sesCal: () => { ses++; } }).guc, 1); assert.equal(ses, 2);
});
test('kutla: sesAcik false ise ses çalınmaz; azalt seçeneği konfeti ve sesi kapatır', () => {
  let ses = 0;
  kutla(3, { sesCal: () => { ses++; }, sesAcik: () => false });
  assert.equal(ses, 0);
  const p = kutla(5, { azalt: true, sesCal: () => { ses++; } });
  assert.equal(p.konfeti, 0); assert.equal(p.ses, false); assert.equal(ses, 0);
  kutla(3, { ses: false, sesCal: () => { ses++; } });
  assert.equal(ses, 0);
});
test('oyun kopyaları tek kaynakla aynı (senkron)', () => {
  const kaynak = readFileSync(new URL('../kutlama.js', import.meta.url));
  for (const oyun of ['pisti', 'batak', 'pis-yedili', 'duz-okey', 'okey101']) {
    assert.ok(readFileSync(new URL(`../../${oyun}/js/kutlama.js`, import.meta.url)).equals(kaynak), oyun);
  }
});
test('Playgama kuralları: kutlama modülünde yasak API, dış adres ve ses sentezi yok', () => {
  const s = readFileSync(new URL('../kutlama.js', import.meta.url), 'utf8');
  assert.doesNotMatch(s, /localStorage|sessionStorage|indexedDB|document\.cookie|createOscillator|Escape|keyCode\s*===?\s*27/i);
  assert.deepEqual((s.match(/https?:\/\/[^\s"'`)<>]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org')), []);
});
test('R17 bağlama: senkronla listesinde ve 4 oyunun doğru anında doğru güçle çağrılıyor', () => {
  const senk = readFileSync(new URL('../senkronla.sh', import.meta.url), 'utf8');
  assert.match(senk, /ortak\/kutlama\.js/);                                  // kopyalama listesinde
  const oku = (yol) => readFileSync(new URL(yol, import.meta.url), 'utf8');
  assert.match(oku('../../pisti/js/main.js'), /kutla\(valePisti \? 3 : 2/);  // Pişti 2, Vale piştisi 3
  assert.match(oku('../../batak/js/main.js'), /kutla\(Math\.min\(5, Math\.max\(2, n\)\)/); // 2→2 … 6+→5
  for (const oyun of ['duz-okey', 'okey101']) {
    assert.match(oku(`../../${oyun}/js/main.js`), /kutla\(4, \{ yazi: t\('cifteDondun'\)/); // okey atarak bitiş
  }
  assert.match(oku('../../pis-yedili/js/main.js'), /if \(kazandi\) kutla\(3,/);  // oyun kazanma
});
