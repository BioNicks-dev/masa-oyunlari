// Playgama QA ve kuralları için duz-okey statik denetimleri (kaynak dosyalar taranır).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { SOZLUK, dil, t } from '../js/dil.js';

const KOK = new URL('..', import.meta.url).pathname;
function dosyalar(dizin, cikti = []) {
  for (const ad of readdirSync(dizin)) {
    if (ad === 'test' || ad === 'node_modules') continue;
    const y = join(dizin, ad), s = statSync(y);
    if (s.isDirectory()) dosyalar(y, cikti); else cikti.push(y);
  }
  return cikti;
}
const hepsi = dosyalar(KOK);
const kaynak = hepsi.filter((d) => /\.(js|html|css|json)$/.test(d) && !d.endsWith('playgama-bridge.js'));
const oku = (d) => readFileSync(d, 'utf8');
const main = oku(join(KOK, 'js/main.js'));
const html = oku(join(KOK, 'index.html'));
const css = oku(join(KOK, 'style.css'));
const platformJs = oku(join(KOK, 'js/platform.js'));
const sesJs = oku(join(KOK, 'js/ses.js'));

test('oyun klasörü 2 MB altında (testler hariç)', () => {
  const toplam = hepsi.reduce((s, d) => s + statSync(d).size, 0);
  assert.ok(toplam < 2 * 1024 * 1024, 'boyut ' + toplam);
});

test('localStorage / sessionStorage / IndexedDB / çerez oyun kodunda yok (kayıt yalnız bridge.storage)', () => {
  for (const d of kaynak) assert.doesNotMatch(oku(d), /localStorage|sessionStorage|document\.cookie|indexedDB/, relative(KOK, d));
  assert.match(platformJs, /B\.storage\.get\(anahtarlar\)/);
  assert.match(platformJs, /B\.storage\.set\(anahtarlar, degerler\)/);
});

