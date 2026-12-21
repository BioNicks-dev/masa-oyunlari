import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dilSec, dilAyarla, t } from '../js/dil.js';

test('dil seçimi: kayıtlı oyuncu seçimi portal dilinden önce gelir; seçim yoksa portal dili', () => {
  assert.equal(dilSec('en', 'tr'), 'en');
  assert.equal(dilSec('tr', 'en'), 'tr');
  assert.equal(dilSec(null, 'tr'), 'tr');
  assert.equal(dilSec(undefined, 'en'), 'en');
  assert.equal(dilSec('', 'tr'), 'tr');
});

test('dil seçimi: geçersiz seçim portal diline düşer; dilAyarla seçilen dili uygular', () => {
  assert.equal(dilSec('de', 'tr'), 'tr');
  assert.equal(dilSec('ru', 'en'), 'en');
  dilAyarla(dilSec('tr', 'en')); assert.equal(t('oyna'), 'Oyna');
  dilAyarla(dilSec(null, 'en')); assert.equal(t('oyna'), 'Play');
  dilAyarla(dilSec('en', 'tr')); assert.equal(t('oyna'), 'Play');
});

test('ayarlar: dil seçici kayıtlı seçimi saklar, seçince sayfayı ve deste rozetini yeniler', () => {
  const h = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const m = readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
  assert.match(h, /data-ayar="dil"/);
  assert.match(h, /<button data-v="en">English<\/button><button data-v="tr">Türkçe<\/button>/);
  assert.match(m, /dil: null/);
  assert.match(m, /kayit\.ayar\.dil = v/);
  assert.match(m, /dilSec\(kayit\.ayar\.dil, platform\.dil\(\)\)/);
  assert.match(m, /dilAyarla\(v\);[\s\S]{0,120}sayfayiCevir\(\);[\s\S]{0,120}metinleriYenile\(\);/);
  assert.match(m, /desteR\.dilYenile\(\)/);
  assert.match(m, /dil: aktifDil/);
});
