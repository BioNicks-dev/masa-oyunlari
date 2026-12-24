import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const KOK = new URL('..', import.meta.url).pathname;
const oku = (yol) => readFileSync(KOK + yol, 'utf8');

test('101 Okey 2,5D: #uygulama.gorunum-25d ve petrol masa değişkenleri', () => {
  const h = oku('/index.html');
  assert.match(h, /<div id="uygulama"[^>]*class="[^"]*\bgorunum-25d\b/);
  const css = oku('/style.css');
  assert.match(css, /#uygulama\.gorunum-25d\s*\{[\s\S]*?--masa-zemin:[^;]*#1f506b/);
  assert.match(css, /#uygulama\.gorunum-25d\s*\{[\s\S]*?--masa-zemin:[^;]*#143347/);
  assert.match(css, /--istaka-zemin:/);
  assert.match(css, /--istaka-kenar:/);
  assert.match(css, /#uygulama\.gorunum-25d \.orta\b/);
  assert.doesNotMatch(css, /--masa-zemin:[^;]*(06210f|0d3a1f)/);
});

test('101 Okey 2,5D: taş kalınlığı, gölge, seçili/per/okey/ipucu ve mini taşlar', () => {
  const css = oku('/style.css');
  assert.match(css, /--tas-zemin:\s*linear-gradient\(#fffef8,\s*#f5ead0\)/);
  assert.match(css, /--tas-kalinlik:\s*#9b8354/);
  assert.match(css, /--tas-sari:\s*#e0a000/);
  assert.match(css, /--g25d-tas-kalinlik:\s*max\(2px,\s*min\(4px,\s*calc\(var\(--tw\) \* \.11\)\)\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.tas\s*\{[^}]*box-shadow:/);
  assert.match(css, /#uygulama\.gorunum-25d \.tas\.arka\s*\{[^}]*box-shadow:/);
  assert.match(css, /\.yuva \.tas\.secili\s*\{[^}]*box-shadow:/);
  assert.match(css, /\.yuva \.tas\.per-ok\s*\{[^}]*box-shadow:/);
  assert.match(css, /\.yuva \.tas\.vurgu\s*\{[^}]*box-shadow:/);
  assert.match(css, /#uygulama\.gorunum-25d \.tas\.okey\s*\{[^}]*border-color:/);
  assert.match(css, /#uygulama\.gorunum-25d \.ipucu\s*\{[^}]*outline:/);
  assert.match(css, /#uygulama\.gorunum-25d \.per-grup \.tas\.joker-ph\s*\{[^}]*outline:/);
  assert.match(css, /#uygulama\.gorunum-25d \.gdz-yigin \.tas\.gdz-ac/);
  const ortak = oku('/okey-ortak.css');
  assert.match(ortak, /--mw/);
  assert.doesNotMatch(css, /--cay|var\(--cay\)/);
});

test('101 Okey 2,5D: koyu ceviz ıstaka iki raf, üst ışık, alt kalınlık; ölçü değişmez', () => {
  const css = oku('/style.css');
  const bas = css.indexOf('#uygulama.gorunum-25d .istaka {');
  assert.ok(bas >= 0, 'ıstaka 2,5D kuralı olmalı');
  const kural = css.slice(bas, css.indexOf('}', bas));
  assert.match(kural, /border-top-color:/);
  assert.match(kural, /inset 0 3px 0 rgba\(255, 205, 160, \.32\)/);
  assert.match(kural, /inset 0 -4px 0 #28140a/);
  assert.match(kural, /var\(--istaka-zemin\)/);
  assert.doesNotMatch(kural, /\b(padding|width|height|grid-template|gap|border-width)\s*:/);
  assert.match(css, /#uygulama\.gorunum-25d \.istaka\.sirada\s*\{[^}]*box-shadow:[^}]*255, 213, 79/);
  assert.match(css, /#uygulama\.gorunum-25d \.yuva::after\s*\{[^}]*linear-gradient\(var\(--istaka-raf-ust\), var\(--istaka-raf\)\)/);
  const motor = oku('/js/motor/istaka.js');
  assert.match(motor, /satir/);
});

test('101 Okey 2,5D: düğmeler alt kalınlıklı, 2 px iner; kapalı At/Discard okunur', () => {
  const css = oku('/style.css');
  assert.match(css, /#uygulama\.gorunum-25d \.kucuk-dugme\s*\{[^}]*box-shadow: 0 4px 0/);
  assert.match(css, /#uygulama\.gorunum-25d \.kucuk-dugme:active\s*\{[^}]*translateY\(2px\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.ikon-dugme\s*\{[^}]*box-shadow: 0 4px 0/);
  assert.match(css, /#uygulama\.gorunum-25d \.ikon-dugme:active\s*\{[^}]*translateY\(2px\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.kucuk-dugme:disabled,\s*#uygulama\.gorunum-25d \.ikon-dugme:disabled\s*\{[^}]*opacity:\s*1/);
  assert.match(css, /#uygulama\.gorunum-25d \.kucuk-dugme\.yesil:disabled\s*\{[^}]*color:\s*#f4fff8/);
  assert.match(css, /#uygulama\.gorunum-25d \.kucuk-dugme\.yesil:disabled\s*\{[^}]*text-shadow:/);
  const h = oku('/index.html');
  assert.match(h, /<button class="kucuk-dugme yesil" id="bAt">/);
  const dil = oku('/js/dil.js');
  assert.match(dil, /atDugme: 'Discard'/);
  assert.match(dil, /atDugme: 'At'/);
});

test('101 Okey 2,5D: atılan taş -4..+4 derece, yaylı easing, boyut sabit, inişte titreme yok', () => {
  const main = oku('/js/main.js');
  const motor = oku('/js/motor/masa.js');
  assert.equal(motor, oku('../duz-okey/js/motor/masa.js'), 'masa motoru Okey kopyasıyla aynı olmalı');
  assert.match(main, /const ATIK_ACILARI = new Map\(\)/);
  assert.match(main, /const atikHedefi = \(hedef\) => !!hedef && \(hedef\.id === 'atikBolge' \|\| \/\^pile\[123\]\$\/\.test\(hedef\.id\)\)/);
  assert.match(main, /Math\.random\(\) \* 8\)\s*-\s*4\)\.toFixed\(2\)\s*\+\s*'deg'/);
  assert.match(main, /MS\.ucur\(id, kaynak, hedef, ms, oyun\.el\.okey, undefined, \{ aci: ATIK_ACILARI\.get\(id\) \}\)/);
  assert.match(motor, /const aci = secenek && secenek\.aci/);
  assert.match(motor, /const yumusama = aci \? 'cubic-bezier\(0\.34, 1\.56, 0\.64, 1\)' : 'cubic-bezier\(\.2,\.8,\.3,1\)'/);
  assert.match(motor, /rotate\(0deg\)[^\n]*rotate\(\$\{aci\}\)/);
  assert.doesNotMatch(motor, /rotate\(\$\{aci\}\)\s*scale|scale\([^)]*\)[^`]*rotate\(\$\{aci\}\)/);
  const css = oku('/style.css');
  assert.match(css, /#uygulama\.gorunum-25d \.atik-bolge \.tas\s*\{[^}]*transform:\s*rotate\(var\(--drop-rot, 0deg\)\)/);
  assert.doesNotMatch(css, /#uygulama\.gorunum-25d \.atik-bolge \.tas\s*\{[^}]*scale/);
  assert.match(css, /#uygulama\.gorunum-25d \.atik-bolge \.tas\.yerles\s*\{[^}]*animation:\s*none/);
  assert.match(css, /(^|\n)\.ucan\s*\{[^}]*transform-origin:\s*50% 50%/);
  assert.match(main, /tas\.style\.setProperty\('--drop-rot', aci\)/);
  assert.match(main, /tas\.classList\.add\('yerles'\)/);
});
