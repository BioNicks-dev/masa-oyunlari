// TEK ORTAK SES MOTORU (5 oyun için; kaynak: ortak/ses.js, oyunlara js/ses.js olarak KOPYALANIR: ortak/senkronla.sh).
// Kayıtlı ogg/mp3 dosyaları çalar; çalışma anında ses SENTEZİ YOK (Playgama kuralı). Dosyayı Web Audio ile çalmak/filtrelemek serbesttir.
//
//   sesKur({ yol: './ses/', efektler: { oyna: 'kart_oyna.ogg', ... },
//            seviyeler: { uyari: 0.45 },          // isteğe bağlı: efekt başına ses seviyesi (0..1, varsayılan 1)
//            muzik: 'muzik.ogg',                 // TEK sakin döngü parçası (yoksa sessiz)
//            sesAcik: () => platform.isAudioEnabled() })   // false ise tamamen sessiz
//   efektCal('oyna')   efektAyarla(bool)   muzikAyarla(bool)  (ayrı mute)
//   muzikDuraklat('reklam', true/false)    sekme gizlenince 'arka' nedeniyle otomatik
// İlk dokunuştan sonra başlar. Duraklatmada tüm ses (AudioContext) askıya alınır.
//
// Müzik zinciri: kaynak(loop) -> açılış kazancı (3 sn yavaş açılma) -> lowpass 5000 Hz -> müzik veriyolu (0.32) -> çıkış.
// Aynı anda en fazla BİR müzik kaynağı çalar: yenisi başlamadan önce eskisi (sönüyor olsa da) anında durdurulur.
export const MUZIK_SEVIYE = 0.32;      // efektlere göre arka plan (dosya RMS'i eski seviyeye normalleştirildi)
export const MUZIK_LOWPASS = 5000;     // Hz: tiz/kulak tırmalayan bölgeyi yumuşatır (parça zaten sıcak: >8k %4,5)
export const MUZIK_ACILIS = 3;         // sn: yavaş açılma
let ctx = null, efektBus = null, muzikBus = null, muzikFiltre = null, ayar = null, kurulum = null;
const tamponlar = {}; let muzikTampon = null;
let efektAcik = true, muzikAcik = true, ilkDokunus = false, hazir = false;
const nedenler = new Set();
let muzik = { kaynak: null, gain: null };
const sonenler = new Set();            // sönmekte olan kaynaklar (yenisi başlarken anında kesilir)

const sesAcikMi = () => { try { return ayar?.sesAcik ? !!ayar.sesAcik() : true; } catch (e) { return true; } };

function baglamKur() {
  if (ctx) return ctx;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    efektBus = ctx.createGain(); efektBus.connect(ctx.destination);
    muzikBus = ctx.createGain(); muzikBus.gain.value = MUZIK_SEVIYE; muzikBus.connect(ctx.destination);
    muzikFiltre = ctx.createBiquadFilter(); muzikFiltre.type = 'lowpass'; muzikFiltre.frequency.value = MUZIK_LOWPASS; muzikFiltre.Q.value = 0.5;
    muzikFiltre.connect(muzikBus);
  } catch (e) { ctx = null; }
  return ctx;
}
async function yukle(dosya) {
  try {
    const r = await fetch(ayar.yol + dosya);
    return await ctx.decodeAudioData(await r.arrayBuffer());
  } catch (e) { return null; } // dosya yoksa o ses sessiz kalır
}

/** Birden çok çağrılsa da dosyalar bir kez yüklenir (ilk ayar geçerli). */
export function sesKur(a) {
  if (kurulum) return kurulum;
  ayar = { yol: './ses/', efektler: {}, seviyeler: {}, muzik: null, ...a };
  kurulum = (async () => {
    if (!baglamKur()) return;
    await Promise.all([
      ...Object.entries(ayar.efektler).map(async ([ad, d]) => { tamponlar[ad] = await yukle(d); }),
      ayar.muzik ? yukle(ayar.muzik).then((t) => { muzikTampon = t; }) : null,
    ]);
    hazir = true; durumUygula();
  })();
  return kurulum;
}

