import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const oku = (yol) => readFileSync(new URL(yol, import.meta.url), 'utf8');

test('R19: tek SVG logo — path tabanlı, teknik ad "Pisti", okunuş "Pişti"', () => {
  const logo = oku('../logo.svg');
  assert.match(logo, /<svg\b/);
  assert.match(logo, /viewBox="0 0 256 114"/);
  assert.match(logo, /data-cap="70"/);
  assert.match(logo, /<title>Pisti<\/title>/);        // teknik/mağaza adı Latin
  assert.match(logo, /aria-label="Pişti"/);           // Türk göz "Pişti" okur
  assert.ok((logo.match(/<path\b/g) || []).length >= 3);
  assert.doesNotMatch(logo, /<text\b/);               // gömülü yazı tipi yok
});

test('R19: ana menü başlığı metin yerine logo.svg kullanır', () => {
  const h = oku('../index.html');
  assert.match(h, /<img[^>]+class="baslik-logo"[^>]+src="logo\.svg"/);
  assert.doesNotMatch(h, /<h1[^>]*data-t="baslik"/);
  assert.match(oku('../style.css'), /\.baslik-logo\s*\{/);
});

test('R19: kapak üretici Pişti başlığında logo.svg kullanır', () => {
  const py = oku('../../kapak/uret.py');
  assert.match(py, /PISTI_LOGO_PATH/);
  assert.match(py, /logo\.svg/);
  assert.match(py, /pisti_logo_svg\(tsz, W\/2, base\)/);
});
