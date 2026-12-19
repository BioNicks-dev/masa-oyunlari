// TEST DÜZENEĞİ (oyuna girmez): gerçek Bridge'in yerine geçen sahte `bridge`. Playwright, sayfa isteğini bu dosyayla karşılar.
// Reklam/duraklatma/ses olaylarını denetlemek için: Bridge mock platformunda reklam desteklenmez, bu yüzden bu sahte gerekir.
(() => {
  const dinleyici = {}; const cagri = []; const t0 = performance.now();
  const kayit = (ad, ...a) => cagri.push({ ad, a, t: Math.round(performance.now() - t0), ekran: !!document.querySelector('.ekran.acik') });
  const on = (n, f) => { (dinleyici[n] ||= []).push(f); };
  const yay = (n, v) => (dinleyici[n] || []).slice().forEach((f) => f(v));
  const EVENT_NAME = { INTERSTITIAL_STATE_CHANGED: 'interstitial_state_changed', REWARDED_STATE_CHANGED: 'rewarded_state_changed', AUDIO_STATE_CHANGED: 'audio_state_changed', PAUSE_STATE_CHANGED: 'pause_state_changed' };
  const S = { dil: 'tr', ses: true, duraklat: false, adMs: 600, minGecikmeMs: 0, sonReklam: -1e9, odul: 'izle', destek: true, odulDestek: true, depo: {}, adBitirme: true };
  try { S.depo = JSON.parse(localStorage.getItem('__sahte_depo') || '{}'); } catch (e) { /* yoksay */ }
  Object.assign(S, window.__sahteAyar || {});   // Playwright add_init_script ile başlangıç ayarı (ör. ses kapalı başlasın)
  const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
  const bridge = {
    version: 'sahte', EVENT_NAME,
    async initialize() { kayit('initialize'); await bekle(150); kayit('initialize:bitti'); },
    setGameLoadingProgress(n) { kayit('progress', n); },
    platform: {
      id: 'sahte', get language() { return S.dil; }, get isAudioEnabled() { return S.ses; }, get isPaused() { return S.duraklat; },
      on, off() {}, async sendMessage(m) { kayit('sendMessage', m); },
    },
    storage: {
      async get(k) { kayit('storage.get', k); return k.map((x) => (x in S.depo ? S.depo[x] : null)); },
      async set(k, v) { kayit('storage.set', k, v); k.forEach((x, i) => { S.depo[x] = v[i]; }); localStorage.setItem('__sahte_depo', JSON.stringify(S.depo)); },
      async flush() { kayit('storage.flush'); },
    },
    advertisement: {
      get isInterstitialSupported() { return S.destek; }, get isRewardedSupported() { return S.odulDestek; },
      on, off() {},
      showInterstitial(p) {
        kayit('showInterstitial', p); yay(EVENT_NAME.INTERSTITIAL_STATE_CHANGED, 'loading');
        const simdi = performance.now();
        if (simdi - S.sonReklam < S.minGecikmeMs) { setTimeout(() => yay(EVENT_NAME.INTERSTITIAL_STATE_CHANGED, 'failed'), 20); return; }
        S.sonReklam = simdi;
        setTimeout(() => {
          yay(EVENT_NAME.INTERSTITIAL_STATE_CHANGED, 'opened'); yay(EVENT_NAME.PAUSE_STATE_CHANGED, true); yay(EVENT_NAME.AUDIO_STATE_CHANGED, false);
          setTimeout(() => { yay(EVENT_NAME.AUDIO_STATE_CHANGED, S.ses); yay(EVENT_NAME.PAUSE_STATE_CHANGED, false); yay(EVENT_NAME.INTERSTITIAL_STATE_CHANGED, 'closed'); }, S.adMs);
        }, 50);
      },
      showRewarded(p) {
        kayit('showRewarded', p); yay(EVENT_NAME.REWARDED_STATE_CHANGED, 'loading');
        setTimeout(() => {
          if (S.odul === 'hata') { yay(EVENT_NAME.REWARDED_STATE_CHANGED, 'failed'); return; }
          yay(EVENT_NAME.REWARDED_STATE_CHANGED, 'opened'); yay(EVENT_NAME.PAUSE_STATE_CHANGED, true);
          setTimeout(() => {
            if (S.odul === 'izle') yay(EVENT_NAME.REWARDED_STATE_CHANGED, 'rewarded');
            yay(EVENT_NAME.PAUSE_STATE_CHANGED, false); yay(EVENT_NAME.REWARDED_STATE_CHANGED, 'closed');
          }, S.adMs);
        }, 50);
      },
    },
  };
  window.bridge = bridge;
  window.__fake = { S, cagri, yay, EVENT_NAME, kayit };
})();
