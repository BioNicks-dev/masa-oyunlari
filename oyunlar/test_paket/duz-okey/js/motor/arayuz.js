// Ortak arayüz parçaları (tarayıcı): taş çizimi, avatarlar, ıstaka (sürükle-bırak / dokun), pencere, konfeti, yerleşim.
import { tas, kimlik } from './tas.js';

const $ = (s, k = document) => k.querySelector(s);
export { $ };
export const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------------- Taş ---------------- */
const SAHTE_SVG = '<svg viewBox="0 0 40 40" aria-hidden="true" class="sahte-isaret"><circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="3"/>' +
  '<path d="M20 8l3.2 8.8L32 20l-8.8 3.2L20 32l-3.2-8.8L8 20l8.8-3.2z" fill="currentColor"/></svg>';

/** Taş öğesi. okey verilirse gerçek okey işaretlenir. */
export function tasEl(id, okey, sinif = '') {
  const t = tas(id), el = document.createElement('div');
  el.dataset.id = id;
  if (t.sahte) {
    el.className = 'tas sahte ' + sinif;
    el.innerHTML = SAHTE_SVG;
  } else {
    const joker = okey && t.renk === okey.renk && t.sayi === okey.sayi;
    el.className = 'tas r' + t.renk + (joker ? ' okey' : '') + (sinif ? ' ' + sinif : '');
    el.innerHTML = '<b>' + t.sayi + '</b><i></i>';
  }
  return el;
}
/** Temsil edilen kimlikle (per'deki joker için) taş: {renk, sayi, joker} */
export function perTasEl(x, sinif = '') {
  const el = document.createElement('div');
  el.className = 'tas r' + x.renk + (x.joker ? ' okey' : '') + (sinif ? ' ' + sinif : '');
  el.dataset.id = x.id;
  el.innerHTML = '<b>' + x.sayi + '</b><i></i>';
  return el;
}
export function arkaTas(sinif = '') {
  const el = document.createElement('div');
  el.className = 'tas arka' + (sinif ? ' ' + sinif : '');
  return el;
}
/** Okey/gösterge bilgisini küçük taşlarla gösteren parça. */
export function gostergeEl(gostergeId, okey) {
  const k = document.createElement('div'); k.className = 'gosterge-kutu';
  k.appendChild(tasEl(gostergeId, null, 'kucuk'));
  return k;
}

