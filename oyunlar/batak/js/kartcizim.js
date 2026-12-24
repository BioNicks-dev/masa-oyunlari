// Kart yüzü ve arkası: tamamen kendi SVG çizimimiz. Renkler tema.css değişkenlerinden gelir.
import { kartBilgi } from './motor/kart.js';

const SEMBOLLER = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<symbol id="s-kupa" viewBox="0 0 100 100"><path d="M50 92C10 62 2 40 2 28 2 13 14 5 26 5c12 0 20 7 24 16 4-9 12-16 24-16 12 0 24 8 24 23 0 12-8 34-48 64z"/></symbol>
<symbol id="s-karo" viewBox="0 0 100 100"><path d="M50 3 90 50 50 97 10 50z"/></symbol>
<symbol id="s-maca" viewBox="0 0 100 100"><path d="M50 4C85 32 96 48 96 62c0 14-10 22-22 22-10 0-18-5-21-12 1 10 5 18 13 24H34c8-6 12-14 13-24-3 7-11 12-21 12C14 84 4 76 4 62 4 48 15 32 50 4z"/></symbol>
<symbol id="s-sinek" viewBox="0 0 100 100"><circle cx="50" cy="27" r="22"/><circle cx="26" cy="60" r="22"/><circle cx="74" cy="60" r="22"/><path d="M44 50h12l6 46H38z"/></symbol>
<pattern id="arka-desen" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0 11 11 0 22 11 11 22z" class="arka-cizgi"/><circle cx="11" cy="11" r="2.2" class="arka-nokta"/><circle cx="0" cy="0" r="2.2" class="arka-nokta"/><circle cx="22" cy="0" r="2.2" class="arka-nokta"/><circle cx="0" cy="22" r="2.2" class="arka-nokta"/><circle cx="22" cy="22" r="2.2" class="arka-nokta"/></pattern>
<clipPath id="figur-ust"><path d="M58 175V58a12 12 0 0 1 12-12h110a12 12 0 0 1 12 12v117z"/></clipPath>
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

// Resimli kartların üst yarısı (58..192 x 46..175). f-kumas kartın renginden gelir (kırmızı / lacivert).
const YUZ = '<path d="M113 132h24v18h-24z" class="f-ten f-cizgi"/><path d="M103 104c0-16 9-24 22-24s22 8 22 24c0 20-10 34-22 34s-22-14-22-34z" class="f-ten f-cizgi"/>'
  + '<circle cx="116" cy="108" r="2.6" class="f-koyu"/><circle cx="134" cy="108" r="2.6" class="f-koyu"/><path d="M125 109q4 7-1 9" class="f-ince"/>';
