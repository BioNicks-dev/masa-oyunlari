// Ödüllü reklam yok / erken kapatma: ortak platform davranışı + 5 oyunda mesaj ve bekleme.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const KOK = new URL('../..', import.meta.url).pathname;
const OYUNLAR = ['pisti', 'batak', 'pis-yedili', 'duz-okey', 'okey101'];
const oku = (d) => readFileSync(join(KOK, d), 'utf8');

const dinleyici = {};
const on = (n, f) => { (dinleyici[n] ||= []).push(f); };
const yay = (n, v) => (dinleyici[n] || []).slice().forEach((f) => f(v));
const EV = { INTERSTITIAL_STATE_CHANGED: 'interstitial', REWARDED_STATE_CHANGED: 'rewarded', AUDIO_STATE_CHANGED: 'audio', PAUSE_STATE_CHANGED: 'pause' };
const cagri = [];
let mod = 'erken';   // 'erken' | 'odul' | 'yok'
globalThis.bridge = {
  EVENT_NAME: EV,
  async initialize() {},
  setGameLoadingProgress() {},
  storage: { async get() { return []; }, async set() {}, async flush() {} },
  platform: { id: 'sahte', language: 'tr', isAudioEnabled: true, isPaused: false, on, async sendMessage() {} },
  advertisement: {
    isInterstitialSupported: true, isRewardedSupported: true, on,
    showRewarded(y) {
      cagri.push('rewarded:' + y);
      yay(EV.REWARDED_STATE_CHANGED, 'loading');
      if (mod === 'yok') { setTimeout(() => yay(EV.REWARDED_STATE_CHANGED, 'failed'), 0); return; }
      yay(EV.REWARDED_STATE_CHANGED, 'opened');
      if (mod === 'erken') { setTimeout(() => yay(EV.REWARDED_STATE_CHANGED, 'closed'), 0); return; }
      yay(EV.REWARDED_STATE_CHANGED, 'rewarded');
      setTimeout(() => yay(EV.REWARDED_STATE_CHANGED, 'closed'), 0);
    },
    showInterstitial(y) {
      cagri.push('interstitial:' + y);
      yay(EV.INTERSTITIAL_STATE_CHANGED, 'loading');
      setTimeout(() => yay(EV.INTERSTITIAL_STATE_CHANGED, 'failed'), 0);
    },
  },
};
const { platform } = await import('../platform.js');
await platform.init();
const say = (onek) => cagri.filter((x) => x.startsWith(onek)).length;

test('erken kapatmada bekleme başlamaz, mesaj yok, ödül verilmez', async () => {
  mod = 'erken';
  const once = say('rewarded:');
  assert.equal(await platform.odulluReklam(), false);
  assert.equal(platform.odulluSonuc(), 'erken');
  assert.equal(platform.odulluBeklemeKaldi(), 0);
  assert.equal(say('rewarded:'), once + 1);
  assert.equal(await platform.odulluReklam(), false);   // hemen yeni istek çağrılabilir
  assert.equal(say('rewarded:'), once + 2);
});

test('ödül yalnız rewarded durumunda true döner', async () => {
  mod = 'odul';
  const once = say('rewarded:');
  assert.equal(await platform.odulluReklam(), true);
  assert.equal(platform.odulluSonuc(), 'tamam');
  assert.equal(platform.odulluBeklemeKaldi(), 0);
  assert.equal(say('rewarded:'), once + 1);
});

test('reklam yok: arka arkaya 17 basışta showRewarded 1 kez, 60 sn sonra yeniden çağrılabilir', async () => {
  mod = 'yok';
  const rOnce = say('rewarded:'), iOnce = say('interstitial:');
  for (let i = 0; i < 17; i++) assert.equal(await platform.odulluReklam(), false);
  assert.equal(say('rewarded:'), rOnce + 1, '17 basışta tek showRewarded');
  assert.equal(platform.odulluSonuc(), 'yok');
  assert.ok(platform.odulluBeklemeKaldi() > 59000 && platform.odulluBeklemeKaldi() <= 60000);

  // Bekleme sırasında geçiş reklamı değişmeden çalışır.
  assert.equal(await platform.araReklam('hand_end'), false);
  assert.equal(say('interstitial:'), iOnce + 1);

  // 60 saniye dolunca yeni ödüllü istek gider.
  const gercekSimdi = Date.now;
  try {
    const t0 = gercekSimdi();
    Date.now = () => t0 + 60001;
    assert.equal(await platform.odulluReklam(), false);
  } finally { Date.now = gercekSimdi; }
  assert.equal(say('rewarded:'), rOnce + 2);
});