/* ---------------- Avatarlar ---------------- */
const AVATAR = {
  sen: { arka: 'sen', ekstra: '<path d="M14 36c0-14 10-22 26-22s26 8 26 22c-6-6-14-8-26-8s-20 2-26 8z" class="av-sac-koyu"/><path d="M12 36h56c0 4-6 5-12 4z" class="av-aksesuar"/>' },
  ayse: { arka: 'ayse', ekstra: '<path d="M14 44c-2-22 10-34 26-34s28 12 26 34c-2-14-8-18-26-18S16 30 14 44z" class="av-sac-gri"/><circle cx="40" cy="12" r="9" class="av-sac-gri"/><g class="av-cerceve-g"><circle cx="30" cy="44" r="7"/><circle cx="50" cy="44" r="7"/><path d="M37 44h6"/></g>' },
  mehmet: { arka: 'mehmet', ekstra: '<path d="M14 38c0-16 10-26 26-26s26 10 26 26c-4-10-12-12-26-12s-22 2-26 12z" class="av-sac-kahve"/><path d="M26 58c4-5 10-6 14-3 4-3 10-2 14 3-4 4-10 4-14 1-4 3-10 3-14-1z" class="av-sac-kahve"/>' },
  riza: { arka: 'riza', ekstra: '<path d="M14 36c2-16 12-24 26-24s24 8 26 24z" class="av-aksesuar"/><rect x="12" y="34" width="56" height="6" rx="3" class="av-sac-koyu"/><path d="M22 58c6-6 12-6 18-3 6-3 12-3 18 3-6 5-12 4-18 1-6 3-12 4-18-1z" class="av-sac-gri"/>' },
};
export function avatarSvg(tur) {
  const a = AVATAR[tur] || AVATAR.sen;
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" class="av-arka av-${a.arka}"/>
    <ellipse cx="40" cy="86" rx="30" ry="20" class="av-gomlek"/>
    <circle cx="40" cy="44" r="22" class="av-cilt"/>${a.ekstra}
    <circle cx="32" cy="46" r="2.6" class="av-goz"/><circle cx="48" cy="46" r="2.6" class="av-goz"/>
    <path d="M32 56q8 7 16 0" class="av-agiz"/><circle cx="26" cy="53" r="3.5" class="av-yanak"/><circle cx="54" cy="53" r="3.5" class="av-yanak"/></svg>`;
}

/* ---------------- SVG ikonlar ---------------- */
export const IKON = {
  kapat: '<svg viewBox="0 0 24 24"><path d="M5.7 4.3 12 10.6l6.3-6.3 1.4 1.4-6.3 6.3 6.3 6.3-1.4 1.4-6.3-6.3-6.3 6.3-1.4-1.4 6.3-6.3-6.3-6.3z"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 6h16v3H4zm0 5h16v3H4zm0 5h16v3H4z"/></svg>',
  ipucu: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2zM9 19h6v2H9z"/></svg>',
  sesAcik: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
  sesKapali: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 4V5L7 9zm12.6 3 2.2-2.2-1.4-1.4-2.2 2.2-2.2-2.2-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4z"/></svg>',
  muzikAcik: '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V7h7v7.3a3.5 3.5 0 1 0 2 3.2V3z"/></svg>',
  muzikKapali: '<svg viewBox="0 0 24 24"><path d="M9 3v11.3A3.5 3.5 0 1 0 11 17.5V7h2.2l6.6 6.6V3zM3.3 4.7 2 6l19 19 1.3-1.3z"/></svg>',
  kupa: '<svg class="rozet" viewBox="0 0 24 24"><path d="M7 3h10v2h3v3a4 4 0 0 1-4 4 5 5 0 0 1-3 2.9V17h3v3H8v-3h3v-2.1A5 5 0 0 1 8 12a4 4 0 0 1-4-4V5h3zm-1 4v1a2 2 0 0 0 1 1.7V7zm12 0h-1v2.7A2 2 0 0 0 18 8z"/></svg>',
  yildiz: '<svg class="rozet" viewBox="0 0 24 24"><path d="m12 2 2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z"/></svg>',
  cek: '<svg viewBox="0 0 24 24"><path d="M12 3v12.2l4.6-4.6L18 12l-6 6-6-6 1.4-1.4 4.6 4.6V3z"/><path d="M5 19h14v2H5z"/></svg>',
  at: '<svg viewBox="0 0 24 24"><path d="M12 21V8.8L7.4 13.4 6 12l6-6 6 6-1.4 1.4L12 8.8V21z"/><path d="M5 3h14v2H5z"/></svg>',
  diz: '<svg viewBox="0 0 24 24"><path d="M3 5h18v3H3zm0 5.5h12v3H3zM3 16h18v3H3z"/></svg>',
  ac: '<svg viewBox="0 0 24 24"><path d="M3 6h7v12H3zm11 0h7v12h-7z"/></svg>',
  tablo: '<svg viewBox="0 0 24 24"><path d="M3 4h18v16H3zm2 2v3h4V6zm6 0v3h8V6zM5 11v3h4v-3zm6 0v3h8v-3zM5 16v2h4v-2zm6 0v2h8v-2z"/></svg>',
  geri: '<svg viewBox="0 0 24 24"><path d="M9 7V3L2 10l7 7v-4c5 0 8 1.5 11 6 0-6-3-12-11-12z"/></svg>',
};

/* ---------------- Pencere (her pencerede kapatma düğmesi) ---------------- */
let modalKapatFn = null;
export function modalAc(html, kapat = null) {
  const kutu = $('#modalKutu');
  kutu.innerHTML = '<button class="modal-x" id="modalX" aria-label="Close">' + IKON.kapat + '</button>' + html;
  $('#modal').hidden = false;
  modalKapatFn = kapat;
  $('#modalX').onclick = () => { if (kapat) kapat(); else modalKapat(); };
  return kutu;
}
export function modalKapat() { $('#modal').hidden = true; modalKapatFn = null; }

/* ---------------- Konfeti ---------------- */
export function konfeti(kok, adet = 40) {
  kok.innerHTML = '';
  for (let i = 0; i < adet; i++) {
    const p = document.createElement('i'), a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
    p.style.background = `var(--konfeti-${1 + (i % 4)})`;
    kok.appendChild(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
      { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 40}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: .7 },
      { transform: `translate(${Math.cos(a) * d * 1.1}px,${Math.sin(a) * d + 60}px) rotate(900deg)`, opacity: 0 }],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }
}

/* ---------------- Yerleşim: ıstaka sütun/satır ve taş boyu ---------------- */
/**
 * W,H: uygulama kutusu. minYuva: ıstakada gereken en az yuva sayısı.
 * Dönen: { sut, satir, tw } (tw: taş genişliği, px)
 */
export function yerlesimHesapla(W, H, minYuva, yanPay = 0, satirlar = [2]) {
  const bosluk = 2, oran = 1.38;
  const kisa = H < 460;
  const rafMax = Math.max(90, H * (kisa ? 0.40 : W > H * 1.15 ? 0.42 : W > H * 0.85 ? 0.24 : 0.30));
  W -= yanPay;
  let en = null;
  for (const satir of satirlar) {
    const sut = Math.ceil(minYuva / satir);
    const tw = Math.min((W - 16 - 24 - (sut - 1) * bosluk) / sut, (rafMax - 14) / (satir * oran + (satir - 1) * 0.12 + 0.06), 60);
    if (!en || tw > en.tw * 1.15) en = { sut, satir, tw: Math.floor(tw) };
  }
  return en;
}

/* ---------------- Istaka arayüzü ---------------- */
export class IstakaUI {
  constructor(kap, geri) {
    this.kap = kap; this.geri = geri; this.ist = null; this.okey = null; this.secili = null; this.kilit = false;
    this.surukle = null;
    kap.addEventListener('pointerdown', (e) => this.basla(e));
    this._m = (e) => this.hareket(e); this._u = (e) => this.birak(e);
  }
  ciz(ist, okey, secenek = {}) {
    this.ist = ist; this.okey = okey;
    const { vurgu = new Set(), isaret = new Map() } = secenek;
    this.kap.style.setProperty('--sut', ist.sut);
    this.kap.style.setProperty('--satir', ist.satir);
    this.kap.innerHTML = '';
    ist.yuva.forEach((id, i) => {
      const y = document.createElement('div');
      y.className = 'yuva'; y.dataset.yuva = i;
      if (id !== null) {
        const e = tasEl(id, okey, 'istakada');
        if (this.secili === id) e.classList.add('secili');
        if (vurgu.has(id)) e.classList.add('vurgu');
        const m = isaret.get(id); if (m) e.classList.add(m);
        y.appendChild(e);
      }
      this.kap.appendChild(y);
    });
  }
  yenile() { if (this.ist) this.ciz(this.ist, this.okey, this._sec || {}); }
  sec(id) { this.secili = id; }
  basla(e) {
    if (this.kilit || e.button > 0) return;
    const t = e.target.closest('.tas'), y = e.target.closest('.yuva');
    if (!t || !y) { if (y) { this.geri.onYuva(Number(y.dataset.yuva)); } return; }
    e.preventDefault();
    this.surukle = { id: Number(t.dataset.id), x: e.clientX, y: e.clientY, el: t, hayalet: null, gecti: false, pid: e.pointerId };
    window.addEventListener('pointermove', this._m);
    window.addEventListener('pointerup', this._u);
    window.addEventListener('pointercancel', this._u);
  }
  hareket(e) {
    const s = this.surukle; if (!s) return;
    if (!s.gecti && Math.hypot(e.clientX - s.x, e.clientY - s.y) > 7) {
      s.gecti = true;
      const r = s.el.getBoundingClientRect();
      const h = s.el.cloneNode(true);
      h.classList.add('hayalet'); h.classList.remove('secili');
      h.style.setProperty('--tw', r.width + 'px');
      document.body.appendChild(h); s.hayalet = h; s.dx = r.width / 2; s.dy = r.height / 2;
      s.el.classList.add('surukleniyor');
    }
    if (s.gecti) { s.hayalet.style.left = e.clientX - s.dx + 'px'; s.hayalet.style.top = e.clientY - s.dy + 'px'; }
  }
  birak(e) {
    const s = this.surukle; if (!s) return;
    window.removeEventListener('pointermove', this._m); window.removeEventListener('pointerup', this._u); window.removeEventListener('pointercancel', this._u);
    this.surukle = null;
    if (!s.gecti) { this.geri.onTas(s.id); return; }
    s.hayalet.style.display = 'none';
    const alt = document.elementFromPoint(e.clientX, e.clientY);
    s.hayalet.remove(); s.el.classList.remove('surukleniyor');
    if (!alt) { this.yenile(); return; }
    const y = alt.closest('.yuva'), h = alt.closest('[data-hedef]');
    if (h) this.geri.onBirak(s.id, h.dataset.hedef);
    else if (y && this.kap.contains(y)) this.geri.onBirakYuva(s.id, Number(y.dataset.yuva));
    else this.yenile();
  }
}

/* ---------------- Ses düğmeleri vb. ---------------- */
export const dokunmatikMi = () => (window.matchMedia ? window.matchMedia('(pointer: coarse)').matches : false);
