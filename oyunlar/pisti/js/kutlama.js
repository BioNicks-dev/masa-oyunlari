// ORTAK KUTLAMA MODÜLÜ (5 oyun için). TEK KAYNAK: ortak/kutlama.js; oyunlara js/kutlama.js olarak KOPYALANIR: ortak/senkronla.sh.
// Kısa kutlama: hafif CSS konfeti + güce göre büyüyen yazı + kayıtlı ses (ses sentezi yok).
//
//   import { kutla } from './kutlama.js';
//   kutla(3, { yazi: 'Kazandın!', alt: '+12', sesCal: () => ses.kazan() });
//
//   guc 1–5: büyüdükçe daha çok konfeti ve daha büyük yazı. prefers-reduced-motion ise yalnız yazı (konfeti/ses yok).
//   Seçenekler: yazi, alt, kok (varsayılan document.body), sesCal (oyunun ses motoru), ses (false = sessiz),
//               sesAcik (() => bool, varsayılan kayıt sesi için), sesYol (varsayılan './ses/kazan.ogg'), azalt (test/kanca).
export const GUC_EN_AZ = 1;
export const GUC_EN_COK = 5;

/** Güce göre konfeti parça sayısı (hafif tutulur). */
export const KONFETI_SAYISI = { 1: 14, 2: 28, 3: 46, 4: 70, 5: 100 };
/** Güce göre yazı boyutu (px). */
export const YAZI_BOYUTU = { 1: 30, 2: 38, 3: 48, 4: 62, 5: 78 };

/** Gücü 1–5 tam sayısına indirger; geçersiz değer 1 sayılır. */
export function gucSinirla(guc) {
  const n = Math.round(Number(guc));
  if (!Number.isFinite(n)) return GUC_EN_AZ;
  return Math.min(GUC_EN_COK, Math.max(GUC_EN_AZ, n));
}

/** Sistemde hareket azaltma tercihi açık mı. */
export function azHareket() {
  try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; }
}

/**
 * Kutlama planını hesaplar (saf fonksiyon, test edilir).
 * Dönüş: { guc, konfeti, yaziPx, ses, azalt }. azalt ise konfeti 0 ve ses kapalı; yalnız yazı kalır.
 */
export function kutlamaPlani(guc, ayar = {}) {
  const g = gucSinirla(guc);
  const azalt = ayar.azalt !== undefined ? !!ayar.azalt : azHareket();
  return {
    guc: g,
    konfeti: azalt ? 0 : KONFETI_SAYISI[g],
    yaziPx: YAZI_BOYUTU[g],
    ses: !azalt && ayar.ses !== false,
    azalt,
  };
}

const RENKLER = ['#ffd54f', '#ff7043', '#66bb6a', '#4aa3df', '#ffffff', '#e07aa6'];
const CSS = `
.kut-kok { position: fixed; inset: 0; z-index: 9998; pointer-events: none; overflow: hidden; }
.kut-kok .kut-yazi { position: absolute; left: 50%; top: 40%; transform: translate(-50%, -50%); box-sizing: border-box; width: max-content; max-width: 92vw;
  font-family: var(--yazi-tipi, "Rubik", system-ui, sans-serif); font-weight: 800; line-height: 1.05; text-align: center; color: #fff;
  font-size: var(--kut-yazi, 40px); letter-spacing: .02em; opacity: 0;
  text-shadow: 0 2px 0 rgba(0, 0, 0, .35), 0 0 18px rgba(0, 0, 0, .45), 0 0 36px rgba(255, 213, 74, .55); }
.kut-kok .kut-yazi small { display: block; font-size: .4em; color: #ffe082; margin-top: .15em; }
.kut-kok .kut-yazi.goster { animation: kutYazi 1.8s cubic-bezier(.2, .9, .3, 1.35) forwards; }
.kut-kok .kut-parca { position: absolute; left: 50%; top: 45%; width: 9px; height: 13px; border-radius: 2px; will-change: transform, opacity;
  animation: kutParca var(--kut-sure, 1.4s) cubic-bezier(.2, .7, .3, 1) var(--kut-gecikme, 0s) forwards; }
@keyframes kutYazi { 0% { opacity: 0; transform: translate(-50%, -50%) scale(.4); } 22% { opacity: 1; transform: translate(-50%, -50%) scale(1.08); }
  38% { transform: translate(-50%, -50%) scale(1); } 82% { opacity: 1; } 100% { opacity: 0; transform: translate(-50%, -58%) scale(1.02); } }
@keyframes kutParca { 0% { opacity: 1; transform: translate(-50%, -50%) rotate(0deg) scale(1); } 70% { opacity: 1; }
  100% { opacity: 0; transform: translate(calc(-50% + var(--kut-dx, 0px)), calc(-50% + var(--kut-dy, 120px))) rotate(var(--kut-don, 540deg)) scale(.9); } }
@media (prefers-reduced-motion: reduce) {
  .kut-kok .kut-yazi.goster { animation: kutYaziSabit 1.6s ease forwards; }
  .kut-kok .kut-parca { display: none; animation: none; }
}
@keyframes kutYaziSabit { 0%, 82% { opacity: 1; transform: translate(-50%, -50%); } 100% { opacity: 0; transform: translate(-50%, -50%); } }
`;

