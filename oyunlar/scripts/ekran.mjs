#!/usr/bin/env node
/**
 * Ekran görüntüsü + görsel otomatik kontrol betiği (Playwright, chromium).
 *
 * Kullanım (depo kökünden ya da oyunlar/ içinden):
 *   node oyunlar/scripts/ekran.mjs              # 5 oyun, 3 boyut, 3 ekran
 *   node oyunlar/scripts/ekran.mjs batak pisti  # yalnız seçilen oyunlar
 *   cd oyunlar && npm run ekran
 *
 * Yerel statik sunucu oyunlar/ klasörünü sunar; gerçek Playgama Bridge yerine
 * ortak/test/bridge_sahte.js kullanılır (ağa çıkmaz, öğretici kapalı başlar).
 *
 * Çıktı:
 *   oyunlar/ekran-goruntuleri/<oyun>/ana_menu_<boyut>.png
 *   oyunlar/ekran-goruntuleri/<oyun>/oyun_basi_<boyut>.png
 *   oyunlar/ekran-goruntuleri/<oyun>/el_sonu_<boyut>.png
 *   oyunlar/ekran-goruntuleri/rapor.md
 *
 * Boyutlar: dikey 390x844, yatay 1280x720, kare 720x720.
 * Rapor: konsol hataları, ekran dışına taşan/örtüşen metin kutuları ve 12px'ten
 * küçük yazılar (oyun, ekran, boyut, sorun).
 */