const OMUZ = '<path d="M58 178c2-26 26-36 54-36l13 12 13-12c28 0 52 10 54 36z" class="f-kumas f-cizgi"/>';
const FIGUR = {
  13: `${OMUZ}<path d="M66 178c6-20 22-30 42-34l17 22 17-22c20 4 36 14 42 34h-18c-6-10-12-14-22-16l-19 16-19-16c-10 2-16 6-22 16z" class="f-altin f-cizgi"/>${YUZ}
    <path d="M102 112c2 10 8 6 23 6s21 4 23-6c4 26-8 46-23 46s-27-20-23-46z" class="f-gri f-cizgi"/><path d="M117 128q8 5 16 0" class="f-ince"/>
    <path d="M98 88l-6-34 17 13 16-19 16 19 17-13-6 34q-27-9-54 0z" class="f-altin f-cizgi"/><circle cx="125" cy="74" r="5" class="f-kumas"/><circle cx="107" cy="78" r="3.4" class="f-kumas"/><circle cx="143" cy="78" r="3.4" class="f-kumas"/><path d="M110 101h11M129 101h11" class="f-kas"/>`,
  12: `<path d="M94 160c-8-20-8-88 31-88s39 68 31 88z" class="f-sac f-cizgi"/>${OMUZ}<path d="M98 146c8 16 18 20 27 20s19-4 27-20" class="f-altin-cizgi"/><circle cx="125" cy="167" r="5" class="f-altin f-cizgi"/>${YUZ}
    <path d="M103 104c0-22 12-28 22-28s22 6 22 28c-6-12-14-17-22-17s-16 5-22 17z" class="f-sac"/><path d="M118 127q7 6 14 0" class="f-dudak"/><circle cx="101" cy="120" r="3.6" class="f-altin f-cizgi"/><circle cx="149" cy="120" r="3.6" class="f-altin f-cizgi"/>
    <path d="M102 82l-3-18 13 8 13-17 13 17 13-8-3 18q-23-9-46 0z" class="f-altin f-cizgi"/><circle cx="125" cy="71" r="4" class="f-kumas"/><path d="M111 101q5-3 10 0M129 101q5-3 10 0" class="f-kas"/>`,
  11: `<path d="M98 132c-6-14-4-40 27-40s33 26 27 40z" class="f-sac f-cizgi"/>${OMUZ}<path d="M125 154l-20 24h40z" class="f-altin f-cizgi"/>${YUZ}
    <path d="M118 127q7 5 14 0" class="f-dudak"/><path d="M110 101h11M129 101h11" class="f-kas"/>
    <path d="M97 92c-4-30 20-36 30-36 18 0 30 12 27 36q-28-12-57 0z" class="f-kumas f-cizgi"/><path d="M96 94q29-14 59 0v-8q-29-13-59 0z" class="f-altin f-cizgi"/>
    <path d="M148 78c4-18 18-26 34-24-2 16-14 26-32 28z" class="f-altin f-cizgi"/><path d="M151 80q12-10 26-22" class="f-ince"/>`,
};

