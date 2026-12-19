// ORTAK DESTE SAYACI ROZETİ: tüm oyunlarda aynı görünen küçük rozet (kapalı deste simgesi + "Deste: 23" / "Deck: 23").
// TEK KAYNAK: ortak/deste.js; oyunlara js/deste.js olarak kopyalanır.
//
//   import { desteRozeti } from './deste.js';
//   const r = desteRozeti({ kok: document.querySelector('.orta'), sayi: 23, dil: () => platform.dil() });
//   r.guncelle(22);          // değişince kısa vurgu yapar
//   // özel etiket/simge: desteRozeti({ ..., etiket: { tr: 'Kalan el: {n}', en: 'Hands left: {n}' }, simge: '<svg>..</svg>' | false })
//   r.dil();                 // dil değişince metni yeniler
//   r.yokEt();
export const DESTE_METIN = { tr: 'Deste: {n}', en: 'Deck: {n}' };
/** Rozet metni: desteMetni('tr', 23) -> "Deste: 23". etiket: { tr, en } | 'metin {n}' | (dil, n) => metin (isteğe bağlı özel etiket). */
export function desteMetni(dil, n, etiket = null) {
  const d = dil === 'tr' ? 'tr' : 'en', s = String(Math.max(0, Math.floor(Number(n) || 0)));
  if (typeof etiket === 'function') return String(etiket(d, Number(s)));
  const sablon = typeof etiket === 'string' ? etiket : (etiket && (etiket[d] !== undefined ? etiket[d] : etiket.en)) || DESTE_METIN[d];
  return String(sablon).replace('{n}', s);
}

const IKON = '<svg viewBox="0 0 28 34" width="22" height="26" aria-hidden="true" focusable="false">'
  + '<rect x="6" y="1.5" width="19" height="27" rx="3.2" fill="#0d4a7a" stroke="#fff" stroke-width="1.6" transform="rotate(8 15 15)"/>'
  + '<rect x="3" y="4" width="19" height="27" rx="3.2" fill="#1a6fb0" stroke="#fff" stroke-width="1.6"/>'
  + '<rect x="6.5" y="7.5" width="12" height="20" rx="1.8" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.2"/>'
  + '<path d="M12.5 11 l4 6.5 -4 6.5 -4 -6.5z" fill="rgba(255,255,255,.75)"/></svg>';
const CSS = `
.deste-rozet { display: inline-flex; align-items: center; gap: 8px; box-sizing: border-box; min-height: 36px; padding: 4px 12px 4px 9px; border-radius: 999px;
  background: rgba(8, 20, 14, .78); border: 2px solid rgba(255, 255, 255, .55); color: #fff; font-family: var(--yazi-tipi, "Rubik", system-ui, sans-serif);
  font-weight: 800; font-size: 16px; line-height: 1; white-space: nowrap; text-shadow: 0 1px 2px rgba(0, 0, 0, .8); user-select: none; -webkit-user-select: none; }
.deste-rozet svg { flex: none; display: block; }
.deste-rozet.deste-vurgu { animation: desteVurgu .5s ease-out; }
@keyframes desteVurgu { 0% { transform: scale(1); } 30% { transform: scale(1.14); border-color: #ffc83a; box-shadow: 0 0 14px rgba(255, 200, 58, .8); } 100% { transform: scale(1); } }
@media (prefers-reduced-motion: reduce) { .deste-rozet.deste-vurgu { animation: none; border-color: #ffc83a; } }
`;
export function desteRozeti(ayar = {}) {
  const A = { kok: null, sayi: 0, dil: () => 'en', etiket: null, simge: undefined, ...ayar };
  let n = A.sayi, zaman = null, el = null, yazi = null;
  const dilKodu = () => (typeof A.dil === 'function' ? A.dil() : A.dil);
  const metin = () => desteMetni(dilKodu(), n, A.etiket);
  const api = {
    get sayi() { return n; },
    get metin() { return metin(); },
    get eleman() { return el; },
    /** Yeni sayı; değiştiyse kısa vurgu. */
    guncelle(yeni) {
      const eski = n; n = Math.max(0, Math.floor(Number(yeni) || 0));
      if (yazi) yazi.textContent = metin();
      if (el && n !== eski) { el.classList.remove('deste-vurgu'); void el.offsetWidth; el.classList.add('deste-vurgu'); clearTimeout(zaman); zaman = setTimeout(() => el && el.classList.remove('deste-vurgu'), 520); }
    },
    /** Dil değişince metni yenile. */
    dilYenile() { if (yazi) yazi.textContent = metin(); },
    yokEt() { clearTimeout(zaman); if (el) { el.remove(); el = null; yazi = null; } },
  };
  if (typeof document !== 'undefined' && A.kok) {
    if (!document.getElementById('deste-stil')) { const s = document.createElement('style'); s.id = 'deste-stil'; s.textContent = CSS; document.head.appendChild(s); }
    el = document.createElement('div'); el.className = 'deste-rozet'; el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
    if (A.simge !== false) { const sg = typeof A.simge === 'function' ? A.simge() : A.simge; if (sg instanceof Object && sg.nodeType) el.appendChild(sg); else el.innerHTML = typeof sg === 'string' ? sg : IKON; } yazi = document.createElement('span'); yazi.className = 'deste-say'; yazi.textContent = metin(); el.appendChild(yazi);
    A.kok.appendChild(el);
  }
  return api;
}