import http from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';
import { createReadStream, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CIKTI = path.join(KOK, 'ekran-goruntuleri');
const RAPOR = path.join(CIKTI, 'rapor.md');
const SAHTE_BRIDGE = path.join(KOK, 'ortak', 'test', 'bridge_sahte.js');
const BOYUTLAR = [
  { ad: 'dikey', w: 390, h: 844 },
  { ad: 'yatay', w: 1280, h: 720 },
  { ad: 'kare', w: 720, h: 720 },
];
const BOYUTLAR_R3 = [
  { ad: '360x640', w: 360, h: 640 },
  { ad: '1280x720', w: 1280, h: 720 },
];
const CIKTI_R3 = path.join(CIKTI, 'batak', 'r3');
const OYUNLAR = {
  batak: {
    sorgu: 'hiz=0.1&tohum=5',
    depo: { 'batak.v1': JSON.stringify({ ogrGoruldu: true }) },
  },
  'duz-okey': {
    sorgu: 'hizli=0&ogretici=0&tohum=5',
    depo: { 'ogretici_duzokey': 'true' },
  },
  okey101: {
    sorgu: 'hizli=0&ogretici=0&el=1&tohum=5',
    depo: { 'ogretici_okey101': 'true' },
  },
  'pis-yedili': {
    sorgu: 'hiz=0.1&tohum=5',
    depo: { 'ogretici_pisyedili': 'true' },
  },
  pisti: {
    sorgu: 'hiz=0.1&tohum=5',
    depo: { 'ogretici_pisti': 'true' },
  },
};

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ogg': 'audio/ogg',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

function sunucuBaslat() {
  const sunucu = http.createServer((istek, yanit) => {
    try {
      const url = new URL(istek.url, 'http://127.0.0.1');
      let dosya = path.normalize(path.join(KOK, decodeURIComponent(url.pathname)));
      if (!dosya.startsWith(KOK)) { yanit.writeHead(403); yanit.end('yasak'); return; }
      if (url.pathname.endsWith('/')) dosya = path.join(dosya, 'index.html');
      if (!existsSync(dosya)) { yanit.writeHead(404); yanit.end('yok'); return; }
      yanit.writeHead(200, { 'content-type': MIME[path.extname(dosya).toLowerCase()] || 'application/octet-stream' });
      createReadStream(dosya).pipe(yanit);
    } catch (e) {
      yanit.writeHead(500); yanit.end('hata');
    }
  });
  return new Promise((coz) => sunucu.listen(0, '127.0.0.1', () => coz(sunucu)));
}

const DENETIM = () => {
  const vw = innerWidth, vh = innerHeight;
  const modal = document.querySelector('#modal:not([hidden])');
  const kok = modal || document.body;
  const kutular = [];
  const kisa = (x) => (x || '').replace(/\s+/g, ' ').trim().slice(0, 70);
  const adi = (e) => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''}${e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : ''}`;
  const haric = '[aria-hidden="true"], #konfeti, .konfeti, .ucan, .mini, .slot, .kart, .tas, .zar, .deste, .yelpaze, #anaYelpaze, .ogr-kok, .kapat';
  const gorunur = (e) => {
    if (e.closest(haric)) return false;
    if (e.closest('[hidden]')) return false;
    const s = getComputedStyle(e);
    if (s.display === 'none' || s.visibility === 'hidden' || Number(s.opacity) === 0) return false;
    const b = e.getBoundingClientRect();
    return b.width >= 1 && b.height >= 1;
  };
  const metinMi = (e) => {
    if (e.closest(haric)) return false;
    if (!gorunur(e)) return false;
    const metin = (e.innerText || '').trim();
    if (!metin) return false;
    const dogrudan = [...e.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    const kontrol = e.matches('button, a, label, h1, h2, h3, p, li, td, th, [role="button"]');
    return dogrudan || kontrol;
  };
  for (const e of kok.querySelectorAll('*')) {
    if (!(e instanceof HTMLElement) || !metinMi(e)) continue;
    const b = e.getBoundingClientRect();
    const s = getComputedStyle(e);
    kutular.push({
      el: e, ad: adi(e), metin: kisa(e.innerText),
      sol: b.left, ust: b.top, sag: b.right, alt: b.bottom, w: b.width, h: b.height,
      font: parseFloat(s.fontSize) || 0,
      tasma: b.left < -1 || b.top < -1 || b.right > vw + 1 || b.bottom > vh + 1,
    });
  }
  const tasan = [];
  const kucuk = [];
  for (const k of kutular) {
    if (k.tasma) tasan.push(`${k.ad} "${k.metin}" (${Math.round(k.sol)},${Math.round(k.ust)}-${Math.round(k.sag)},${Math.round(k.alt)})`);
    if (k.font > 0 && k.font < 12) kucuk.push(`${k.ad} "${k.metin}" ${k.font}px`);
  }
  const ortusan = [];
  for (let i = 0; i < kutular.length; i++) {
    for (let j = i + 1; j < kutular.length; j++) {
      const a = kutular[i], b = kutular[j];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      const x = Math.max(0, Math.min(a.sag, b.sag) - Math.max(a.sol, b.sol));
      const y = Math.max(0, Math.min(a.alt, b.alt) - Math.max(a.ust, b.ust));
      const alan = x * y;
      if (!alan) continue;
      const kucukAlan = Math.min(a.w * a.h, b.w * b.h);
      if (alan >= 0.5 * kucukAlan && alan > 120) ortusan.push(`${a.ad} "${a.metin}" ↔ ${b.ad} "${b.metin}"`);
    }
  }
  const tek = (dizi, n) => [...new Set(dizi)].slice(0, n);
  const sayfa = modal ? [] : [
    document.documentElement.scrollWidth > vw + 1 ? 'sayfa yatay taşıyor' : '',
    document.documentElement.scrollHeight > vh + 1 ? 'sayfa dikey taşıyor' : '',
  ].filter(Boolean);
  return { tasan: tek([...tasan, ...sayfa], 10), ortusan: tek(ortusan, 10), kucuk: tek(kucuk, 10) };
};

function sinirla(dizi, n = 10) {
  return [...new Set(dizi)].slice(0, n);
}

function r3Denetim() {
  const rect = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
  const kes = (a, b) => !!(a && b && a.w > 0 && a.h > 0 && b.w > 0 && b.h > 0 && a.l < b.r - .5 && a.r > b.l + .5 && a.t < b.b - .5 && a.b > b.t + .5);
  const sorun = [];
  const balon = document.querySelector('.ogr-balon'), alt = document.querySelector('.alt-bolge'), el = document.querySelector('#elSen');
  const b = rect(balon), a = rect(alt), e = rect(el);
  if (balon) {
    if (kes(b, a)) sorun.push('öğretici balonu alt bölgeyi örtüyor');
    if (kes(b, e)) sorun.push('öğretici balonu eli örtüyor');
    if (balon.scrollHeight > balon.clientHeight + 1) sorun.push(`öğretici balonu metni kırpılıyor (${balon.scrollHeight}>${balon.clientHeight})`);
  }
  if (alt) {
    const maskeler = [...document.querySelectorAll('.ogr-k')].map(rect);
    if (maskeler.some((m) => kes(m, a))) sorun.push('maske alt bölgeyi karartıyor');
    if (maskeler.some((m) => kes(m, e))) sorun.push('maske eli karartıyor');
  }
  return sorun;
}

const EK_BATAK_TEST = `
window.__batakTest = {
  kur() {
    const el = oyun.el, tum = yeniDeste();
    const al = (id) => tum.find((k) => k.id === id);
    el.koz = 'maca'; el.kirildi = false; el.masa = []; el.sira = 0; el.evre = 'oyun';
    el.ihale.kazanan = 0; el.ihale.deger = 13; el.ihale.zorunlu = false; el.acan = 0;
    el.kazanilan = [0, 0, 0, 0]; el.elSayaci = 0; el.oynanan = new Set(); el.sonEl = null;
    const ben = ['ma1', 'ma13', 'ma12', 'ma11'].map(al);
    const kalan = tum.filter((k) => !ben.some((x) => x.id === k.id));
    el.eller = [elSirala(ben), elSirala(kalan.slice(0, 4)), elSirala(kalan.slice(4, 8)), elSirala(kalan.slice(8, 12))];
    return true;
  },
  durum() { return { evre: oyun.el && oyun.el.evre, sayac: oyun.el && oyun.el.elSayaci, kalan: oyun.el && oyun.el.eller[0].length }; },
};
`;

const tiklama = {
  batak: `(() => {
    const q = (s) => document.querySelector(s);
    const gorunur = (e) => !!e && e.offsetParent !== null && !e.disabled;
    const modal = q('#modal:not([hidden])');
    if (modal && modal.querySelector('#bDevam')) return 'el-sonu';
    let e = q('#kozPanel:not([hidden]) [data-r]'); if (gorunur(e)) { e.click(); return 'koz'; }
    e = q('#ihalePanel:not([hidden]) [data-d="6"]'); if (!gorunur(e)) e = q('#ihalePanel:not([hidden]) [data-d]:not([disabled])');
    if (gorunur(e)) { e.click(); return 'ihale'; }
    e = q('#elSen .kart.yasal'); if (gorunur(e)) { e.click(); return 'kart'; }
    return 'bekle';
  })()`,
  'pis-yedili': `(() => {
    const q = (s) => document.querySelector(s);
    const gorunur = (e) => !!e && e.offsetParent !== null && !e.disabled;
    const modal = q('#modal:not([hidden])');
    if (modal) {
      if (modal.querySelector('#bDevam')) return 'el-sonu';
      const r = modal.querySelector('[data-r]'); if (gorunur(r)) { r.click(); return 'renk'; }
    }
    let e = q('#elSen .kart.yasal'); if (gorunur(e)) { e.click(); return 'kart'; }
    e = q('#deste.parla'); if (gorunur(e)) { e.click(); return 'cek'; }
    e = q('#bPas:not([hidden])'); if (gorunur(e) && !q('#elSen .kart.yasal')) { e.click(); return 'pas'; }
    return 'bekle';
  })()`,
  pisti: `(() => {
    const q = (s) => document.querySelector(s);
    const modal = q('#modal:not([hidden])');
    if (modal && modal.querySelector('#bDevam')) return 'el-sonu';
    const el = q('#elSen');
    const e = q('#elSen .kart');
    if (el && el.classList.contains('oynanabilir') && e) { e.click(); return 'kart'; }
    return 'bekle';
  })()`,
  'duz-okey': `(() => {
    const modal = document.querySelector('#modal:not([hidden])');
    if (modal && modal.querySelector('#bDevam')) return 'el-sonu';
    return 'bekle';
  })()`,
  okey101: `(() => {
    const modal = document.querySelector('#modal:not([hidden])');
    if (modal && modal.querySelector('#bDevam')) return 'el-sonu';
    return 'bekle';
  })()`,
};

async function oyunBasi(page, oyun) {
  await page.waitForSelector('#masa.acik', { timeout: 20000 });
  if (oyun === 'batak' || oyun === 'pis-yedili' || oyun === 'pisti') {
    await page.waitForFunction(() => document.querySelectorAll('#elSen .kart').length > 0, null, { timeout: 20000 });
  }
  await page.waitForTimeout(oyun === 'duz-okey' || oyun === 'okey101' ? 250 : 450);
}

async function elSonunaOyna(page, oyun, sinirMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < sinirMs) {
    const durum = await page.evaluate(tiklama[oyun]);
    if (durum === 'el-sonu') return true;
    await page.waitForTimeout(durum === 'bekle' ? 100 : 40);
  }
  return false;
}

async function tarayiciAc() {
  try { return await chromium.launch(); }
  catch (e) {
    for (const executablePath of ['/usr/bin/chromium-browser', '/usr/bin/chromium', '/usr/bin/google-chrome']) {
      if (!existsSync(executablePath)) continue;
      return chromium.launch({ executablePath, args: ['--no-sandbox'] });
    }
    throw e;
  }
}

async function r3Kontrol(page, rapor, ekran, boyut) {
  const d = await page.evaluate(DENETIM);
  for (const x of d.tasan) rapor.push({ oyun: 'batak', ekran, boyut, sorun: 'ekran dışı: ' + x });
  for (const x of d.kucuk) rapor.push({ oyun: 'batak', ekran, boyut, sorun: 'küçük yazı: ' + x });
  for (const x of await page.evaluate(r3Denetim)) rapor.push({ oyun: 'batak', ekran, boyut, sorun: x });
}

async function buyukYaziBitir(page) {
  await page.waitForFunction(() => {
    const e = document.querySelector('#buyukYazi');
    return !e || !e.classList.contains('goster') || getComputedStyle(e).opacity === '0';
  }, null, { timeout: 3000 }).catch(() => {});
  await page.evaluate(() => { const e = document.querySelector('#buyukYazi'); if (e) { e.classList.remove('goster'); e.innerHTML = ''; } });
}

async function r3Batak(tarayici, port, sag, rapor) {
  await mkdir(CIKTI_R3, { recursive: true });
  const kaydet = async (page, ad, boyut) => {
    await buyukYaziBitir(page);
    await page.waitForTimeout(200);
    await page.screenshot({ path: path.join(CIKTI_R3, `${ad}_${boyut.ad}.png`) });
    await r3Kontrol(page, rapor, 'r3-' + ad, boyut.ad);
  };
  for (const boyut of BOYUTLAR_R3) {
    const ctx = await tarayici.newContext({ viewport: { width: boyut.w, height: boyut.h }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') rapor.push({ oyun: 'batak', ekran: 'r3', boyut: boyut.ad, sorun: 'konsol: ' + m.text() }); });
    page.on('pageerror', (e) => rapor.push({ oyun: 'batak', ekran: 'r3', boyut: boyut.ad, sorun: 'sayfa hatası: ' + e.message }));
    await page.route('**/playgama-bridge.js', (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: sag }));
    await page.addInitScript(() => { window.__sahteAyar = { dil: 'tr', ses: false }; });
    await page.goto(`http://127.0.0.1:${port}/batak/index.html?hiz=0.25&tohum=4`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ana.acik', { timeout: 20000 });
    await page.click('#bOyna');
    const bekleAdim = async (n) => {
      await page.waitForFunction((n) => {
        const e = document.querySelector('.ogr-adim');
        return !!(e && e.textContent.includes(n + '/5') && document.querySelector('.ogr-balon'));
      }, n, { timeout: 30000 });
    };
    await bekleAdim(1); await kaydet(page, 'ogretici_1_kartlar', boyut);
    await page.click('.ogr-balon .ogr-dugme');
    await bekleAdim(2); await kaydet(page, 'ogretici_2_ihale', boyut);
    await page.click('#ihalePanel [data-d="5"]');
    await bekleAdim(3); await kaydet(page, 'ogretici_3_koz', boyut);
    await page.click('#kozPanel [data-r="maca"]');
    await bekleAdim(4); await kaydet(page, 'ogretici_4_oyna', boyut);
    await page.evaluate(() => document.querySelector('#elSen .kart.yasal').click());
    await bekleAdim(5); await kaydet(page, 'ogretici_5_al', boyut);
    await page.click('.ogr-balon .ogr-dugme');
    await page.waitForFunction(() => !document.querySelector('.ogr-kok') && document.querySelectorAll('#elSen .kart').length === 13, null, { timeout: 30000 });
    await page.waitForTimeout(500);
    await kaydet(page, 'ogretici_6_yeni_el', boyut);
    await ctx.close();
  }
  for (const boyut of BOYUTLAR_R3) {
    const ctx = await tarayici.newContext({ viewport: { width: boyut.w, height: boyut.h }, deviceScaleFactor: 1, reducedMotion: 'no-preference' });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') rapor.push({ oyun: 'batak', ekran: 'r3-elleri-ac', boyut: boyut.ad, sorun: 'konsol: ' + m.text() }); });
    page.on('pageerror', (e) => rapor.push({ oyun: 'batak', ekran: 'r3-elleri-ac', boyut: boyut.ad, sorun: 'sayfa hatası: ' + e.message }));
    await page.route('**/playgama-bridge.js', (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: sag }));
    await page.route('**/batak/js/main.js', (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: readFileSync(path.join(KOK, 'batak/js/main.js'), 'utf8') + EK_BATAK_TEST }));
    await page.addInitScript(() => {
      try { localStorage.setItem('__sahte_depo', JSON.stringify({ 'batak.v1': JSON.stringify({ ogrGoruldu: true, ayar: { ses: false, muzik: false } }) })); } catch (e) { /* yoksay */ }
      window.__sahteAyar = { dil: 'tr', ses: false };
    });
    await page.goto(`http://127.0.0.1:${port}/batak/index.html?hiz=1&tohum=4`, { waitUntil: 'load', timeout: 30000 });
    await page.waitForSelector('#ana.acik', { timeout: 20000 });
    await page.waitForFunction(() => !!window.__batakTest, null, { timeout: 20000 });
    await page.click('#bOyna');
    await page.waitForSelector('#ihalePanel [data-d="13"]:not([disabled])', { timeout: 20000 });
    await page.click('#ihalePanel [data-d="13"]');
    await page.waitForSelector('#kozPanel [data-r="maca"]', { timeout: 20000 });
    await page.click('#kozPanel [data-r="maca"]');
    await page.evaluate(() => window.__batakTest.kur());
    await page.waitForSelector('#bHepsiniAc:not([hidden])', { timeout: 20000 });
    await kaydet(page, 'elleri_ac_0_hazir', boyut);
    await page.evaluate(() => document.querySelector('#bHepsiniAc').click());
    await page.waitForSelector('#hepsiAc:not([hidden]) .kart', { timeout: 5000 });
    await kaydet(page, 'elleri_ac_1_acildi', boyut);
    await page.waitForFunction(() => { const e = document.querySelector('#hepsiAc .kart'); return !!e && !!e.style.animation; }, null, { timeout: 5000 });
    await page.waitForTimeout(80);
    await page.screenshot({ path: path.join(CIKTI_R3, `elleri_ac_2_toplanir_${boyut.ad}.png`) });
    await r3Kontrol(page, rapor, 'r3-elleri_ac_2_toplanir', boyut);
    await page.waitForFunction(() => window.__batakTest.durum().sayac === 1, null, { timeout: 5000 });
    await kaydet(page, 'elleri_ac_3_sayac', boyut);
    await page.waitForSelector('.kut-kok .kut-yazi', { timeout: 10000 });
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(CIKTI_R3, `elleri_ac_4_kutlama_${boyut.ad}.png`) });
    await r3Kontrol(page, rapor, 'r3-elleri_ac_4_kutlama', boyut);
    await page.waitForSelector('#modal:not([hidden])', { timeout: 15000 });
    await kaydet(page, 'elleri_ac_5_el_sonu', boyut);
    await ctx.close();
  }
}

