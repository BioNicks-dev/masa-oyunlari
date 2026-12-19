// Kart yüzü ve arkası: tamamen kendi SVG çizimimiz. Renkler tema.css değişkenlerinden gelir.
import { kartBilgi } from './motor/kart.js';

const SEMBOLLER = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="s-kupa" viewBox="0 0 100 100"><path d="M50 92C10 62 2 40 2 28 2 13 14 5 26 5c12 0 20 7 24 16 4-9 12-16 24-16 12 0 24 8 24 23 0 12-8 34-48 64z"/></symbol>
<symbol id="s-karo" viewBox="0 0 100 100"><path d="M50 3 90 50 50 97 10 50z"/></symbol>
<symbol id="s-maca" viewBox="0 0 100 100"><path d="M50 4C85 32 96 48 96 62c0 14-10 22-22 22-10 0-18-5-21-12 1 10 5 18 13 24H34c8-6 12-14 13-24-3 7-11 12-21 12C14 84 4 76 4 62 4 48 15 32 50 4z"/></symbol>
<symbol id="s-sinek" viewBox="0 0 100 100"><circle cx="50" cy="27" r="22"/><circle cx="26" cy="60" r="22"/><circle cx="74" cy="60" r="22"/><path d="M44 50h12l6 46H38z"/></symbol>
<pattern id="arka-desen" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 11 11 0 22 11 11 22z" class="arka-cizgi"/><circle cx="11" cy="11" r="2.2" class="arka-nokta"/><circle cx="0" cy="0" r="2.2" class="arka-nokta"/><circle cx="22" cy="0" r="2.2" class="arka-nokta"/><circle cx="0" cy="22" r="2.2" class="arka-nokta"/><circle cx="22" cy="22" r="2.2" class="arka-nokta"/></pattern>
</defs></svg>`;

export function sembolleriKur() {
  const d = document.createElement('div');
  d.innerHTML = SEMBOLLER;
  document.body.prepend(d.firstChild);
}

const X = [85, 125, 165];
const SIRA4 = [80, 147, 203, 270];
// Her desen: [x indeksi, y]
const PIP = {
  1: [[1, 175]],
  2: [[1, 80], [1, 270]],
  3: [[1, 80], [1, 175], [1, 270]],
  4: [[0, 80], [2, 80], [0, 270], [2, 270]],
  5: [[0, 80], [2, 80], [1, 175], [0, 270], [2, 270]],
  6: [[0, 80], [2, 80], [0, 175], [2, 175], [0, 270], [2, 270]],
  7: [[0, 80], [2, 80], [1, 127], [0, 175], [2, 175], [0, 270], [2, 270]],
  8: [[0, 80], [2, 80], [1, 127], [0, 175], [2, 175], [1, 223], [0, 270], [2, 270]],
  9: [[0, 80], [2, 80], [0, 140], [2, 140], [1, 175], [0, 210], [2, 210], [0, 270], [2, 270]],
  10: [[0, 80], [2, 80], [1, 110], [0, 140], [2, 140], [0, 210], [2, 210], [1, 240], [0, 270], [2, 270]],
};

function pip(renk, cx, cy, boy) {
  const dondur = cy > 175 ? ` transform="rotate(180 ${cx} ${cy})"` : '';
  return `<use href="#s-${renk}" x="${cx - boy / 2}" y="${cy - boy / 2}" width="${boy}" height="${boy}"${dondur}/>`;
}

/* ---- R11: özel kartların köşesinde büyük, saydam simge (kart değerini örtmez) ---- */
/* Simgeler 24x24 ızgarada çizilir; kart üzerinde 3.2 kat büyütülür (~77 birim; eski rozet 52). Arka plan kutusu yok. */
const ROZET_SIMGESI = {
  7: ['arti3', '<text class="k-rozet-yazi" y="2" text-anchor="middle" dominant-baseline="central">+3</text>'],
  8: ['atla', '<g transform="scale(3.2) translate(-12 -12)"><path d="M4 5h3v14H4z"/><path d="M9 5l10 7-10 7z"/></g>'],
  10: ['yon', '<g transform="scale(3.2) translate(-12 -12)"><path d="M12 5V2L8 6l4 4V7a5 5 0 0 1 5 5h2a7 7 0 0 0-7-7z"/><path d="M12 19v3l4-4-4-4v3a5 5 0 0 1-5-5H5a7 7 0 0 0 7 7z"/></g>'],
  11: ['renk', '<g transform="scale(3.2) translate(-12 -12)"><rect x="3" y="3" width="8" height="8" rx="1.6" class="k-rozet-kirmizi"/><rect x="13" y="3" width="8" height="8" rx="1.6" class="k-rozet-sari"/><rect x="3" y="13" width="8" height="8" rx="1.6" class="k-rozet-sari"/><rect x="13" y="13" width="8" height="8" rx="1.6" class="k-rozet-kirmizi"/></g>'],
  1: ['tekrar', '<g transform="scale(3.2) translate(-12 -12)"><path d="M12 5V1L7 6l5 5V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/></g>'],
};
let kartIpucu = true;
/** "Kart ipuçları" ayarı (varsayılan açık). */
export function kartIpucuAyarla(acik) { kartIpucu = acik !== false; }
export const kartIpucuAcik = () => kartIpucu;
/** Bir değer için rozet işareti; özel kart değilse boş. data-deger = ipucu metni anahtarı (main.js). */
export function kartRozeti(deger) {
  const r = ROZET_SIMGESI[deger]; if (!r) return '';
  return `<g class="k-rozet" data-deger="${deger}" transform="translate(42 304)"><g class="k-rozet-ikon k-rozet-${r[0]}">${r[1]}</g></g>`;
}

function yuzSvg(kart) {
  const b = kartBilgi(kart), sn = `k-${b.kirmizi ? 'kirmizi' : 'siyah'}`;
  let orta = '';
  if (b.deger <= 10) {
    const boy = b.deger === 1 ? 104 : 52;
    orta = PIP[b.deger].map(([xi, y]) => pip(b.renk, X[xi], y, boy)).join('');
    if (b.deger === 1) orta = `<circle cx="125" cy="175" r="78" class="k-cerceve"/>` + orta;
  } else {
    // Vale / Kız / Papaz: çerçeveli rozet, büyük harf, taç/tüy işareti, köşelerde simge
    const taç = b.deger === 13
      ? '<path d="M88 112l8-30 16 18 13-26 13 26 16-18 8 30z"/><circle cx="96" cy="80" r="4"/><circle cx="125" cy="64" r="4"/><circle cx="154" cy="80" r="4"/>'
      : b.deger === 12
        ? '<path d="M88 112l8-24 14 12 15-22 15 22 14-12 8 24z"/><circle cx="125" cy="70" r="6"/>'
        : '<path d="M92 112c0-26 22-38 64-32-16 4-24 14-22 32z"/><path d="M150 82c10-14 22-18 30-14-6 10-16 16-30 14z"/>';
    orta = `<rect x="60" y="48" width="130" height="254" rx="12" class="k-figur"/>
      <rect x="60" y="48" width="130" height="254" rx="12" class="k-cerceve"/>
      <g class="${sn}">${taç}
      <text x="125" y="222" text-anchor="middle" class="k-yuz-harf">${b.etiket}</text></g>
      <rect x="82" y="238" width="86" height="4" rx="2" class="${sn}"/>
      ${pip(b.renk, 125, 270, 30)}
      <g transform="rotate(180 125 175)">${pip(b.renk, 125, 270, 30)}</g>`;
  }
  const kose = `<text x="30" y="52" text-anchor="middle" class="k-rakam">${b.etiket}</text>${pip(b.renk, 30, 76, 28)}`;
  const rozet = kartIpucu ? kartRozeti(b.deger) : '';
  return `<svg viewBox="0 0 250 350" class="${sn}" role="img" aria-label="${b.etiket} ${b.sembol}">
    <g class="${sn}">${kose}<g transform="rotate(180 125 175)">${kose}</g>${orta}</g>${rozet}</svg>`;
}

function arkaSvg() {
  return `<svg viewBox="0 0 250 350" aria-hidden="true">
    <rect x="4" y="4" width="242" height="342" rx="16" class="arka-beyaz"/>
    <rect x="14" y="14" width="222" height="322" rx="10" class="arka-zemin"/>
    <rect x="26" y="26" width="198" height="298" rx="6" fill="url(#arka-desen)"/>
    <rect x="26" y="26" width="198" height="298" rx="6" class="arka-cerceve"/>
    <path d="M125 120 170 175 125 230 80 175z" class="arka-zemin"/><path d="M125 120 170 175 125 230 80 175z" class="arka-cerceve"/>
    <circle cx="125" cy="175" r="14" class="arka-nokta2"/></svg>`;
}

/** Kart öğesi. kart = null ise arka yüz. */
export function kartEl(kart, sinif = '') {
  const el = document.createElement('div');
  el.className = 'kart ' + (kart ? 'yuz' : 'arka') + (sinif ? ' ' + sinif : '');
  if (kart) { el.dataset.id = kart.id; el.innerHTML = yuzSvg(kart); }
  else el.innerHTML = arkaSvg();
  return el;
}

/* ---- Avatarlar: basit sevimli yüzler (renkler tema değişkenlerinden) ---- */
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
