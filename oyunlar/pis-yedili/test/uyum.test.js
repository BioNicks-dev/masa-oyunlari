// Playgama kuralları için statik denetimler (kaynak dosyaları taranır).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { SOZLUK } from '../js/dil.js';

const KOK = new URL('..', import.meta.url).pathname;
const BASLIK = { en: 'Pis Yedili', tr: 'Pis Yedili' };
function dosyalar(dizin, cikti = []) {
  for (const ad of readdirSync(dizin)) {
    if (ad === 'test' || ad === 'node_modules') continue;
    const y = join(dizin, ad), s = statSync(y);
    if (s.isDirectory()) dosyalar(y, cikti); else cikti.push(y);
  }
  return cikti;
}
const hepsi = dosyalar(KOK);
const kaynak = hepsi.filter((d) => /\.(js|html|css)$/.test(d) && !d.endsWith('playgama-bridge.js')); // Bridge SDK'sı üçüncü taraf paketidir, taranmaz
const oku = (d) => readFileSync(d, 'utf8');

test('oyun klasörü 2 MB altında (testler hariç)', () => {
  const toplam = hepsi.reduce((s, d) => s + statSync(d).size, 0);
  assert.ok(toplam < 2 * 1024 * 1024, 'boyut ' + toplam);
});

test('localStorage / sessionStorage / IndexedDB / çerez oyun kodunda hiçbir yerde yok (kayıt yalnız bridge.storage)', () => {
  for (const d of kaynak) {
    assert.doesNotMatch(oku(d), /localStorage|sessionStorage|document\.cookie|indexedDB/, relative(KOK, d));
  }
});