let aktifKok = null, aktifZaman = null, sesEl = null;

function stilEkle() {
  if (typeof document === 'undefined' || document.getElementById('kut-stil')) return;
  const s = document.createElement('style'); s.id = 'kut-stil'; s.textContent = CSS; document.head.appendChild(s);
}

function sesCal(ayar, plan) {
  if (!plan.ses) return;
  if (typeof ayar.sesAcik === 'function') { try { if (!ayar.sesAcik()) return; } catch (e) { /* yoksay */ } }
  if (typeof ayar.sesCal === 'function') { try { ayar.sesCal(); } catch (e) { /* yoksay */ } return; }
  try {
    if (typeof Audio === 'undefined') return;
    sesEl = sesEl || new Audio(ayar.sesYol || './ses/kazan.ogg');   // kayıtlı dosya (sentez yok)
    sesEl.currentTime = 0;
    const p = sesEl.play(); if (p && p.catch) p.catch(() => {});
  } catch (e) { /* yoksay */ }
}

/**
 * Kutlama gösterir. Arayüzsüz (test/Node) ortamda yalnız planı döndürür; ses geri çağrısı varsa yine çağrılır.
 * guc: 1–5. Aynı anda tek kutlama görünür (yenisi öncekini kaldırır).
 */
export function kutla(guc, ayar = {}) {
  const plan = kutlamaPlani(guc, { azalt: ayar.azalt, ses: ayar.ses });
  sesCal(ayar, plan);
  if (typeof document === 'undefined') return plan;
  const ebeveyn = ayar.kok || document.body;
  if (!ebeveyn) return plan;
  stilEkle();
  if (aktifKok) { aktifKok.remove(); aktifKok = null; }
  clearTimeout(aktifZaman);
  const kok = document.createElement('div'); kok.className = 'kut-kok';
  if (ayar.yazi != null && ayar.yazi !== '') {
    kok.setAttribute('role', 'status'); kok.setAttribute('aria-live', 'polite');
    const y = document.createElement('div'); y.className = 'kut-yazi goster';
    y.style.setProperty('--kut-yazi', plan.yaziPx + 'px');
    y.appendChild(document.createTextNode(String(ayar.yazi)));
    if (ayar.alt != null && ayar.alt !== '') { const s = document.createElement('small'); s.textContent = String(ayar.alt); y.appendChild(s); }
    kok.appendChild(y);
  }
  if (plan.konfeti > 0) {
    const vw = (document.documentElement && document.documentElement.clientWidth) || window.innerWidth || 800;
    const vh = (document.documentElement && document.documentElement.clientHeight) || window.innerHeight || 600;
    for (let i = 0; i < plan.konfeti; i++) {
      const p = document.createElement('i'); p.className = 'kut-parca';
      const a = Math.random() * Math.PI * 2, d = vw * 0.16 + Math.random() * vw * 0.38;
      p.style.background = RENKLER[i % RENKLER.length];
      p.style.setProperty('--kut-dx', Math.round(Math.cos(a) * d) + 'px');
      p.style.setProperty('--kut-dy', Math.round(Math.sin(a) * d + vh * 0.22) + 'px');
      p.style.setProperty('--kut-don', Math.round(Math.random() * 900) + 'deg');
      p.style.setProperty('--kut-sure', (1.1 + Math.random() * 0.7).toFixed(2) + 's');
      p.style.setProperty('--kut-gecikme', (Math.random() * 0.25).toFixed(2) + 's');
      kok.appendChild(p);
    }
  }
  ebeveyn.appendChild(kok);
  aktifKok = kok;
  aktifZaman = setTimeout(() => { if (kok.parentNode) kok.remove(); if (aktifKok === kok) aktifKok = null; }, plan.azalt ? 1600 : 2400);
  return plan;
}