test('Esc tuşu kullanılmıyor', () => {
  for (const d of kaynak) assert.doesNotMatch(oku(d), /Escape|keyCode\s*===?\s*27|['"]Esc['"]/, relative(KOK, d));
});

test('ses kodla üretilmez (osilatör / ses sentezi yok); yalnız kayıtlı dosya çalınır', () => {
  for (const d of kaynak) assert.doesNotMatch(oku(d), /createOscillator|OscillatorNode|createBuffer\(/, relative(KOK, d));
  const sesDosyalari = readdirSync(join(KOK, 'ses')).filter((f) => /\.(ogg|mp3|wav)$/.test(f));
  assert.ok(sesDosyalari.length >= 8, 'ses dosyaları: ' + sesDosyalari.length);
  assert.ok(sesDosyalari.includes('muzik.ogg') && sesDosyalari.includes('tikla.ogg') && sesDosyalari.includes('uyari.ogg'));
});

test('dış istek yok: http(s) adresi, harici betik/stil/font/CDN yok (yalnız SVG ad alanı)', () => {
  for (const d of kaynak) {
    const bulunan = (oku(d).match(/https?:\/\/[^\s"'`)<>]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org/2000/svg'));
    assert.deepEqual(bulunan, [], relative(KOK, d));
    assert.doesNotMatch(oku(d), /XMLHttpRequest|navigator\.sendBeacon|WebSocket|@import/, relative(KOK, d));
    for (const u of (oku(d).match(/@font-face[^}]*}/g) || []).join('').match(/url\([^)]*\)/g) || []) {
      assert.match(u, /^url\(font\/(rubik-[a-z-]+-\d+-normal|LilitaOne-Regular)\.woff2\)$/, relative(KOK, d));
    }
  }
});

test('fetch yalnız yerel ses dosyaları için ses motorunda', () => {
  for (const d of kaynak) {
    if (/fetch\(/.test(oku(d))) assert.ok(d.endsWith('js/ses.js'), relative(KOK, d));
  }
  assert.match(oku(join(KOK, 'js/okey_ses.js')), /yol: '\.\/ses\/'/);
});

test('emoji yok (kart takım simgeleri hariç); çip / para / satın alma yok', () => {
  for (const d of kaynak) {
    const m = (oku(d).match(/\p{Extended_Pictographic}/gu) || []).filter((c) => !'♠♥♦♣'.includes(c));
    assert.deepEqual(m, [], relative(KOK, d));
    assert.doesNotMatch(oku(d), /\b(coins?|purchase|in-?app|jeton|iap)\b|satın al|\bçip\b/i, relative(KOK, d));
  }
});

test('varsayılan dil İngilizce; TR ve EN sözlükleri aynı anahtarlara sahip, boş metin yok', () => {
  assert.equal(dil.kod, 'en');
  assert.equal(t('play'), 'Play');
  assert.equal(t('rules'), 'Rules');
  assert.equal(html.includes('data-i="play">Play<'), true);
  dil.ayarla('tr'); assert.equal(t('play'), 'Oyna'); assert.equal(t('rules'), 'Kurallar');
  dil.ayarla('de'); assert.equal(dil.kod, 'en'); assert.equal(t('play'), 'Play');   // desteklenmeyen dil EN'ye düşer
  dil.ayarla('en');
  const en = Object.keys(SOZLUK.en).sort(), tr = Object.keys(SOZLUK.tr).sort();
  assert.deepEqual(en, tr);
  for (const k of en) assert.ok(SOZLUK.en[k].length > 0 && SOZLUK.tr[k].length > 0, k);
  for (const dl of ['ru', 'es', 'pt']) for (const k of ['ayse', 'mehmet', 'riza']) assert.ok(SOZLUK[dl][k], dl + k);
  assert.ok(SOZLUK.en.play && SOZLUK.tr.play);
});

test('kodda ve HTML\'de kullanılan her metin anahtarı sözlükte var; dil platform.language üzerinden gelir', () => {
  const anahtarlar = new Set();
  for (const d of kaynak.filter((x) => /\.(js|html)$/.test(x) && !x.endsWith('js/dil.js'))) {
    const s = oku(d);
    for (const m of s.matchAll(/\bt\('([a-zA-Z_0-9]+)'/g)) anahtarlar.add(m[1]);
    for (const m of s.matchAll(/data-i="([a-zA-Z_0-9]+)"/g)) anahtarlar.add(m[1]);
  }
  assert.ok(anahtarlar.size > 20);
  for (const k of anahtarlar) {
    assert.ok(k in SOZLUK.en, 'EN sözlükte yok: ' + k);
    assert.ok(k in SOZLUK.tr, 'TR sözlükte yok: ' + k);
  }
  for (const d of kaynak) assert.doesNotMatch(oku(d), /navigator\.language/, relative(KOK, d));
  assert.match(main, /dil\.ayarla\(dilP === 'tr' \|\| dilP === 'en' \? dilP : \(kayit\.ayar\.dil \|\| platform\.language\)\)/);
  assert.match(platformJs, /gelistirme\(\) && \(PARAM\.get\('lang'\) \|\| PARAM\.get\('dil'\)\)/);
});

test('Playgama: bridge betiği <head>\'de ilk script ve normal yüklenir; yapılandırma yanında; kimlik yok', () => {
  const bas = html.slice(html.indexOf('<head>'), html.indexOf('</head>'));
  const ilk = bas.match(/<script\b[^>]*>/);
  assert.equal(ilk[0], '<script src="playgama-bridge.js">'); assert.ok(!/async|defer|type=/.test(ilk[0]));
  assert.ok(statSync(join(KOK, 'playgama-bridge.js')).size > 100000);
  const cfg = oku(join(KOK, 'playgama-bridge-config.json'));
  assert.doesNotMatch(cfg, /gameId|platforms|publicToken/);
  const j = JSON.parse(cfg);
  assert.deepEqual(j.advertisement.interstitial.placements.map((p) => p.id).sort(), ['back_to_menu', 'game_end', 'game_start', 'hand_end']);
  assert.deepEqual(j.advertisement.rewarded.placements.map((p) => p.id), ['hint_pack']);
});

test('açılış sırası: platform.init ilk iş, game_ready en sonda; kayıt tek anahtar tek okuma', () => {
  const b = main.slice(main.indexOf('async function basla()'));
  const sira = ['await platform.init()', 'platform.yukle(ANAHTAR)', 'ses.ayarla(kayit.ayar.ses)', 'platform.reklamDinle(', 'platform.duraklatDinle(', 'platform.sesDinle(', 'platform.isAudioEnabled()', 'platform.yuklemeIlerleme(100)', 'platform.oyunHazir()'].map((x) => b.indexOf(x));
  assert.ok(sira.every((x) => x > 0) && sira.every((x, i) => i === 0 || x > sira[i - 1]), 'sıra bozuk: ' + sira);
  assert.equal(b.indexOf('await platform.init()'), b.indexOf('\n') + 1 + 2);   // işlevin ilk ifadesi
  assert.equal((main.match(/platform\.yukle\(/g) || []).length, 1);
  assert.match(main, /const ANAHTAR = 'duzokey\.v2'/);
  assert.match(main, /const sakla = \(\) => platform\.kaydet\(ANAHTAR, kayit\)/);
});

test('reklam çağrıları yalnız doğal duraklarda; game_start korunuyor; kendi sayaç yok', () => {
  const cfg = JSON.parse(oku(join(KOK, 'playgama-bridge-config.json')));
  const kimlikler = cfg.advertisement.interstitial.placements.map((p) => p.id);
  const cagrilar = [...main.matchAll(/platform\.araReklam\('([a-z_]+)'\)/g)];
  assert.equal([...main.matchAll(/platform\.araReklam\(/g)].length, cagrilar.length, 'yerleşim kimliği olmadan çağrılmış');
  for (const c of cagrilar) assert.ok(kimlikler.includes(c[1]), 'yapılandırmada yok: ' + c[1]);
  const fnAd = (i) => main.slice(main.lastIndexOf('async function', i), i).match(/async function (\w+)/)[1];
  const gec = cagrilar.map((c) => c[1] + '@' + fnAd(c.index)).sort();
  assert.deepEqual(gec, ['back_to_menu@anaGit', 'game_end@oyunSonuModal', 'game_start@gercekOyun', 'hand_end@elSonuModal']);
  assert.match(main, /async function oyunBaslat\(\)[\s\S]*?gercekOyun\(\)/);
  assert.match(main, /async function gercekOyun\(\) \{\s*\n\s*await platform\.araReklam\('game_start'\)/);
  assert.doesNotMatch(main, /setInterval\([^)]*[Rr]eklam|reklamSayac|sonReklam|Date\.now\(\)\s*-\s*son/);
});

test('ödüllü reklam düğmesi yalnız platform destekliyorsa görünür; ödül yalnız true dönünce verilir', () => {
  assert.match(main, /sonOyun \|\| !platform\.odulluDestek \? 'hidden' : ''/);
  assert.match(main, /if \(await platform\.odulluReklam\(\)\) \{ kayit\.ipucu \+= 3; sakla\(\)/);
  assert.match(main, /ok = await platform\.odulluReklam\(\)/);
  assert.match(main, /if \(ok && id === oyunId && geriAl\(oyun, true\)\)/);
  assert.match(platformJs, /get odulluDestek\(\) \{ try \{ return !!B && !!B\.advertisement\.isRewardedSupported; \}/);
  assert.match(platformJs, /async odulluReklam\(yerlesim = 'hint_pack'\)/);
  assert.match(platformJs, /s === 'rewarded'/);
  assert.match(platformJs, /B\.advertisement\.showRewarded\(yerlesim\)/);
});

test('bridge duraklatma ve ses kapama sinyalleri müziği durdurur; platform.js ortak davranışla aynı', () => {
  assert.equal(platformJs, oku(join(KOK, '..', 'ortak/platform.js')));
  assert.match(main, /platform\.reklamDinle\(\(acik\) => muzikDuraklat\('reklam', acik\)\)/);
  assert.match(main, /platform\.duraklatDinle\(\(d\) => muzikDuraklat\('platform', d\)\)/);
  assert.match(main, /platform\.sesDinle\(\(a\) => muzikDuraklat\('platformSes', !a\)\)/);
  assert.match(main, /muzikDuraklat\('platformSes', !platform\.isAudioEnabled\(\)\)/);
  assert.match(platformJs, /PAUSE_STATE_CHANGED/); assert.match(platformJs, /AUDIO_STATE_CHANGED/);
  assert.match(platformJs, /INTERSTITIAL_STATE_CHANGED/); assert.match(platformJs, /REWARDED_STATE_CHANGED/);
  assert.match(sesJs, /export function muzikDuraklat\(neden, v\) \{ v \? nedenler\.add\(neden\) : nedenler\.delete\(neden\); durumUygula\(\); \}/);
  assert.match(sesJs, /function calsinMi\(\) \{ return muzikAcik && ilkDokunus && hazir && sesAcikMi\(\) && nedenler\.size === 0; \}/);
});

test('ayar ve istatistik kaydı kaydedilir/yüklenir; ayar değişimleri ve oyun sonu sakla çağırır', () => {
  assert.match(main, /kayit = \{ ayar: \{ zorluk: 'normal', ses: true, muzik: true, hizliDagitim: false, dil: null \}, istatistik: \{ oynanan: 0, kazanilan: 0 \}, ipucu: 3 \}/);
  assert.match(main, /if \(k\) kayit = \{ \.\.\.kayit, \.\.\.k, ayar: \{ \.\.\.kayit\.ayar, \.\.\.k\.ayar \}, istatistik: \{ \.\.\.kayit\.istatistik, \.\.\.k\.istatistik \} \}/);
  assert.match(main, /function ayarBagla\(\)[\s\S]*?ses\.tikla\(\); ayarCiz\(\); sakla\(\);/);
  assert.match(main, /function menuAc\(\)[\s\S]*?muzikAyarla\(kayit\.ayar\.muzik\); sakla\(\);/);
  assert.match(main, /kayit\.istatistik\.oynanan\+\+; if \(kazandi\) kayit\.istatistik\.kazanilan\+\+; sakla\(\);/);
  assert.match(main, /kayit\.ipucu\-\-; sakla\(\);/);
  assert.match(main, /kayit\.ayar\[k\] = \['ses', 'muzik', 'hizliDagitim'\]\.includes\(k\) \? v === 'true' : v;/);
});

test('dar ekranda geri al şeridi, kısa yatayda el sonu/oyun sonu penceresi sıkıştırılır', () => {
  assert.match(main, /\$\('#masa'\)\?\.classList\.toggle\('geri-acik', goster\)/);
  assert.match(css, /@media \(max-width: 420px\) \{[\s\S]*?#masa\.geri-acik \.el-bilgi \.av-kap \{ display: none; \}/);
  assert.match(css, /@media \(max-width: 430px\) \{[\s\S]*?#masa\.geri-acik \.ust-serit \{[^}]*display: grid;[^}]*grid-template-areas: "bilgi ikonlar" "geri geri"/);
  assert.match(css, /#masa\.geri-acik \.el-bilgi \{ grid-area: bilgi; \}/);
  assert.match(css, /#masa\.geri-acik \.ikonlar \{ grid-area: ikonlar; justify-self: end; \}/);
  assert.match(css, /#masa\.geri-acik \.geri-al-dugme \{ grid-area: geri; justify-self: end; \}/);
  assert.match(css, /@media \(max-width: 370px\) \{[\s\S]*?#masa\.minik \.plaka-serit \.oyuncu-kutu \.ad \{ font-size: 13px; \}/);
  assert.match(css, /@media \(max-height: 460px\) and \(orientation: landscape\) \{[\s\S]*?\.modal-kutu \{[^}]*max-height: calc\(100% - 2px\)/);
  assert.match(css, /@media \(max-height: 460px\) and \(orientation: landscape\) \{[\s\S]*?\.modal-kutu \.ozet \{[^}]*grid-template-columns: 1fr 1fr/);
});
