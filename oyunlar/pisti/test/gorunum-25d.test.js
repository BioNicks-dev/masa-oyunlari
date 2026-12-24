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

test('Pişti 2,5D: kaynakta avatarSvg/AVATAR kodu ve .av-* stili yok', () => {
  for (const f of kaynakDosyalari(join(KOK, 'pisti'))) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /avatarSvg|AVATAR/, f);
    assert.doesNotMatch(s, /\.av-|\bclass="av"|\$\{avatarSvg/, f);
  }
});

test('Pişti 2,5D: .gorunum-25d sınıfı Pişti, Batak ve Pis Yedili index.html içinde #uygulama üzerinde', () => {
  for (const oyun of ['pisti', 'batak', 'pis-yedili']) {
    const h = readFileSync(join(KOK, oyun, 'index.html'), 'utf8');
    assert.match(h, /<div id="uygulama"[^>]*class="[^"]*\bgorunum-25d\b/, oyun);
  }
  for (const oyun of OYUNLAR.filter((x) => x !== 'pisti' && x !== 'batak' && x !== 'pis-yedili' && x !== 'duz-okey' && x !== 'okey101')) {
    const h = readFileSync(join(KOK, oyun, 'index.html'), 'utf8');
    assert.doesNotMatch(h, /gorunum-25d/, oyun);
  }
});
