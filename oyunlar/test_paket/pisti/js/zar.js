// ORTAK ZAR MODÜLÜ (iki zar; CSS 3B küp, 0,8-1,2 sn atış animasyonu). TEK KAYNAK: ortak/zar.js; oyunlara js/zar.js olarak kopyalanır.
// Okey'de gösterge belirlemede, sonra Tavla'da kullanılır. Ses: ses/zar.ogg (Kenney Casino Audio, CC0) — kayıtlı dosya çalınır.
//
//   import { zarKur } from './zar.js';
//   const zar = zarKur({ kok: document.getElementById('masa'), rng: oyunRng, ses: () => efektCal('zar') });
//   const [a, b] = await zar.at();                 // rastgele
//   const s = await zar.at({ sabit: [3, 5] });     // sabit sonuç (öğretici); sıra [zar1, zar2]
//   zar.gizle();                                    // zarları kaldır (kalici:false ise kendiliğinden kalkar)
// Seçenekler: adet (2), sure (ms; 800-1200 arası seçilir), boyut (px, 64), kalici (true), kalSure (ms, kalici:false iken), rng (()=>[0,1)), ses (fn | false), sesYol, sesAcik (fn: çağıranın ses ayarı; ses verilmezse yalnız true dönerse kendi sesi çalar, verilmezse sessiz)

/** Zar sonuçlarını belirler: sabit geçerliyse onu, değilse rng ile 1..6. */
export function zarSonuc(adet = 2, rng = Math.random, sabit = null) {
  const s = [];
  for (let i = 0; i < adet; i++) {
    const v = sabit && Number.isInteger(sabit[i]) && sabit[i] >= 1 && sabit[i] <= 6 ? sabit[i] : 1 + Math.min(5, Math.floor(rng() * 6));
    s.push(v);
  }
  return s;
}
/** v değeri ön yüze gelsin diye küpün son açıları (derece) + ekstra tam dönüşler. Karşıt yüzlerin toplamı 7. */
export function zarAci(v, ekstraX = 0, ekstraY = 0) {
  const taban = { 1: [0, 0], 6: [0, -180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] }[v] || [0, 0];
  return { x: taban[0] + 360 * ekstraX, y: taban[1] + 360 * ekstraY };
}
/** 800-1200 ms arası süre (rng ile). */
export const zarSure = (rng = Math.random) => 800 + Math.round(Math.min(1, Math.max(0, rng())) * 400);

const NOKTA = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const YUZ = { 1: 'rotateY(0deg)', 6: 'rotateY(180deg)', 2: 'rotateY(90deg)', 5: 'rotateY(-90deg)', 3: 'rotateX(90deg)', 4: 'rotateX(-90deg)' };
const CSS = `
.zar-sahne { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); display: flex; gap: calc(var(--zar) * .45); z-index: 30; pointer-events: none; perspective: 700px; }
.zar-yer { width: var(--zar); height: var(--zar); }
.zar-kup { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition-property: transform; transition-timing-function: cubic-bezier(.15, .7, .25, 1); }
.zar-yuz { position: absolute; inset: 0; box-sizing: border-box; border-radius: 16%; background: linear-gradient(145deg, #fff, #e8e8e0); border: 1px solid #b9b9b0; backface-visibility: hidden;
  display: grid; grid-template: repeat(3, 1fr) / repeat(3, 1fr); padding: 12%; transform: var(--yuz) translateZ(calc(var(--zar) / 2)); }
.zar-yuz i { place-self: center; width: 72%; height: 72%; border-radius: 50%; background: #1b1b1f; box-shadow: inset 0 1px 2px rgba(255, 255, 255, .3); }
.zar-yuz[data-v="1"] i { background: #d9342b; }
.zar-yer.atis { animation: zarZipla var(--sure) ease-out both; }
@keyframes zarZipla { 0% { transform: translate(var(--bx), -90%) scale(.9); } 35% { transform: translate(calc(var(--bx) * .5), 0) scale(1.05); } 55% { transform: translate(calc(var(--bx) * .3), -28%); } 75% { transform: translate(0, 0); } 88% { transform: translate(0, -9%); } 100% { transform: translate(0, 0); } }
@media (prefers-reduced-motion: reduce) { .zar-yer.atis { animation: none; } }
`;
function stilEkle() {
  if (typeof document === 'undefined' || document.getElementById('zar-stil')) return;
  const s = document.createElement('style'); s.id = 'zar-stil'; s.textContent = CSS; document.head.appendChild(s);
}
function kupYap(boyut) {
  const yer = document.createElement('div'); yer.className = 'zar-yer';
  const kup = document.createElement('div'); kup.className = 'zar-kup';
  for (let v = 1; v <= 6; v++) {
    const y = document.createElement('div'); y.className = 'zar-yuz'; y.dataset.v = v; y.style.setProperty('--yuz', YUZ[v]);
    const hucre = Array.from({ length: 9 }, () => document.createElement('span'));
    for (const n of NOKTA[v]) { const i = document.createElement('i'); hucre[n].style.display = 'grid'; hucre[n].appendChild(i); }
    hucre.forEach((h) => y.appendChild(h)); kup.appendChild(y);
  }
  yer.appendChild(kup); return { yer, kup };
}

