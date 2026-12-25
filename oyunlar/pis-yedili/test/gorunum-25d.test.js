import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const KOK = new URL('../..', import.meta.url).pathname;
const oku = (yol) => readFileSync(join(KOK, yol), 'utf8');

function kaynakDosyalari(dizin, cikti = []) {
  for (const ad of readdirSync(dizin)) {
    if (ad === 'test' || ad === 'node_modules' || ad === 'ekran-goruntuleri' || ad.endsWith('.png')) continue;
    const yol = join(dizin, ad);
    if (statSync(yol).isDirectory()) kaynakDosyalari(yol, cikti);
    else if (/\.(js|css|html|json)$/.test(ad) && ad !== 'playgama-bridge.js') cikti.push(yol);
  }
  return cikti;
}

test('Pis Yedili 2,5D: avatar kodu, .av stili ve eski yüz seçimi kalmadı', () => {
  for (const f of kaynakDosyalari(join(KOK, 'pis-yedili'))) {
    const s = readFileSync(f, 'utf8');
    assert.doesNotMatch(s, /avatarSvg|AVATAR/, f);
    assert.doesNotMatch(s, /\.av-|\bclass="av"|\$\{avatarSvg|--avatar/, f);
    assert.doesNotMatch(s, /KOLTUK/, f);
  }
});

test('Pis Yedili 2,5D: #uygulama üzerinde gorunum-25d; tüm oyuncular aynı plakayı kullanır', () => {
  const h = oku('pis-yedili/index.html');
  assert.match(h, /<div id="uygulama"[^>]*class="[^"]*\bgorunum-25d\b/);
  const main = oku('pis-yedili/js/main.js');
  const kutu = main.slice(main.indexOf('function kutuHtml'), main.indexOf('function bilgiCiz'));
  assert.match(kutu, /plaka-kap/);
  assert.match(kutu, /plaka-sar/);
  assert.match(kutu, /<div class="plaka"><span class="plaka-ad">\$\{adi\(i\)\}<\/span><span class="plaka-ayrac">•<\/span><b class="puan">\$\{skor\}<\/b><\/div>/);
  assert.match(kutu, /class="kart-say"/);
  assert.match(kutu, /class="alt seviye">\$\{t\(seviye\(\)\)\}/);
  assert.match(kutu, /yelpazeHtml\(i, n\)/);
  assert.doesNotMatch(kutu, /if \(i === 0\)/);
  assert.doesNotMatch(kutu, /av-kap|class="av"/);
});

test('Pis Yedili 2,5D: hedefKutu ve oynaAnim plakaya bağlı; kart rakibin plakasından çıkar', () => {
  const main = oku('pis-yedili/js/main.js');
  assert.match(main, /const hedefKutu = \(o\) => \{ const r = o === 0 \? rect\('#elSen'\) : rect\('#kutu' \+ o \+ ' \.plaka'\); return o === 0 \? \{ left: r\.left \+ r\.width \/ 2 - 25, top: r\.top \+ r\.height \/ 2 - 35, width: 50, height: 70 \} : \{ left: r\.left, top: r\.top, width: r\.width, height: r\.width \* 1\.4 \}; \};/);
  assert.match(main, /await oynaAnim\(o, d\.kart, d\.renk, rect\('#kutu' \+ o \+ ' \.plaka'\), id\);/);
  assert.doesNotMatch(main, /' \.av'/);
});