async function main() {
  const secilen = process.argv.slice(2);
  const oyunlar = secilen.length ? secilen.filter((x) => OYUNLAR[x]) : Object.keys(OYUNLAR);
  if (!oyunlar.length) throw new Error('Bilinmeyen oyun: ' + secilen.join(', '));

  const sag = readFileSync(SAHTE_BRIDGE, 'utf8');
  await mkdir(CIKTI, { recursive: true });
  for (const oyun of oyunlar) await mkdir(path.join(CIKTI, oyun), { recursive: true });

  const sunucu = await sunucuBaslat();
  const port = sunucu.address().port;
  const tarayici = await tarayiciAc();
  const rapor = [];
  try {
    for (const oyun of oyunlar) {
      const ayar = OYUNLAR[oyun];
      for (const boyut of BOYUTLAR) {
        const ctx = await tarayici.newContext({ viewport: { width: boyut.w, height: boyut.h }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
        const page = await ctx.newPage();
        let ekran = 'ana-menü';
        page.on('console', (m) => { if (m.type() === 'error') rapor.push({ oyun, ekran, boyut: boyut.ad, sorun: 'konsol: ' + m.text() }); });
        page.on('pageerror', (e) => rapor.push({ oyun, ekran, boyut: boyut.ad, sorun: 'sayfa hatası: ' + e.message }));
        await page.route('**/playgama-bridge.js', (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: sag }));
        await page.addInitScript(({ depo }) => {
          try { localStorage.setItem('__sahte_depo', JSON.stringify(depo)); } catch (e) { /* yoksay */ }
          window.__sahteAyar = { dil: 'tr', ses: false };
        }, { depo: ayar.depo });

        const url = `http://127.0.0.1:${port}/${oyun}/index.html?${ayar.sorgu}`;
        await page.goto(url, { waitUntil: 'load', timeout: 30000 });
        await page.waitForSelector('#ana.acik', { timeout: 20000 });
        await page.waitForTimeout(400);

        const cek = async (ad) => {
          const dosya = path.join(CIKTI, oyun, `${ad}_${boyut.ad}.png`);
          await page.waitForTimeout(250);
          await page.screenshot({ path: dosya });
          const d = await page.evaluate(DENETIM);
          for (const x of d.tasan) rapor.push({ oyun, ekran: ad, boyut: boyut.ad, sorun: 'ekran dışı: ' + x });
          for (const x of d.ortusan) rapor.push({ oyun, ekran: ad, boyut: boyut.ad, sorun: 'örtüşme: ' + x });
          for (const x of d.kucuk) rapor.push({ oyun, ekran: ad, boyut: boyut.ad, sorun: 'küçük yazı: ' + x });
          return dosya;
        };

        await cek('ana_menu');
        await page.click('#bOyna');
        await oyunBasi(page, oyun);
        ekran = 'oyun-başı';
        await cek('oyun_basi');

        ekran = 'el-sonu';
        const bitti = await elSonunaOyna(page, oyun, 120000);
        if (bitti) {
          await page.waitForTimeout(500);
          await cek('el_sonu');
        } else {
          rapor.push({ oyun, ekran, boyut: boyut.ad, sorun: 'el sonuna ulaşılamadı (zaman aşımı); yalnız ilk iki ekran alındı' });
        }
        await ctx.close();
      }
    }
    if (oyunlar.includes('batak')) await r3Batak(tarayici, port, sag, rapor);
  } finally {
    await tarayici.close();
    await new Promise((r) => sunucu.close(r));
  }

  const satirlar = rapor.map((x) => `| ${x.oyun} | ${x.ekran} | ${x.boyut} | ${String(x.sorun).replace(/\|/g, '\\|')} |`);
  const icerik = [
    '# Ekran görüntüsü raporu',
    '',
    `Üretim: ${new Date().toISOString()}`,
    `Oyunlar: ${oyunlar.join(', ')} · Boyutlar: ${BOYUTLAR.map((b) => `${b.ad} ${b.w}x${b.h}`).join(', ')}`,
    '',
    rapor.length ? '| Oyun | Ekran | Boyut | Sorun |' : 'Sorun bulunamadı.',
    ...(rapor.length ? ['|---|---|---|---|', ...sinirla(satirlar, 500)] : []),
    '',
  ].join('\n');
  await writeFile(RAPOR, icerik);
  console.log(`${rapor.length} sorun → ${path.relative(process.cwd(), RAPOR)}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