test('5 oyunda reklam yok mesajı dil.js içinde TR/EN ve mesaj şeridinde kullanılıyor', () => {
  for (const oyun of OYUNLAR) {
    const dil = oku(`${oyun}/js/dil.js`);
    assert.ok(dil.includes('Şu an reklam yok. Biraz sonra yeniden dene.'), oyun + ': TR metin');
    assert.ok(dil.includes('No ad available right now. Try again later.'), oyun + ': EN metin');
    assert.ok(dil.includes('reklamYok'), oyun + ': anahtar');
    const main = oku(`${oyun}/js/main.js`);
    assert.match(main, /platform\.odulluSonuc\(\) === 'yok'/, oyun + ': reklam yok ayrımı');
    assert.match(main, /platform\.odulluBeklemeKaldi\(\)/, oyun + ': bekleme süresi');
    assert.match(main, /function reklamYokGoster\(\)/, oyun + ': reklam yok göstericisi');
    assert.match(main, /(?:t\('reklamYok'\)|L\('reklamYok'\))/, oyun + ': mesaj şeridi');
  }
});

function seritDuzeneği(oyun) {
  const main = oku(`${oyun}/js/main.js`);
  const bildirim = main.split('\n').find((x) => x.includes('let ') && x.includes('reklamYokZaman'));
  const fnBas = main.search(/function (seritYaz|seritYenile)\(/);
  const relBas = main.indexOf('function reklamYokGoster()');
  let derinlik = 0, fnSon = relBas;
  for (let i = main.indexOf('{', relBas); i < main.length; i++) {
    if (main[i] === '{') derinlik++;
    else if (main[i] === '}' && --derinlik === 0) { fnSon = i + 1; break; }
  }
  const kod = `${bildirim}
${main.slice(fnBas, fnSon)}
globalThis.__api = {
  seritYaz: typeof seritYaz === 'function' ? seritYaz : null,
  seritK: typeof seritK === 'function' ? seritK : null,
  reklamYokGoster,
  durum: () => ({ metin: $('#siraSerit').textContent, anahtar: typeof seritAnahtar === 'undefined' ? undefined : seritAnahtar }),
};`;
  let simdi = 1000000;
  const zamanlayicilar = [];
  const serit = { textContent: '' };
  const ceviri = (k, ...a) => (k === 'reklamYok' ? 'REKLAM YOK' : a.length ? `${k}:${a.join('|')}` : k);
  const ctx = vm.createContext({
    $: (s) => { if (s === '#siraSerit') return serit; throw new Error('beklenmeyen seçici: ' + s); },
    t: ceviri, L: ceviri,
    setTimeout: (fn, ms) => { zamanlayicilar.push({ fn, at: simdi + ms }); return zamanlayicilar.length; },
    Date: { now: () => simdi },
  });
  vm.runInContext(kod, ctx);
  const api = ctx.__api;
  const yaz = (m) => (api.seritYaz ? api.seritYaz(m) : api.seritK(m));
  const ilerlet = (ms) => {
    simdi += ms;
    for (let calisti = true; calisti;) {
      calisti = false;
      for (const z of zamanlayicilar) {
        if (!z.calisti && z.at <= simdi) { z.calisti = true; z.fn(); calisti = true; }
      }
    }
  };
  return { api, yaz, ilerlet, durum: () => api.durum() };
}

for (const oyun of OYUNLAR) {
  test(`${oyun}: reklam yok mesajı silinince önceki şerit yazısı (ve anahtar) geri gelir`, () => {
    const d = seritDuzeneği(oyun);
    d.yaz('Sıra sende');
    d.api.reklamYokGoster();
    assert.equal(d.durum().metin, 'REKLAM YOK', 'mesaj görünmeli');
    d.ilerlet(2500);
    assert.equal(d.durum().metin, 'Sıra sende', 'önceki yazı geri gelmeli');
    if (d.durum().anahtar !== undefined) assert.deepEqual([...d.durum().anahtar], ['Sıra sende']);
  });

  test(`${oyun}: mesaj görünürken yeni yazı gelirse 2,5 sn sonra yeni yazı gösterilir`, () => {
    const d = seritDuzeneği(oyun);
    d.yaz('Önceki yazı');
    d.api.reklamYokGoster();
    d.yaz('Yeni yazı');
    assert.equal(d.durum().metin, 'REKLAM YOK', 'mesaj süresince mesaj kalmalı');
    d.ilerlet(2500);
    assert.equal(d.durum().metin, 'Yeni yazı');
    if (d.durum().anahtar !== undefined) assert.deepEqual([...d.durum().anahtar], ['Yeni yazı']);
  });

  test(`${oyun}: mesaj görünürken ikinci başarısızlıkta saklanan yazı reklam yok metni olmaz`, () => {
    const d = seritDuzeneği(oyun);
    d.yaz('Önceki yazı');
    d.api.reklamYokGoster();
    d.api.reklamYokGoster();
    d.ilerlet(2500);
    assert.equal(d.durum().metin, 'Önceki yazı');
    assert.notEqual(d.durum().metin, 'REKLAM YOK');
    if (d.durum().anahtar !== undefined) assert.deepEqual([...d.durum().anahtar], ['Önceki yazı']);
  });
}