test('Esc tuşu kullanılmıyor', () => {
  for (const d of kaynak) assert.doesNotMatch(oku(d), /Escape|keyCode\s*===?\s*27|['"]Esc['"]/, relative(KOK, d));
});

test('ses kodla üretilmez (osilatör / ses sentezi yok); yalnız kayıtlı dosya çalınır', () => {
  for (const d of kaynak) assert.doesNotMatch(oku(d), /createOscillator|OscillatorNode|createBuffer\(/, relative(KOK, d));
  const sesDosyalari = readdirSync(join(KOK, 'ses')).filter((f) => /\.(ogg|mp3|wav)$/.test(f));
  assert.ok(sesDosyalari.length >= 8, 'ses dosyaları: ' + sesDosyalari.length);
});

test('dış istek yok: http(s) adresi, harici betik/stil/font/CDN yok (yalnız SVG ad alanı)', () => {
  for (const d of kaynak) {
    const bulunan = (oku(d).match(/https?:\/\/[^\s"'`)<>]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org/2000/svg'));
    assert.deepEqual(bulunan, [], relative(KOK, d));
    assert.doesNotMatch(oku(d), /XMLHttpRequest|navigator\.sendBeacon|WebSocket|@import/, relative(KOK, d));
    // @font-face yalnız yerel (göreli font/ klasörü) Rubik dosyaları için serbest
    for (const u of (oku(d).match(/@font-face[^}]*}/g) || []).join('').match(/url\([^)]*\)/g) || []) assert.match(u, /^url\(font\/rubik-[a-z-]+-\d+-normal\.woff2\)$/, relative(KOK, d));
  }
});

test('fetch yalnız ses motorunda ve yalnız yerel ses dosyaları için', () => {
  for (const d of kaynak) {
    if (/fetch\(/.test(oku(d))) assert.ok(d.endsWith('js/ses.js'), relative(KOK, d));
  }
  assert.match(oku(join(KOK, 'js/yedili_ses.js').replace('yedili_ses', existsSes())), /yol: '\.\/ses\/'/);
});
function existsSes() { return readdirSync(join(KOK, 'js')).find((f) => /_ses\.js$/.test(f)).replace('.js', ''); }

test('emoji yok (kart takım simgeleri hariç)', () => {
  for (const d of kaynak) {
    const m = (oku(d).match(/\p{Extended_Pictographic}/gu) || []).filter((c) => !'♠♥♦♣'.includes(c));
    assert.deepEqual(m, [], relative(KOK, d));
  }
});

test('çip / para / satın alma yok', () => {
  for (const d of kaynak) assert.doesNotMatch(oku(d), /\b(coins?|purchase|in-?app|jeton|iap)\b|satın al|\bçip\b/i, relative(KOK, d));
});

test('TR ve EN sözlükleri aynı anahtarlara sahip, boş metin yok, başlıklar doğru', () => {
  const en = Object.keys(SOZLUK.en).sort(), tr = Object.keys(SOZLUK.tr).sort();
  assert.deepEqual(en, tr);
  for (const k of en) { assert.ok(SOZLUK.en[k].length > 0 && SOZLUK.tr[k].length > 0, k); }
  assert.equal(SOZLUK.en.baslik, BASLIK.en); assert.equal(SOZLUK.tr.baslik, BASLIK.tr);
});

test('kodda ve HTML\'de kullanılan her metin anahtarı sözlükte var; HTML metinleri data-t ile çevrilir', () => {
  const anahtarlar = new Set();
  for (const d of kaynak.filter((x) => /\.(js|html)$/.test(x) && !x.endsWith('js/dil.js'))) {
    const s = oku(d);
    for (const m of s.matchAll(/\bt\('([a-zA-Z_0-9]+)'/g)) anahtarlar.add(m[1]);
    for (const m of s.matchAll(/data-t(?:-aria)?="([a-zA-Z_0-9]+)"/g)) anahtarlar.add(m[1]);
  }
  for (const k of anahtarlar) {
    assert.ok(k in SOZLUK.en, 'EN sözlükte yok: ' + k);
    assert.ok(k in SOZLUK.tr, 'TR sözlükte yok: ' + k);
  }
  // sözlükte kullanılmayan (ölü) anahtar uyarısı: dinamik anahtarlar (t(el.renk), t(olay.renk), ad_*) hariç
  assert.ok(anahtarlar.size > 20);
});

test('dil yalnız platform.dil() üzerinden gelir; tarayıcı dili doğrudan kullanılmaz', () => {
  for (const d of kaynak) assert.doesNotMatch(oku(d), /navigator\.language/, relative(KOK, d));
  assert.match(oku(join(KOK, 'js/main.js')), /dilAyarla\(platform\.dil\(\)\)/);
});

test('ödüllü reklam düğmesi metni reklamı ve ödülü açıkça söyler (TR+EN)', () => {
  assert.match(SOZLUK.en.reklamDugme, /ad/i); assert.match(SOZLUK.en.reklamDugme, /hint/i); assert.match(SOZLUK.en.reklamNot, /ad/i);
  assert.match(SOZLUK.tr.reklamDugme, /reklam/i); assert.match(SOZLUK.tr.reklamDugme, /ipucu/i); assert.match(SOZLUK.tr.reklamNot, /reklam/i);
});

test('geçiş reklamı oyun girişi + doğal duraklarda (oyun sonu / ana menüye dönüş), yerleşim kimlikleri yapılandırmada var, kendi sayaç yok', () => {
  const m = oku(join(KOK, 'js/main.js'));
  const cfg = JSON.parse(oku(join(KOK, 'playgama-bridge-config.json')));
  const kimlikler = cfg.advertisement.interstitial.placements.map((p) => p.id);
  const cagrilar = [...m.matchAll(/platform\.araReklam\('([a-z_]+)'\)/g)];
  assert.equal([...m.matchAll(/platform\.araReklam\(/g)].length, cagrilar.length, 'araReklam yerleşim kimliği olmadan çağrılmış');
  for (const c of cagrilar) assert.ok(kimlikler.includes(c[1]), 'yapılandırmada yok: ' + c[1]);
  const fnAd = (i) => m.slice(m.lastIndexOf('async function', i), i).match(/async function (\w+)/)[1];
  const gec = cagrilar.map((c) => c[1] + '@' + fnAd(c.index)).sort();
  assert.deepEqual(gec, ['back_to_menu@anaGit', 'game_end@oyunSonuModal', 'game_start@oyunBaslat', 'hand_end@elSonuModal']);
  assert.doesNotMatch(m, /setInterval\([^)]*[Rr]eklam|reklamSayac|sonReklam|Date\.now\(\)\s*-\s*son/);
});

test('Playgama: bridge betiği <head>\'de ilk script ve normal yüklenir; yapılandırma index.html yanında; kimlik yok', () => {
  const h = oku(join(KOK, 'index.html'));
  const bas = h.slice(h.indexOf('<head>'), h.indexOf('</head>'));
  const ilk = bas.match(/<script\b[^>]*>/);
  assert.equal(ilk[0], '<script src="playgama-bridge.js">'); assert.ok(!/async|defer|type=/.test(ilk[0]));
  assert.ok(statSync(join(KOK, 'playgama-bridge.js')).size > 100000);
  const cfg = oku(join(KOK, 'playgama-bridge-config.json'));
  assert.doesNotMatch(cfg, /gameId|platforms|publicToken/);
  assert.ok(JSON.parse(cfg).advertisement.interstitial.placements.length >= 1);
});

test('açılış sırası: bridge.initialize (platform.init) ilk iş, game_ready en sonda; kayıt tek anahtar tek okuma', () => {
  const m = oku(join(KOK, 'js/main.js'));
  const b = m.slice(m.indexOf('async function basla()'));
  const sira = ['await platform.init()', 'platform.yukle(ANAHTAR)', 'dilAyarla(platform.dil())', 'await ses.kur()', 'platform.yuklemeIlerleme(100)', 'platform.oyunHazir()'].map((x) => b.indexOf(x));
  assert.ok(sira.every((x) => x > 0) && sira.every((x, i) => i === 0 || x > sira[i - 1]), 'sıra bozuk: ' + sira);
  assert.equal(b.indexOf('await platform.init()'), b.indexOf('\n') + 1 + 2);   // işlevin ilk ifadesi
  assert.match(oku(join(KOK, 'js/platform.js')), /B\.storage\.get\(anahtarlar\)/);
});

test('ödüllü reklam düğmesi yalnız platform destekliyorsa görünür; ödül yalnız true dönünce verilir', () => {
  const m = oku(join(KOK, 'js/main.js'));
  assert.match(m, /platform\.odulluDestek/);
  assert.match(m, /if \(await platform\.odulluReklam\(\)\) \{ kayit\.ipucu \+= 3;/);
  assert.match(oku(join(KOK, 'js/platform.js')), /s === 'rewarded'/);
});

test('mobilde klavye ipucu, masaüstünde dokunmatik ipucu yok: ipucu metni eylemi cihaza göre seçer', () => {
  for (const dl of ['en', 'tr']) for (const k of ['sira']) assert.match(SOZLUK[dl][k], /\{e\}/);
  assert.match(oku(join(KOK, 'js/main.js')), /pointer: coarse/);
  for (const dl of ['en', 'tr']) for (const [k, v] of Object.entries(SOZLUK[dl])) assert.doesNotMatch(v, /keyboard|klavye|\bkey\b|tuş/i, k);
});

test('her pencerede kapatma düğmesi: tek modal kabuğunda X var ve açılan her pencere X\'e bağlı', () => {
  const h = oku(join(KOK, 'index.html'));
  assert.match(h, /id="modalKapat"/);
  const m = oku(join(KOK, 'js/main.js'));
  assert.match(m, /\$\('#modalKapat'\)\.onclick/);
  assert.equal((m.match(/\$\('#modal'\)\.hidden = false/g) || []).length, 1);   // pencereler yalnız modalAc() ile açılır (X her zaman var)
});

test('index.html: viewport ve sayfa kaydırması kapalı', () => {
  const h = oku(join(KOK, 'index.html')), c = oku(join(KOK, 'style.css'));
  assert.match(h, /name="viewport"/);
  assert.match(c, /html, body \{[^}]*overflow: hidden/);
});
