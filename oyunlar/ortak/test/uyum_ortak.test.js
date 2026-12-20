// 5 oyun klasörü için ortak Playgama Bridge uyum denetimi (statik). Çalıştır: node --test ortak/test/uyum_ortak.test.js
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const KOK = new URL('../..', import.meta.url).pathname;
const OYUNLAR = { pisti: 'Pisti', batak: 'Batak', 'pis-yedili': 'Pis Yedili', 'duz-okey': 'Okey', okey101: '101 Okey' };
const oku = (d) => readFileSync(d, 'utf8');
function dosyalar(dizin, cikti = []) {
  for (const ad of readdirSync(dizin)) {
    if (ad === 'test' || ad === 'node_modules' || ad.endsWith('.png')) continue;
    const y = join(dizin, ad);
    if (statSync(y).isDirectory()) dosyalar(y, cikti); else cikti.push(y);
  }
  return cikti;
}

for (const [oyun, baslik] of Object.entries(OYUNLAR)) {
  const d = join(KOK, oyun);
  test(`${oyun}: bridge betiği <head>'de ilk script, config yanında, başlık "${baslik}"`, () => {
    const h = oku(join(d, 'index.html'));
    const bas = h.slice(h.indexOf('<head>'), h.indexOf('</head>'));
    assert.equal(bas.match(/<script\b[^>]*>/)[0], '<script src="playgama-bridge.js">');
    assert.match(h, new RegExp(`<title>${baslik}</title>`));
    assert.ok(existsSync(join(d, 'playgama-bridge-config.json')));
    JSON.parse(oku(join(d, 'playgama-bridge-config.json')));
  });
  test(`${oyun}: js/platform.js ve playgama-bridge.js ortak kaynakla aynı (senkron)`, () => {
    assert.equal(oku(join(d, 'js/platform.js')), oku(join(KOK, 'ortak/platform.js')));
    assert.equal(oku(join(d, 'playgama-bridge.js')), oku(join(KOK, 'ortak/bridge/playgama-bridge.js')));
  });
  test(`${oyun}: tarayıcı depoları / çerez / ses sentezi / dış adres yok (Bridge SDK dosyası hariç)`, () => {
    for (const f of dosyalar(d).filter((x) => /\.(js|html|css|json)$/.test(x) && !x.endsWith('playgama-bridge.js'))) {
      const s = oku(f);
      assert.doesNotMatch(s, /localStorage|sessionStorage|indexedDB|document\.cookie|createOscillator/i, f);
      const dis = (s.match(/https?:\/\/[^\s"'`)<>]+/g) || []).filter((u) => !u.startsWith('http://www.w3.org/2000/svg'));
      assert.deepEqual(dis, [], f);
    }
  });
  test(`${oyun}: açılışta önce platform.init, sonra yükleme, en sonda game_ready; ses/duraklatma olayları bağlı`, () => {
    const m = oku(join(d, 'js/main.js'));
    const b = m.slice(m.indexOf('async function basla()'));
    const sira = ['await platform.init()', 'platform.yukle(ANAHTAR)', 'platform.reklamDinle(', 'platform.duraklatDinle(', 'platform.sesDinle(', 'platform.isAudioEnabled()', 'platform.yuklemeIlerleme(100)', 'platform.oyunHazir()'].map((x) => b.indexOf(x));
    assert.ok(sira.every((x) => x > 0) && sira.every((x, i) => i === 0 || x > sira[i - 1]), 'sıra: ' + sira);
  });
}
test('platform.js: Bridge olay adları ve yalnız bridge.storage', () => {
  const s = oku(join(KOK, 'ortak/platform.js'));
  for (const e of ['PAUSE_STATE_CHANGED', 'AUDIO_STATE_CHANGED', 'INTERSTITIAL_STATE_CHANGED', 'REWARDED_STATE_CHANGED']) assert.match(s, new RegExp(e));
  assert.match(s, /B\.storage\.get\(anahtarlar\)/);
  assert.match(s, /B\.storage\.set\(anahtarlar, degerler\)/);
  assert.match(s, /sendMessage\('game_ready'\)/);
});

// ---- Ortak yazı tipi (Rubik), tek ses motoru, tek müzik parçası ----
for (const oyun of Object.keys(OYUNLAR)) {
  const d = join(KOK, oyun);
  test(`${oyun}: ortak.css bağlı (son stil), Rubik dosyaları yerel ve ortak/font ile aynı, tema Rubik kullanır`, () => {
    const h = oku(join(d, 'index.html'));
    const css = [...h.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map((m) => m[1]);
    assert.equal(css[css.length - 1], 'ortak.css');
    assert.equal(oku(join(d, 'ortak.css')), oku(join(KOK, 'ortak/ortak.css')));
    for (const f of readdirSync(join(KOK, 'ortak/font')).filter((x) => x.endsWith('.woff2'))) assert.ok(readFileSync(join(d, 'font', f)).equals(readFileSync(join(KOK, 'ortak/font', f))), f);
    assert.ok(existsSync(join(d, 'font/OFL.txt')));
    assert.match(oku(join(d, 'tema.css')), /--yazi-tipi: "Rubik"/);
  });
  test(`${oyun}: js/ses.js ortak/ses.js ile aynı; müzik tek parça (muzik.ogg), eski muzik_1/2 yok; ses dosyaları ortak/ses ile aynı`, () => {
    assert.equal(oku(join(d, 'js/ses.js')), oku(join(KOK, 'ortak/ses.js')));
    const a = readdirSync(join(d, 'ses')).sort(), b = readdirSync(join(KOK, 'ortak/ses')).filter((f) => f.endsWith('.ogg')).sort();
    assert.deepEqual(a, b); assert.ok(a.includes('muzik.ogg') && a.includes('zar.ogg') && !a.some((f) => /^muzik_\d/.test(f)));
    for (const f of a) assert.ok(readFileSync(join(d, 'ses', f)).equals(readFileSync(join(KOK, 'ortak/ses', f))), f);
  });
}
test('ses.js: müzik seviyesi ~0.32, lowpass ~5000 Hz, yavaş açılma, tek kaynak koruması', () => {
  const s = oku(join(KOK, 'ortak/ses.js'));
  assert.match(s, /MUZIK_SEVIYE = 0\.32/); assert.match(s, /MUZIK_LOWPASS = 5000/); assert.match(s, /MUZIK_ACILIS = 3/);
  assert.match(s, /type = 'lowpass'/); assert.match(s, /muzik\.kaynak\) return false/);
});
test('her ses dosyası SES_LISANS.md içinde anılır; müzik 45 sn üzeri değil mi kontrolü: dosya boyutu makul (<1 MB)', () => {
  const lis = oku(join(KOK, 'ortak/SES_LISANS.md'));
  for (const f of readdirSync(join(KOK, 'ortak/ses')).filter((x) => x.endsWith('.ogg'))) { assert.ok(lis.includes(f), f); assert.ok(statSync(join(KOK, 'ortak/ses', f)).size < 1e6, f); }
});
test('ses: efekt başına seviye desteği var; okey seçim tıkı yumuşak, uyarı ayrı ve kısık', () => {
  const s = oku(join(KOK, 'ortak/ses.js'));
  assert.match(s, /seviyeler/);
  assert.match(s, /g\.gain\.value = ayar\?\.seviyeler\?\.\[ad\] \?\? 1/);
  for (const p of ['okey-motoru/okey_ses.js', 'duz-okey/js/okey_ses.js', 'okey101/js/okey_ses.js']) {
    const k = oku(join(KOK, p));
    assert.match(k, /tikla: 'tikla\.ogg'/, p);
    assert.match(k, /uyari: 'uyari\.ogg'/, p);
    assert.match(k, /seviyeler: \{ uyari: UYARI_SEVIYE \}/, p);
    assert.match(k, /UYARI_SEVIYE = 0\.\d+/, p);
    assert.match(k, /uyari: \(\) => efektCal\('uyari'\)/, p);
  }
  for (const oyun of Object.keys(OYUNLAR)) {
    const sesAdi = readdirSync(join(KOK, oyun, 'js')).find((f) => /_ses\.js$/.test(f));
    const k = oku(join(KOK, oyun, 'js', sesAdi));
    assert.match(k, /tikla: 'tikla\.ogg'/, oyun + ' tık eşlemesi');
  }
  const lis = oku(join(KOK, 'ortak/SES_LISANS.md'));
  assert.match(lis, /tikla\.ogg\s*\|\s*click_002\.ogg/);
  assert.match(lis, /uyari\.ogg\s*\|\s*error_008\.ogg/);
  assert.ok(existsSync(join(KOK, 'ortak/ses/uyari.ogg')));
});

test('ses: uyari.ogg yalnız geçersiz hamlede çalınır (ceza/geçerli seçim/el alma değil)', () => {
  const cagrilar = [];
  for (const oyun of Object.keys(OYUNLAR)) {
    for (const f of dosyalar(join(KOK, oyun)).filter((x) => x.endsWith('.js') && !x.endsWith('/ses.js') && !x.endsWith('/platform.js'))) {
      const satirlar = oku(f).split('\n');
      satirlar.forEach((satir, i) => { if (/ses\.uyari\s*\(/.test(satir)) cagrilar.push({ oyun, f, satir, no: i + 1 }); });
    }
  }
  assert.ok(cagrilar.length > 0, 'geçersiz hamle çağrısı bulunmalı');
  for (const c of cagrilar) {
    assert.ok(['duz-okey', 'okey101'].includes(c.oyun), `beklenmeyen oyunda uyari: ${c.oyun} ${c.f}:${c.no}`);
    assert.match(c.satir, /r\.hata|!EG\.izinliAtis|!atikKullanilabilir/, `${c.oyun}:${c.no} geçersiz hamle değil`);   // 101: kullanılamayacak atığı almaya çalışmak = geçersiz hamle (20 Ara)
    assert.doesNotMatch(c.satir, /ceza/i, `${c.oyun}:${c.no} ceza olayında uyari çalıyor`);
  }
  for (const oyun of ['pisti', 'batak', 'pis-yedili']) {
    assert.doesNotMatch(oku(join(KOK, oyun, 'js/main.js')), /ses\.uyari\s*\(/, oyun);
  }
  assert.doesNotMatch(oku(join(KOK, 'okey101/js/main.js')), /if\s*\(olay\.ceza\)[^\n]*ses\.uyari/, 'okey101 ceza');
  for (const p of ['okey-motoru/okey_ses.js', 'duz-okey/js/okey_ses.js', 'okey101/js/okey_ses.js']) {
    assert.match(oku(join(KOK, p)), /per: \(\) => efektCal\('per'\)/, p);
  }
});

test('ortak/font: OFL lisansı ve yalnız latin/latin-ext/cyrillic 500/700/800 woff2', () => {
  const l = readdirSync(join(KOK, 'ortak/font')).filter((x) => x.endsWith('.woff2')).sort();
  assert.equal(l.length, 9); assert.match(oku(join(KOK, 'ortak/font/OFL.txt')), /SIL OPEN FONT LICENSE Version 1\.1/i);
});
