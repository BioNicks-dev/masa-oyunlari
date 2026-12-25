import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const KOK = new URL('..', import.meta.url).pathname;
const oku = (yol) => readFileSync(KOK + yol, 'utf8');

test('Okey 2,5D: #uygulama.gorunum-25d ve ahşap masa değişkenleri', () => {
  const h = oku('/index.html');
  assert.match(h, /<div id="uygulama"[^>]*class="[^"]*\bgorunum-25d\b/);
  const css = oku('/style.css');
  assert.match(css, /#uygulama\.gorunum-25d\s*\{[\s\S]*?--masa-zemin:[^;]*#b88958/);
  assert.match(css, /--istaka-zemin:/);
  assert.match(css, /--istaka-kenar:/);
  assert.match(css, /#uygulama\.gorunum-25d \.orta\b/);
  assert.doesNotMatch(css, /--masa-zemin:[^;]*(06210f|0d3a1f)/);
});

test('Okey 2,5D: taş kalınlığı ve gölgesi, kaldırılan simgeler, seçili/per/okey korunur', () => {
  const css = oku('/style.css');
  assert.match(css, /--tas-zemin:\s*linear-gradient\(#fffef8,\s*#f5ead0\)/);
  assert.match(css, /--tas-kalinlik:/);
  assert.match(css, /--g25d-tas-kalinlik:\s*max\(2px,\s*min\(4px,/);
  assert.match(css, /\.yuva \.tas\.secili\s*\{[^}]*box-shadow:/);
  assert.match(css, /\.yuva \.tas\.per-ok\s*\{[^}]*box-shadow:/);
  assert.match(css, /\.yuva \.tas\.vurgu\s*\{[^}]*box-shadow:/);
  assert.doesNotMatch(css, /--cay|var\(--cay\)/);
});

test('Okey 2,5D: plaka yolu avatar üretmez; ad/puan/taş sayısı/D korunur', () => {
  const main = oku('/js/main.js');
  assert.match(main, /plaka:\s*true/);
  const motor = oku('/js/motor/masa.js');
  const plakaBolumu = motor.slice(motor.indexOf('if (o.plaka)'), motor.indexOf('} else {', motor.indexOf('if (o.plaka)')));
  assert.match(plakaBolumu, /plaka-kap/);
  assert.match(plakaBolumu, /plaka-ad/);
  assert.match(plakaBolumu, /plaka-ayrac/);
  assert.match(plakaBolumu, /class="say-tas"/);
  assert.match(plakaBolumu, /dRozet/);
  assert.doesNotMatch(plakaBolumu, /avatarSvg|class="av|av-kap/);
  const css = oku('/style.css');
  assert.match(css, /#uygulama\.gorunum-25d \.plaka \.plaka-ad\s*\{[^}]*overflow:\s*visible/);
  assert.match(css, /@media \(max-width: 460px\) and \(max-aspect-ratio: 6\/5\)[\s\S]*?\.plaka\s*\{[\s\S]*?flex-direction:\s*column/);
});

test('Okey 2,5D: atılan taş -4..+4 derece ve yaylı easing; 101 da plaka ve açı seçeneği kullanır', () => {
  const main = oku('/js/main.js');
  const motor = oku('/js/motor/masa.js');
  const motor101 = oku('../okey101/js/motor/masa.js');
  assert.equal(motor, motor101, '101 motor kopyası aynı olmalı');
  assert.match(main, /Math\.random\(\) \* 8\)\s*-\s*4\)\.toFixed\(2\)\s*\+\s*'deg'/);
  assert.match(motor, /export async function ucur\(id, kaynak, hedef, ms, okey, ctw, secenek = null\)/);
  assert.match(motor, /const yumusama = aci \? 'cubic-bezier\(0\.34, 1\.56, 0\.64, 1\)' : 'cubic-bezier\(\.2,\.8,\.3,1\)'/);
  assert.match(motor, /const kareler = aci \? \[[^\]]*rotate\(0deg\)[^\]]*\]\s*:\s*\[\{ transform: 'translate\(0,0\)' \}, \{ transform: `translate\(\$\{dx\}px,\$\{dy\}px\)` \}\]/);
  assert.match(oku('/style.css'), /--drop-rot/);
  const main101 = oku('../okey101/js/main.js');
  assert.match(main101, /plaka:\s*true/, '101 plaka kullanmalı');
  assert.match(main101, /Math\.random\(\) \* 8\)\s*-\s*4\)\.toFixed\(2\)\s*\+\s*'deg'/, '101 da -4..+4 derece açı üretmeli');
  assert.match(main101, /MS\.ucur\([^)]*\{ aci:/, '101 açı seçeneği göndermeli');
  assert.match(motor, /export function kutuYaz\(kap, o\) \{\s*const dRozet = o\.dagitici \? `<span class="dagitici" title="\$\{o\.daEtiket \|\| ''\}">D<\/span>` : '';/);
  assert.match(motor, /class="av-kap"><div class="av">\$\{avatarSvg\(o\.avatar\)\}<\/div>\$\{o\.rozet \|\| ''\}<\/div>/);
  assert.match(motor, /<div class="metin"><div class="ad"><span class="ad-metin">\$\{o\.ad\}<\/span>\$\{dRozet\}<\/div>/);
});

test('Okey 2,5D: gösterge yazısı için dikey atık taş boyu (h - 122) / 5.52', () => {
  const main = oku('/js/main.js');
  assert.match(main, /\(h - 122\) \/ 5\.52/);
});

test('Okey 2,5D alçak masa: tek-sıra sınıfı ve dikey atık sayacı kuralları', () => {
  const main = oku('/js/main.js');
  assert.match(main, /const tekSira = yanlama && h < 150 && w > 420;/);
  assert.match(main, /orta\.classList\.toggle\('tek-sira', tekSira\);/);
  const css = oku('/style.css');
  assert.match(css, /#uygulama\.gorunum-25d \.orta\.tek-sira\s*\{/);
  assert.match(css, /#uygulama\.gorunum-25d \.orta:not\(\.yanlama\) \.atik-yer\.a0 \.atik-say,[\s\S]*?\.atik-yer\.a3 \.atik-say\s*\{[^}]*bottom:\s*-6px/);
});
