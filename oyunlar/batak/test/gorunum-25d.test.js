import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const KOK = new URL('../..', import.meta.url).pathname;
const OYUNLAR = ['pisti', 'batak', 'pis-yedili', 'duz-okey', 'okey101'];

function kaynakDosyalari(dizin, cikti = []) {
  for (const ad of readdirSync(dizin)) {
    if (ad === 'test' || ad === 'node_modules' || ad === 'ekran-goruntuleri' || ad.endsWith('.png')) continue;
    const yol = join(dizin, ad);
    if (statSync(yol).isDirectory()) kaynakDosyalari(yol, cikti);
    else if (/\.(js|css|html|json)$/.test(ad) && ad !== 'playgama-bridge.js') cikti.push(yol);
  }
  return cikti;
}

test('Batak 2,5D: kaynakta avatarSvg/AVATAR kodu, .av stili ve çay yok', () => {
  for (const f of kaynakDosyalari(join(KOK, 'batak'))) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /avatarSvg|AVATAR/, f);
    assert.doesNotMatch(s, /\.av-|\bclass="av"|\$\{avatarSvg/, f);
    assert.doesNotMatch(s, /--cay|var\(--cay\)|#masa::before/, f);
  }
});

test('Batak 2,5D: .gorunum-25d sınıfı #uygulama üzerinde; plaka ve bordo tema uygulanmış', () => {
  const h = readFileSync(join(KOK, 'batak/index.html'), 'utf8');
  assert.match(h, /<div id="uygulama"[^>]*class="[^"]*\bgorunum-25d\b/);
  const tema = readFileSync(join(KOK, 'batak/tema.css'), 'utf8');
  assert.match(tema, /--masa-zemin:[^;]*#4a1420/);
  assert.doesNotMatch(tema, /--avatar-|--avatar/);
  const js = readFileSync(join(KOK, 'batak/js/main.js'), 'utf8');
  assert.match(js, /plaka-kap/);
  assert.match(js, /plaka-ad/);
  for (const oyun of ['batak', 'pis-yedili']) {
    const h2 = readFileSync(join(KOK, oyun, 'index.html'), 'utf8');
    assert.match(h2, /<div id="uygulama"[^>]*class="[^"]*\bgorunum-25d\b/, oyun);
  }
  for (const oyun of OYUNLAR.filter((x) => x !== 'pisti' && x !== 'batak' && x !== 'pis-yedili' && x !== 'duz-okey' && x !== 'okey101')) {
    const diger = readFileSync(join(KOK, oyun, 'index.html'), 'utf8');
    assert.doesNotMatch(diger, /gorunum-25d/, oyun);
  }
});
