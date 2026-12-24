// Playgama QA ve kuralları için okey101 statik denetimleri (kaynak dosyalar taranır).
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

test('Esc tuşu kullanılmıyor; dış istek yok (yalnız SVG ad alanı)', () => {
  for (const d of kaynak) {
    const s = oku(d);
    assert.doesNotMatch(s, /Escape|keyCode\s*===?\s*27|['"]Esc['"]/, relative(KOK, d));
    const urls = (s.match(/https?:\/\/[^\s"'`)<>]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org/2000/svg'));
    assert.deepEqual(urls, [], relative(KOK, d));
    assert.doesNotMatch(s, /XMLHttpRequest|navigator\.sendBeacon|WebSocket|@import/, relative(KOK, d));
  }
});

test('ses kodla üretilmez; yalnız kayıtlı dosya çalınır', () => {
  for (const d of kaynak) assert.doesNotMatch(oku(d), /createOscillator|OscillatorNode|createBuffer\(/, relative(KOK, d));
  const sesDosyalari = readdirSync(join(KOK, 'ses')).filter((f) => /\.(ogg|mp3|wav)$/.test(f));
  assert.ok(sesDosyalari.length >= 8, 'ses dosyaları: ' + sesDosyalari.length);
  assert.ok(sesDosyalari.includes('muzik.ogg') && sesDosyalari.includes('tikla.ogg') && sesDosyalari.includes('uyari.ogg'));
});

test('varsayılan dil İngilizce; TR ve EN aynı anahtarlara sahip, kullanılan tüm anahtarlar mevcut', () => {
  assert.equal(dil.kod, 'en');
  assert.equal(t('play'), 'Play');
  assert.equal(t('rules'), 'Rules');
  dil.ayarla('tr'); assert.equal(t('play'), 'Oyna'); assert.equal(t('rules'), 'Kurallar');
  dil.ayarla('de'); assert.equal(dil.kod, 'en'); assert.equal(t('play'), 'Play');
  dil.ayarla('en');
  const en = Object.keys(SOZLUK.en).sort(), tr = Object.keys(SOZLUK.tr).sort();
  assert.deepEqual(en, tr);
  for (const k of en) assert.ok(SOZLUK.en[k].length > 0 && SOZLUK.tr[k].length > 0, k);
  for (const dl of ['ru', 'es', 'pt']) for (const k of ['ayse', 'mehmet', 'riza']) assert.ok(SOZLUK[dl][k], dl + k);
  const kullanilan = new Set();
  for (const d of kaynak.filter((x) => /\.(js|html)$/.test(x) && !x.endsWith('js/dil.js'))) {
    const s = oku(d);
    for (const m of s.matchAll(/\bt\('([a-zA-Z_0-9]+)'/g)) kullanilan.add(m[1]);
    for (const m of s.matchAll(/data-i="([a-zA-Z_0-9]+)"/g)) kullanilan.add(m[1]);
  }
  for (const k of kullanilan) {
    assert.ok(k in SOZLUK.en, 'EN sözlükte yok: ' + k);
    assert.ok(k in SOZLUK.tr, 'TR sözlükte yok: ' + k);
  }
  assert.match(main, /dil\.ayarla\(dilP === 'tr' \|\| dilP === 'en' \? dilP : \(kayit\.ayar\.dil \|\| platform\.language\)\)/);
  assert.match(platformJs, /gelistirme\(\) && \(PARAM\.get\('lang'\) \|\| PARAM\.get\('dil'\)\)/);
});

test('Playgama: bridge betiği <head>\'de ilk script; yapılandırmada game_start ve hint_pack var', () => {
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
  const govde = b.slice(b.indexOf('{') + 1).trimStart();
  assert.ok(govde.startsWith('await platform.init()'));
  const sira = ['await platform.init()', 'platform.yukle(ANAHTAR)', 'ses.ayarla(kayit.ayar.ses)', 'platform.reklamDinle(', 'platform.duraklatDinle(', 'platform.sesDinle(', 'platform.isAudioEnabled()', 'platform.yuklemeIlerleme(100)', 'platform.oyunHazir()'].map((x) => b.indexOf(x));
  assert.ok(sira.every((x) => x > 0) && sira.every((x, i) => i === 0 || x > sira[i - 1]), 'sıra bozuk: ' + sira);
  assert.equal((main.match(/platform\.yukle\(/g) || []).length, 1);
  assert.match(main, /const ANAHTAR = 'okey101\.v2'/);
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
  assert.match(main, /async function gercekOyun\(\) \{\s*\n\s*await platform\.araReklam\('game_start'\)/);
  assert.match(main, /async function elSonuModal\(\)[\s\S]*?if \(!sonOyun\) await platform\.araReklam\('hand_end'\)/);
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
});

test('ayar ve istatistik kaydı kaydedilir/yüklenir; ayar değişimleri ve oyun sonu sakla çağırır', () => {
  assert.match(main, /kayit = \{ ayar: \{ zorluk: 'normal', elSayisi: 3, ses: true, muzik: true, hizliDagitim: false, dil: null \}, istatistik: \{ oynanan: 0, kazanilan: 0 \}, ipucu: 3 \}/);
  assert.match(main, /if \(k\) kayit = \{ \.\.\.kayit, \.\.\.k, ayar: \{ \.\.\.kayit\.ayar, \.\.\.k\.ayar \}, istatistik: \{ \.\.\.kayit\.istatistik, \.\.\.k\.istatistik \} \}/);
  assert.match(main, /function ayarBagla\(\)[\s\S]*?ses\.tikla\(\); ayarCiz\(\); sakla\(\);/);
  assert.match(main, /function menuAc\(\)[\s\S]*?muzikAyarla\(kayit\.ayar\.muzik\); sakla\(\);/);
  assert.match(main, /kayit\.istatistik\.oynanan\+\+; if \(kazandi\) kayit\.istatistik\.kazanilan\+\+; sakla\(\);/);
  assert.match(main, /kayit\.ipucu \+= 3; sakla\(\)/);
  assert.match(main, /kayit\.ipucu\-\-; sakla\(\)/);
  assert.match(main, /kayit\.ayar\[k\] = k === 'elSayisi' \? Number\(v\) : \['ses', 'muzik', 'hizliDagitim'\]\.includes\(k\) \? v === 'true' : v;/);
});
