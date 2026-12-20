import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dil, SOZLUK } from '../js/dil.js';

const oku = (yol) => readFileSync(new URL(yol, import.meta.url), 'utf8');

test('Okey logosu: dört okey taşı, krem zemin, renkli harf ve gölge', () => {
  const logo = oku('../logo.svg');
  assert.match(logo, /<svg\b/);
  assert.match(logo, /viewBox="0 0 256 112"/);
  assert.match(logo, /data-cap="/);
  assert.match(logo, /data-padtop="/);
  assert.match(logo, /<title>Okey<\/title>/);
  assert.match(logo, /aria-label="Okey"/);
  assert.ok((logo.match(/<path\b/g) || []).length >= 4);
  assert.doesNotMatch(logo, /<text\b/);
  assert.match(logo, /id="okeyTasZemin"/);
  assert.match(logo, /<stop\b[^>]*#fffdf3/);
  assert.match(logo, /id="okeyTasGolge"/);
  assert.match(logo, /feDropShadow/);
  for (const renk of ['#d4231f', '#1456c9', '#17171c', '#f2b300']) {
    assert.ok(logo.includes(`fill="${renk}"`), renk);
  }
  assert.match(oku('../font/LilitaOne-OFL.txt'), /SIL Open Font License/i);
  assert.match(oku('../font/LilitaOne-Regular.woff2').slice(0, 4), /wOF2/);
});

test('Okey menüsü: başlık logo.svg, eski rozet yok, sayfa başlığı Okey', () => {
  const h = oku('../index.html');
  assert.match(h, /<title>Okey<\/title>/);
  assert.match(h, /<img[^>]+class="baslik-logo"[^>]+src="logo\.svg"/);
  assert.doesNotMatch(h, /<h1[^>]*data-i="baslik"/);
  assert.doesNotMatch(h, /data-i="rozet"/);
  assert.equal(h.includes('oyun-rozet'), false);
  assert.match(oku('../style.css'), /\.baslik-logo\s*\{/);
  for (const d of ['en', 'tr', 'ru', 'es', 'pt']) {
    dil.ayarla(d);
    assert.equal(dil.t('baslik'), 'Okey', d);
  }
  for (const d of ['en', 'tr']) assert.equal('rozet' in SOZLUK[d], false, d);
  const kaynak = oku('../js/dil.js');
  assert.doesNotMatch(kaynak, /baslik: '(?!Okey')/);
  assert.doesNotMatch(kaynak, /rozet:/);
});

test('Kapak üretici Okey başlığında logo.svg kullanır', () => {
  const py = oku('../../kapak/uret.py');
  assert.match(py, /OKEY_LOGO_PATH/);
  assert.match(py, /duz-okey', 'logo\.svg'/);
  assert.match(py, /okey_logo_svg\(tsz, W\/2, base\)/);
});