function yuzSvg(kart) {
  const b = kartBilgi(kart), sn = `k-${b.kirmizi ? 'kirmizi' : 'siyah'}`;
  let orta = '';
  if (b.deger <= 10) {
    const boy = b.deger === 1 ? 104 : 52;
    orta = PIP[b.deger].map(([xi, y]) => pip(b.renk, X[xi], y, boy)).join('');
    if (b.deger === 1) orta = `<circle cx="125" cy="175" r="78" class="k-cerceve"/>` + orta;
  } else {
    // Vale / Kız / Papaz: çerçeve içinde iki yönlü (baş aşağı simetrik) kendi çizimimiz
    const yarim = `<g clip-path="url(#figur-ust)">${FIGUR[b.deger]}${pip(b.renk, 80, 72, 26)}</g>`;
    orta = `<rect x="58" y="46" width="134" height="258" rx="12" class="k-figur"/>
      ${yarim}<g transform="rotate(180 125 175)">${yarim}</g>
      <path d="M58 175H192" class="f-kusak"/>
      <rect x="58" y="46" width="134" height="258" rx="12" class="k-cerceve f-cerceve"/>`;
  }
  const kose = `<text x="30" y="52" text-anchor="middle" class="k-rakam">${b.etiket}</text>${pip(b.renk, 30, 76, 28)}`;
  return `<svg viewBox="0 0 250 350" class="${sn}" role="img" aria-label="${b.etiket} ${b.sembol}">
    <g class="${sn}">${kose}<g transform="rotate(180 125 175)">${kose}</g>${orta}</g></svg>`;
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
const GOZLUK = '<g class="av-cerceve-g"><circle cx="31" cy="43" r="7"/><circle cx="49" cy="43" r="7"/><path d="M38 43h4"/></g>';
const AVATAR = {
  sen: { ust: '<path d="M18 36c-2-18 9-26 22-26s24 8 22 26c-4-5-12-7-22-7s-18 2-22 7z" class="av-kumas2"/><path d="M16 35c8-7 40-7 48 0 3 3 4 6 2 8-12-7-40-7-52 0-2-2-1-5 2-8z" class="av-kumas2"/>' },
  ayse: { arkaSac: '<circle cx="40" cy="12" r="9" class="av-sac-gri"/><path d="M17 52c-6-26 6-40 23-40s29 14 23 40z" class="av-sac-gri"/>',
    ust: '<path d="M18 40c0-18 10-26 22-26s22 8 22 26c-5-10-12-13-22-13s-17 3-22 13z" class="av-sac-gri"/>' + GOZLUK },
  abla: { arkaSac: '<path d="M14 66c-6-34 4-56 26-56s32 22 26 56z" class="av-sac-kahve"/>',
    ust: '<path d="M18 42c-2-20 9-29 22-29s24 9 22 29c-3-9-8-15-15-17-6 6-18 8-24 8-3 2-4 5-5 9z" class="av-sac-kahve"/><circle cx="20" cy="54" r="2.6" class="av-altin"/><circle cx="60" cy="54" r="2.6" class="av-altin"/>' },
  mehmet: { ust: '<path d="M17 40c-2-20 9-28 23-28s25 8 23 28c-3-8-6-12-9-14-9 3-20 3-28 0-3 2-6 6-9 14z" class="av-sac-kahve"/><path d="M25 57c3-6 10-8 15-4 5-4 12-2 15 4-5 3-11 2-15-1-4 3-10 4-15 1z" class="av-sac-kahve"/>', agizsiz: 1 },
  riza: { ust: '<path d="M16 35c0-16 11-24 25-24 15 0 24 9 23 23z" class="av-kumas"/><path d="M15 35c10-6 38-7 49-2 6 2 8 5 6 8-14-5-40-5-54 0-3-1-3-4-1-6z" class="av-kumas"/><path d="M24 56c4-5 11-6 16-3 5-3 12-2 16 3-4 3-11 2-16-1-5 3-12 4-16 1z" class="av-biyik"/><path d="M35 60q5 3 10 0" class="av-agiz"/>', agizsiz: 1 },
  hoca: { ust: '<path d="M17 38c0-8 2-14 6-18-1 8 0 12 2 14-3 2-5 6-5 12zM63 38c0-8-2-14-6-18 1 8 0 12-2 14 3 2 5 6 5 12z" class="av-sac-gri"/><path d="M20 48c2 8 8 4 20 4s18 4 20-4c3 18-7 30-20 30S17 66 20 48z" class="av-sac-gri"/><path d="M34 60q6 5 12 0" class="av-agiz"/>' + GOZLUK, agizsiz: 1 },
};
export function avatarSvg(tur) {
  const ad = AVATAR[tur] ? tur : 'sen', a = AVATAR[ad];
  return `<svg viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" class="av-arka av-${ad}"/><circle cx="40" cy="30" r="34" class="av-isik"/>
    ${a.arkaSac || ''}<path d="M8 84c2-16 14-21 25-22v-8h14v8c11 1 23 6 25 22z" class="av-kumas"/><path d="M33 62l7 8 7-8v-8H33z" class="av-ten-golge"/>
    <circle cx="19" cy="45" r="4.5" class="av-cilt"/><circle cx="61" cy="45" r="4.5" class="av-cilt"/>
    <path d="M20 40c0-15 9-22 20-22s20 7 20 22c0 16-9 26-20 26S20 56 20 40z" class="av-cilt"/><path d="M52 24c5 4 8 9 8 16 0 16-9 26-20 26 9-5 14-13 14-24 0-7-1-13-2-18z" class="av-ten-golge"/>
    <circle cx="26" cy="52" r="4" class="av-yanak"/><circle cx="54" cy="52" r="4" class="av-yanak"/>
    ${a.ust}<circle cx="31" cy="43" r="2.7" class="av-goz"/><circle cx="49" cy="43" r="2.7" class="av-goz"/><circle cx="32" cy="42" r=".9" class="av-parilti"/><circle cx="50" cy="42" r=".9" class="av-parilti"/>
    <path d="M40 45q3.5 5-1 6" class="av-burun"/>${a.agizsiz ? '' : '<path d="M33 56q7 6 14 0" class="av-agiz"/>'}</svg>`;
}
