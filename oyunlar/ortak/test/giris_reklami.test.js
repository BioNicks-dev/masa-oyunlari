// Oyun girişi ara reklamı: 5 oyunda Oyna -> platform.araReklam('game_start') -> masa.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const KOK = new URL('../..', import.meta.url).pathname;
const OYUNLAR = ['pisti', 'batak', 'pis-yedili', 'duz-okey', 'okey101'];
const oku = (d) => readFileSync(join(KOK, d), 'utf8');
const satirBul = (m, i) => m.slice(m.lastIndexOf('\n', i) + 1, m.indexOf('\n', i));

const OGRETICI_KONTROLU = {
  pisti: 'if (!ogrAtla && !(await og.gorulduMu()))',
  batak: 'const goster = ogr || !kayit.ogrGoruldu;',
  'pis-yedili': 'if (!(await ogr.gorulduMu()))',
  'duz-okey': "if (!HIZLI && PARAM.get('ogretici') !== '0' && !(await og.gorulduMu()))",
  okey101: "if (!HIZLI && PARAM.get('ogretici') !== '0' && !(await og.gorulduMu()))",
};
const OGRETICI_SONRASI = {
  pisti: /if \(oyundan\) oyunBaslat\(true\)/,
  batak: /setTimeout\(\(\) => oyunBaslat\(false\), 0\)/,
  'pis-yedili': /if \(!\(await ogr\.gorulduMu\(\)\)\) \{ await ogrCalis\(id\); if \(id !== oyunId\) return; \}\s*\n\s*await platform\.araReklam\('game_start'\)/,
  'duz-okey': /if \(sonrasiOyun\) await gercekOyun\(\)/,
  okey101: /if \(sonrasiOyun\) await gercekOyun\(\)/,
};

for (const oyun of OYUNLAR) {
  test(`${oyun}: Oyna -> araReklam('game_start') -> masa; öğreticiden önce reklam istenmez`, () => {
    const m = oku(`${oyun}/js/main.js`);
    assert.match(m, /\$\('#bOyna'\)\.onclick = .*oyunBaslat\(/);
    assert.equal((m.match(/platform\.araReklam\('game_start'\)/g) || []).length, 1);
    const i = m.indexOf("platform.araReklam('game_start')");
    const satir = satirBul(m, i);
    assert.match(satir, /^\s*(?:if \(!goster\) )?await platform\.araReklam\('game_start'\);/, oyun + ': await edilmeli');
    assert.doesNotMatch(satir, /if \([^)]*araReklam|araReklam\([^)]*\)\s*\)/, oyun + ': reklam sonucuna göre akış kesilmemeli');
    // Öğretici kontrolü reklamdan önce; öğretici bitince oyun (ve reklam) gelir.
    assert.ok(m.indexOf(OGRETICI_KONTROLU[oyun]) >= 0 && m.indexOf(OGRETICI_KONTROLU[oyun]) < i, oyun + ': öğretici kontrolü önce olmalı');
    assert.match(m, OGRETICI_SONRASI[oyun], oyun + ': öğretici sonrası oyun');
    // Masa, reklam await'inden sonra açılır (reddedilse de akış devam eder).
    const fnBas = m.lastIndexOf('async function', i);
    const fnSon = m.indexOf('\n}', i);
    const fn = m.slice(fnBas, fnSon);
    const ad = fn.indexOf("await platform.araReklam('game_start');");
    const masa = fn.indexOf("ekran('masa')");
    assert.ok(ad >= 0 && masa > ad, oyun + ': masa reklamdan sonra açılmalı');
    // Reklam açıkken ses/müzik susar (ortak davranış).
    assert.match(m, /platform\.reklamDinle\(\(acik\) => muzikDuraklat\('reklam', acik\)\)/);
  });

  test(`${oyun}: yapılandırmada game_start yerleşimi var`, () => {
    const cfg = JSON.parse(oku(`${oyun}/playgama-bridge-config.json`));
    const kimlikler = cfg.advertisement.interstitial.placements.map((p) => p.id);
    assert.ok(kimlikler.includes('game_start'), oyun + ': game_start yok');
  });
}

test('Pişti: mevcut hand_end / game_end / back_to_menu çağrıları aynen durur', () => {
  const m = oku('pisti/js/main.js');
  for (const id of ['hand_end', 'game_end', 'back_to_menu', 'game_start']) assert.ok(m.includes(`platform.araReklam('${id}')`), id);
});

test('platform.araReklam: game_start isteği açıkken akış bekler, kapanınca döner; reddedilirse false döner', async () => {
  const dinleyici = {};
  const on = (n, f) => { (dinleyici[n] ||= []).push(f); };
  const yay = (n, v) => (dinleyici[n] || []).slice().forEach((f) => f(v));
  const cagri = []; let mod = 'manuel';
  const EV = { INTERSTITIAL_STATE_CHANGED: 'interstitial', REWARDED_STATE_CHANGED: 'rewarded', AUDIO_STATE_CHANGED: 'audio', PAUSE_STATE_CHANGED: 'pause' };
  globalThis.bridge = {
    EVENT_NAME: EV,
    async initialize() {},
    setGameLoadingProgress() {},
    storage: { async get() { return []; }, async set() {}, async flush() {} },
    platform: { id: 'sahte', language: 'tr', isAudioEnabled: true, isPaused: false, on, async sendMessage() {} },
    advertisement: {
      isInterstitialSupported: true, isRewardedSupported: true, on,
      showInterstitial(y) {
        cagri.push(y);
        yay(EV.INTERSTITIAL_STATE_CHANGED, 'loading');
        if (mod === 'hata') { setTimeout(() => yay(EV.INTERSTITIAL_STATE_CHANGED, 'failed'), 0); return; }
        yay(EV.INTERSTITIAL_STATE_CHANGED, 'opened');
        if (mod === 'hemen') setTimeout(() => yay(EV.INTERSTITIAL_STATE_CHANGED, 'closed'), 0);
      },
    },
  };
  const { platform } = await import('../platform.js');
  await platform.init();
  assert.equal(platform.duraklatildi(), false);

  const gorulen = []; platform.reklamDinle((a) => gorulen.push(a));

  // Reklam yoksa (failed) beklemeden false döner.
  mod = 'hata';
  assert.equal(await platform.araReklam('game_start'), false);
  assert.equal(cagri.at(-1), 'game_start');
  assert.equal(platform.duraklatildi(), false);

  // Reklam açık: devamBekle bekler, müzik dinleyicisi true/false alır, kapanınca true döner.
  mod = 'manuel'; gorulen.length = 0;
  const istek = platform.araReklam('game_start');
  assert.equal(cagri.at(-1), 'game_start');
  assert.equal(platform.duraklatildi(), true);
  let gecti = false;
  const bekleme = platform.devamBekle().then(() => { gecti = true; });
  await new Promise((r) => setTimeout(r, 130));
  assert.equal(gecti, false, 'reklam açıkken akış beklemeli');
  yay(EV.INTERSTITIAL_STATE_CHANGED, 'closed');
  assert.equal(await istek, true);
  await bekleme;
  assert.equal(gecti, true);
  assert.deepEqual(gorulen, [true, false]);
  assert.equal(platform.duraklatildi(), false);

  // Hemen kapanan reklam da true döner.
  mod = 'hemen';
  assert.equal(await platform.araReklam('game_start'), true);
});