function calsinMi() { return muzikAcik && ilkDokunus && hazir && sesAcikMi() && nedenler.size === 0; }

function sonenleriKes() {
  for (const k of sonenler) { try { k.stop(); } catch (e) { /* yoksay */ } try { k.disconnect(); } catch (e) { /* yoksay */ } }
  sonenler.clear();
}
function muzikDur(hizli) {
  const m = muzik; if (!m.kaynak) return;
  const t = ctx.currentTime, k = m.kaynak, g = m.gain, sure = hizli ? 0.05 : 0.8;
  try { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + sure); k.stop(t + sure + 0.05); } catch (e) { /* yoksay */ }
  sonenler.add(k); k.onended = () => { sonenler.delete(k); try { k.disconnect(); } catch (e) { /* yoksay */ } };
  muzik = { kaynak: null, gain: null };
}
function muzikBaslat() {
  if (!muzikTampon || muzik.kaynak) return false;   // koruma: zaten çalıyorsa ikinci kaynak açılmaz
  sonenleriKes();
  const t = ctx.currentTime, k = ctx.createBufferSource(), g = ctx.createGain();
  k.buffer = muzikTampon; k.loop = true;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + MUZIK_ACILIS);
  k.connect(g).connect(muzikFiltre); k.start(t);
  muzik = { kaynak: k, gain: g };
  return true;
}
function planla() {
  if (!ctx) return;
  if (!calsinMi()) { if (muzik.kaynak) muzikDur(true); return; }
  if (ctx.state !== 'running') return;
  if (!muzik.kaynak) muzikBaslat();
}
let zamanlayici = null;
function durumUygula() {
  if (!ctx) return;
  if (ilkDokunus) {
    if (nedenler.size > 0) { if (ctx.state === 'running') ctx.suspend(); }
    else if (ctx.state === 'suspended') ctx.resume();
  }
  if (!zamanlayici && ilkDokunus) zamanlayici = setInterval(planla, 400);
  planla();
}

/** Müzik açık/kapalı (efektlerden bağımsız). */
export function muzikAyarla(v) { muzikAcik = !!v; durumUygula(); }
/** Efektler açık/kapalı. */
export function efektAyarla(v) { efektAcik = !!v; }
/** Dışarıdan durdurma: neden ('reklam' vb.), true = durdur, false = sürdür. */
export function muzikDuraklat(neden, v) { v ? nedenler.add(neden) : nedenler.delete(neden); durumUygula(); }
/** Kısa efekt çal. Seviye `sesKur({ seviyeler })` ile efekt başına ayarlanır (varsayılan 1). */
export function efektCal(ad, hiz = 1) {
  if (!ctx || !efektAcik || !ilkDokunus || !sesAcikMi() || nedenler.size > 0) return;
  const tm = tamponlar[ad]; if (!tm) return;
  const k = ctx.createBufferSource(); k.buffer = tm; k.playbackRate.value = hiz;
  const g = ctx.createGain(); g.gain.value = ayar?.seviyeler?.[ad] ?? 1;
  k.connect(g).connect(efektBus); k.start();
}
/** Test/tanı: şu an kaç müzik kaynağı çalıyor (en fazla 1 olmalı). */
export function muzikKaynakSayisi() { return (muzik.kaynak ? 1 : 0) + sonenler.size; }

// Tarayıcı kuralı: ilk dokunuştan sonra başla. Sekme gizlenince dur.
function dokunus() {
  if (ilkDokunus) return;
  ilkDokunus = true;
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.removeEventListener(e, dokunus, true));
  baglamKur(); if (ctx && ctx.state === 'suspended' && nedenler.size === 0) ctx.resume();
  durumUygula();
}
if (typeof window !== 'undefined') {
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, dokunus, true));
  document.addEventListener('visibilitychange', () => muzikDuraklat('arka', document.hidden));
}
