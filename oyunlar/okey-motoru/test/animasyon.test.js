// R5: atılan taş animasyonu ıstakadaki taşın DOM konumundan başlar; bot kendi kenarından atar.
// Statik denetim: motor kopyaları eşit, insan atışı konumu silmeden alır, bot kaynağı kendi elidir.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const oku = (yol) => readFileSync(new URL(yol, import.meta.url), 'utf8');

test('uçan taş: konum DOMRect ya da elementten alınır; başlangıç kaynak taşın merkezine oturur', () => {
  const s = oku('../masa.js');
  assert.match(s, /typeof k\.getBoundingClientRect === 'function' \? k\.getBoundingClientRect\(\) : k/);
  assert.match(s, /konumAl\(kaynak\)/);
  assert.match(s, /konumAl\(hedef\)/);
  assert.match(s, /g\.style\.left = a\.left \+ a\.width \/ 2 - tw \/ 2/);
});

test('motor kopyaları (duz-okey, okey101) kaynakla aynı', () => {
  const kaynak = readFileSync(new URL('../masa.js', import.meta.url));
  for (const oyun of ['duz-okey', 'okey101']) {
    assert.ok(readFileSync(new URL(`../../${oyun}/js/motor/masa.js`, import.meta.url)).equals(kaynak), oyun);
  }
});

for (const oyun of ['duz-okey', 'okey101']) {
  test(`${oyun}: atış, taş ıstakadan silinmeden alınan getBoundingClientRect ile başlar`, () => {
    const m = oku(`../../${oyun}/js/main.js`);
    assert.match(m, /const kaynakEl = rackUI\.kap\.querySelector\(`\.tas\[data-id="\$\{[^}]+\}"\]`\)/);
    assert.match(m, /const baslangic = kaynakEl \? kaynakEl\.getBoundingClientRect\(\) : null/);
    // sıra: konumu al -> ıstakadan çıkar -> baslangic ile uçur
    assert.match(m, /const baslangic = kaynakEl[\s\S]{0,500}?cikar\(ist,[\s\S]{0,400}?await ucur\([^)]*baslangic \|\| \$\('#istaka'\), \$\('#atikBolge'\), 240\)/);
  });
  test(`${oyun}: bot atışı kendi el yelpazesinden ($('#el'+s)) başlar, ıstakadan değil`, () => {
    const m = oku(`../../${oyun}/js/main.js`);
    assert.match(m, /const el = \$\('#el' \+ s\)/);
    assert.match(m, /await ucur\(id, el, \$\('#pile' \+ s\), 260\)/);
  });
}
