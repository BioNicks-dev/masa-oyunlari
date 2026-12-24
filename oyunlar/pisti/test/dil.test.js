import test from 'node:test';
import assert from 'node:assert/strict';
import { SOZLUK, baslangicDili, dilAyarla, aktifDil, t } from '../js/dil.js';
import { platform } from '../js/platform.js';

test('dil seçimi portal dilinden önce gelir; seçim yoksa portal dili kullanılır', () => {
  assert.equal(baslangicDili('en', 'tr'), 'en');   // seçim > portal
  assert.equal(baslangicDili('tr', 'en'), 'tr');
  assert.equal(baslangicDili(undefined, 'tr'), 'tr'); // seçim yoksa portal
  assert.equal(baslangicDili('', 'es'), 'es');
  assert.equal(baslangicDili('gecersiz', 'tr'), 'tr');
  assert.equal(baslangicDili('gecersiz', 'gecersiz'), 'en');
});

test('dil seçimi ayar kaydıyla saklanır, yeniden yüklemede korunur ve anında uygulanır', async () => {
  await platform.init();
  await platform.kaydet('pisti.v1', { ayar: { dil: 'en', zorluk: 'normal' }, istatistik: { oynanan: 0, kazanilan: 0, pisti: 0 } });
  const k = await platform.yukle('pisti.v1');
  assert.equal(k.ayar.dil, 'en');
  dilAyarla(baslangicDili(k.ayar.dil, 'tr'));
  assert.equal(aktifDil(), 'en');
  assert.equal(t('oyna'), 'Play');
  assert.equal(SOZLUK.tr.dilSec, 'Dil');
  assert.equal(SOZLUK.en.dilSec, 'Language');
});