test('Pis Yedili 2,5D: sıcak hardal/terakota masa, koyu paneller ve altın düğme/plaka ayrımı', () => {
  const tema = oku('pis-yedili/tema.css'), css = oku('pis-yedili/style.css');
  assert.match(tema, /--masa-zemin:[^;]*#b86b24/);
  assert.doesNotMatch(tema + css, /#8d4fd6|#6a30ad|#431a7a|#1a0a30|#8d4bd2|#6b31ae|#3f1676|#25094a|#b5473f|#e07aa6|#8e7cc3|#7b1fa2|#36093a/);
  assert.match(css, /radial-gradient\(ellipse at 50% 46%, #d9963b 0%, #c47a2b 36%, #b86b24 62%/);
  assert.match(css, /linear-gradient\(135deg, #8a5a2d/);
  assert.match(css, /#uygulama\.gorunum-25d \.dugme,[\s\S]*?outline: 2px solid #3d1e05/);
  assert.match(css, /#uygulama\.gorunum-25d \.oyuncu-kutu\.sirada \.plaka \{[\s\S]*?box-shadow:[^}]*255, 213, 79/);
  assert.match(tema, /--panel-zemin: rgba\(42, 21, 7, \.8\)/);
  assert.match(css, /#buyukYazi \.etki \{[^}]*rgba\(42, 21, 7, \.78\)/);
  assert.match(css, /\.sira-serit \{[^}]*background: var\(--serit-zemin\)/);
});

test('Pis Yedili 2,5D: plakada ad kesilmez, gerekirse sarar; kart sayısı köşede kalır', () => {
  const css = oku('pis-yedili/style.css');
  assert.match(css, /#uygulama\.gorunum-25d \.plaka \{[^}]*white-space: normal/);
  assert.match(css, /#uygulama\.gorunum-25d \.plaka \.plaka-ad \{[^}]*overflow: visible[^}]*text-overflow: clip[^}]*white-space: normal[^}]*overflow-wrap: anywhere/);
  assert.match(css, /@media \(max-width: 460px\) and \(max-aspect-ratio: 6\/5\) \{[\s\S]*?\.k-sol \.plaka,[\s\S]*?\.k-sag \.plaka \{ flex-direction: column/);
  assert.match(css, /\.plaka-sar \{ position: relative/);
  assert.match(css, /\.kart-say \{ position: absolute; right: 0; top: 0; z-index: 3; transform: translate\(80%, -15%\)/);
});

test('Pis Yedili 2,5D: ortadaki deste/atılan gömülü koyu alanda; seçilen renk üstte görünür', () => {
  const css = oku('pis-yedili/style.css');
  assert.match(css, /#uygulama\.gorunum-25d \.yigin-alan::before \{[\s\S]*?background: var\(--g25d-gomulu-zemin[^}]*box-shadow: var\(--g25d-gomulu-golge/);
  assert.match(css, /#uygulama\.gorunum-25d \.yigin-alan > \* \{ position: relative; z-index: 1; \}/);
  assert.match(css, /\.renk-rozet \{ position: absolute;[^}]*z-index: 5;/);
  assert.match(css, /#uygulama\.gorunum-25d \.renk-rozet/);
});

test('Pis Yedili 2,5D: kart sıcak kağıt tonu, 2 px kalınlık, iki katmanlı gölge; köşe harfi/sembolü büyük ve kalın', () => {
  const tema = oku('pis-yedili/tema.css'), css = oku('pis-yedili/style.css'), ortak = oku('pis-yedili/ortak.css');
  const cizim = oku('pis-yedili/js/kartcizim.js');
  assert.match(tema, /#uygulama\.gorunum-25d,\s*body > \.ucan \{[^}]*--kart-zemin:\s*#fbf0d6/);
  assert.match(tema, /--kart-golge:\s*0 2px 4px rgba\(0, 0, 0, \.28\), 0 6px 12px rgba\(0, 0, 0, \.18\)/);
  assert.match(tema, /--g25d-kart-kalinlik:\s*#c9a86f/);
  assert.match(ortak, /\.gorunum-25d \.kart\.yuz,\s*\.gorunum-25d \.kart\.arka \{[^}]*box-shadow:\s*0 2px 0 var\(--g25d-kart-kalinlik[^}]*var\(--kart-golge\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.k-rakam \{[^}]*font:\s*800 60px[^}]*stroke-width:\s*2/);
  assert.match(css, /#uygulama\.gorunum-25d \.k-kose-sembol \{[^}]*stroke-width:\s*2/);
  assert.match(css, /#uygulama\.gorunum-25d \.k-siyah \.k-kose-sembol \{ stroke: var\(--kart-siyah\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.k-kirmizi \.k-kose-sembol \{ stroke: var\(--kart-kirmizi\)/);
  assert.match(cizim, /function pip\(renk, cx, cy, boy, sinif = ''\)/);
  assert.match(cizim, /class="\$\{sinif\}"/);
  assert.match(cizim, /pip\(b\.renk, 30, 76, 33, 'k-kose-sembol'\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.el \.kart\.yasal,\s*#uygulama\.gorunum-25d \.el \.kart\.yuz\.secili \{[^}]*var\(--kart-parlama\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.el \.kart\.ipucu \{[^}]*var\(--altin-acik\)[^}]*var\(--kart-golge\)/);
});

test('Pis Yedili 2,5D: düğmeler alt kalınlıklı, 2 px iner; kapalı düğme yazısı okunur', () => {
  const css = oku('pis-yedili/style.css'), h = oku('pis-yedili/index.html'), main = oku('pis-yedili/js/main.js');
  assert.match(css, /#uygulama\.gorunum-25d \.dugme,[\s\S]*?\{[^}]*box-shadow:\s*0 4px 0 var\(--g25d-dugme-golge\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.dugme:active,[\s\S]*?\{[^}]*translateY\(2px\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.ikon-dugme,\s*#uygulama\.gorunum-25d \.kapat \{[^}]*box-shadow:\s*0 4px 0/);
  assert.match(css, /#uygulama\.gorunum-25d \.ikon-dugme:active,\s*#uygulama\.gorunum-25d \.kapat:active \{[^}]*translateY\(2px\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.kartlar-dugme \{[^}]*box-shadow:\s*0 4px 0/);
  assert.match(css, /#uygulama\.gorunum-25d \.kartlar-dugme:active \{[^}]*translateY\(2px\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.renk-secim button \{[^}]*box-shadow:\s*0 4px 0/);
  assert.match(css, /#uygulama\.gorunum-25d \.renk-secim button:active \{[^}]*translateY\(2px\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.dugme:disabled \{[^}]*opacity:\s*1[^}]*color:\s*#3a2100/);
  assert.match(css, /#uygulama\.gorunum-25d \.dugme\.yesil:disabled,\s*#uygulama\.gorunum-25d \.modal-kutu \.dugme:disabled \{[^}]*color:\s*#f4fff8[^}]*text-shadow:/);
  assert.match(css, /#uygulama\.gorunum-25d \.geri-al-dugme:disabled \{[^}]*opacity:\s*1/);
  for (const id of ['bKartlar', 'bMenu', 'bSes', 'bMuzik', 'modalKapat', 'bGeriAl']) assert.match(h, new RegExp(`id="${id}"`), id);
  assert.match(main, /b\.disabled = geriAlIsliyor/);
  assert.match(main, /odul\.disabled = true/);
});

test('Pis Yedili 2,5D: atılan kart -4..+4 derece, yaylı easing, boyut sabit, inişte titreme yok; fare alt kenarda titretmez', () => {
  const main = oku('pis-yedili/js/main.js'), css = oku('pis-yedili/style.css'), motor = oku('pis-yedili/js/motor/kart.js');
  const uc = main.slice(main.indexOf('async function kartUc'), main.indexOf('const rect ='));
  assert.match(motor, /return \(\(rng\(\) \* 8\) - 4\)\.toFixed\(2\) \+ 'deg'/);
  assert.match(main, /const atilanAcilar = new Map\(\)/);
  assert.match(main, /atilanAcilar\.set\(olay\.kart\.id, rot\)/);
  assert.match(main, /e\.style\.setProperty\('--drop-rot', atilanAcilar\.get\(k\.id\)\)/);
  assert.match(main, /e\.classList\.add\('yerles'\)/);
  assert.match(uc, /cubic-bezier\(0\.34, 1\.56, 0\.64, 1\)/);
  assert.match(uc, /rotate\(0deg\)[^\n]*rotate\(\$\{rot\}\)/);
  assert.doesNotMatch(uc, /scale\(/);
  assert.match(css, /\.atilan-alan \.kart \{[^}]*rotate\(var\(--drop-rot, var\(--r, 0deg\)\)\)/);
  assert.match(css, /#uygulama\.gorunum-25d \.atilan-alan \.kart\.yerles \{ animation: none; \}/);
  assert.doesNotMatch(css.match(/#uygulama\.gorunum-25d \.atilan-alan \.kart\.yerles \{[^}]*\}/)[0], /scale/);
  assert.match(css, /(^|\n)\.ucan \{[^}]*transform-origin:\s*50% 50%/);
  assert.match(css, /#uygulama\.gorunum-25d \.el \.kart\.yasal:hover::before,\s*#uygulama\.gorunum-25d \.el \.kart\.yasal:focus-visible::before \{[^}]*top:\s*100%;\s*height:\s*16px/);
});

test('Pis Yedili 2,5D: geniş dik/kare ekranda (461px+) yan sütun genişler, ad bölünmez, sağ sayaç içeride kalır', () => {
  const css = oku('pis-yedili/style.css');
  const blok = css.match(/@media \(min-width: 461px\) and \(max-aspect-ratio: 6\/5\) \{[\s\S]*?\n\}/);
  assert.ok(blok, 'geniş dik medya kuralı yok');
  const b = blok[0];
  assert.match(b, /#uygulama\.gorunum-25d \{ --yan: 126px; \}/);
  assert.match(b, /\.k-sol \.plaka,\s*#uygulama\.gorunum-25d \.k-sag \.plaka \{ flex-direction: column; align-items: center; justify-content: center; gap: 0; padding: 3px 8px 4px; \}/);
  assert.match(b, /\.k-sol \.plaka \.plaka-ayrac,\s*#uygulama\.gorunum-25d \.k-sag \.plaka \.plaka-ayrac \{ display: none; \}/);
  assert.match(b, /\.k-sol \.plaka \.plaka-ad,\s*#uygulama\.gorunum-25d \.k-sag \.plaka \.plaka-ad \{ overflow-wrap: normal; white-space: nowrap; \}/);
  assert.match(b, /\.k-sag \.kart-say \{ left: 0; right: auto; transform: translate\(-80%, -15%\); \}/);
});

test('Pis Yedili: araReklam ile istenen her yerleşim ayar dosyasında tanımlı', () => {
  const main = oku('pis-yedili/js/main.js');
  const cfg = JSON.parse(oku('pis-yedili/playgama-bridge-config.json'));
  const kimlikler = cfg.advertisement.interstitial.placements.map((p) => p.id);
  const cagrilar = [...main.matchAll(/platform\.araReklam\('([a-z0-9_]+)'\)/g)].map((c) => c[1]);
  assert.ok(cagrilar.length >= 4);
  assert.equal([...main.matchAll(/platform\.araReklam\(/g)].length, cagrilar.length, 'araReklam yerleşim kimliği olmadan çağrılmış');
  for (const id of cagrilar) assert.ok(kimlikler.includes(id), 'ayar dosyasında yok: ' + id);
  assert.ok(kimlikler.includes('game_start'));
});
