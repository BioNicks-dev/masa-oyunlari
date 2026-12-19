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

async function main() {
  const secilen = process.argv.slice(2);
  const oyunlar = secilen.length ? secilen.filter((x) => OYUNLAR[x]) : Object.keys(OYUNLAR);
  if (!oyunlar.length) throw new Error('Bilinmeyen oyun: ' + secilen.join(', '));

  const sag = readFileSync(SAHTE_BRIDGE, 'utf8');
  await mkdir(CIKTI, { recursive: true });
  for (const oyun of oyunlar) await mkdir(path.join(CIKTI, oyun), { recursive: true });

  const sunucu = await sunucuBaslat();
  const port = sunucu.address().port;
  const tarayici = await chromium.launch();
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