export function zarKur(ayar = {}) {
  const A = { adet: 2, boyut: 64, kalici: true, kalSure: 900, rng: Math.random, ses: undefined, sesYol: './ses/zar.ogg', sesAcik: undefined, kok: null, ...ayar };
  let sahne = null, mesgul = null, zamanlayici = null, sesEl = null;
  const azalt = () => { try { return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
  function sesCal() {
    if (A.ses === false) return;
    if (typeof A.ses === 'function') { try { A.ses(); } catch (e) { /* yoksay */ } return; }
    // ses verilmediyse çağıranın ses ayarına uyar: çağıran sesAcik() vermediyse ya da false dönerse çalmaz.
    try { if (typeof A.sesAcik !== 'function' || !A.sesAcik()) return; sesEl = sesEl || new Audio(A.sesYol); sesEl.currentTime = 0; const p = sesEl.play(); if (p && p.catch) p.catch(() => {}); } catch (e) { /* yoksay */ }
  }
  const api = {
    /** Zarları atar; animasyon bitince sonuç dizisini döndürür. Sürerken tekrar çağrılırsa aynı sözü verir. */
    at(o = {}) {
      if (mesgul) return mesgul;
      const sonuc = zarSonuc(A.adet, A.rng, o.sabit || null);
      if (typeof document === 'undefined' || !A.kok) return Promise.resolve(sonuc);   // arayüzsüz (test) ortam
      stilEkle(); api.gizle();
      const sure = azalt() ? 200 : zarSure(A.rng);
      sahne = document.createElement('div'); sahne.className = 'zar-sahne'; sahne.setAttribute('role', 'img');
      sahne.setAttribute('aria-label', sonuc.join(' + ')); sahne.style.setProperty('--zar', A.boyut + 'px');
      const kupler = sonuc.map((v, i) => {
        const { yer, kup } = kupYap(A.boyut); yer.style.setProperty('--sure', sure + 'ms'); yer.style.setProperty('--bx', (i % 2 ? 1 : -1) * 90 + 'px');
        kup.style.transitionDuration = Math.round(sure * (0.92 + i * 0.06)) + 'ms';
        sahne.appendChild(yer); return { yer, kup, v };
      });
      A.kok.appendChild(sahne); sahne.offsetWidth;   // yerleşimi uygula
      sesCal();
      kupler.forEach(({ yer, kup, v }) => {
        const a = zarAci(v, 1 + Math.floor(A.rng() * 2), 1 + Math.floor(A.rng() * 2));
        yer.classList.add('atis'); kup.style.transform = `rotateX(${a.x}deg) rotateY(${a.y}deg)`;
      });
      mesgul = new Promise((coz) => {
        zamanlayici = setTimeout(() => {
          mesgul = null;
          if (!A.kalici) zamanlayici = setTimeout(() => api.gizle(), A.kalSure);
          coz(sonuc);
        }, sure + 40);
      });
      return mesgul;
    },
    /** Atış sesini çalar (ses kuralına uyar; test için açık). */
    sesCal,
    /** Zarları kaldır. */
    gizle() { clearTimeout(zamanlayici); if (sahne) { sahne.remove(); sahne = null; } },
  };
  return api;
}
