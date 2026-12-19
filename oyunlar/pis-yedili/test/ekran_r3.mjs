import http from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = path.join(KOK, 'ekran-goruntuleri', 'pis-yedili', 'r3');
const SAHTE = readFileSync(path.join(KOK, 'ortak', 'test', 'bridge_sahte.js'), 'utf8');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.ogg': 'audio/ogg', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };

function sunucuBaslat() {
  const s = http.createServer((istek, yanit) => {
    const url = new URL(istek.url, 'http://127.0.0.1');
    let dosya = path.normalize(path.join(KOK, decodeURIComponent(url.pathname)));
    if (!dosya.startsWith(KOK)) { yanit.writeHead(403); yanit.end(); return; }
    if (url.pathname.endsWith('/')) dosya = path.join(dosya, 'index.html');
    if (!existsSync(dosya)) { yanit.writeHead(404); yanit.end('yok'); return; }
    yanit.writeHead(200, { 'content-type': MIME[path.extname(dosya).toLowerCase()] || 'application/octet-stream' });
    createReadStream(dosya).pipe(yanit);
  });
  return new Promise((r) => s.listen(0, '127.0.0.1', () => r(s)));
}

const TIKLA = `(() => {
  const q = (s) => document.querySelector(s);
  const gorunur = (e) => !!e && e.offsetParent !== null && !e.disabled;
  const modal = q('#modal:not([hidden])');
  if (modal) {
    if (modal.querySelector('#bDevam')) { modal.querySelector('#bDevam').click(); return 'el-sonu'; }
    if (modal.querySelector('#bTekrar')) { modal.querySelector('#bTekrar').click(); return 'oyun-sonu'; }
    const r = modal.querySelector('[data-r]'); if (gorunur(r)) { r.click(); return 'renk'; }
    return 'modal';
  }
  let e = q('#elSen .kart.yasal'); if (gorunur(e)) { e.click(); return 'kart'; }
  e = q('#deste.parla'); if (gorunur(e)) { e.click(); return 'cek'; }
  e = q('#bPas:not([hidden])'); if (gorunur(e) && !q('#elSen .kart.yasal')) { e.click(); return 'pas'; }
  return 'bekle';
})()`;

const DURUM = `(() => {
  const e = document.querySelector('#buyukYazi');
  const a = e && e.querySelector('.etki-ana');
  if (!a) return null;
  const ana = a.textContent.trim();
  const tur = ana.startsWith('7:') ? '7' : ana.startsWith('8:') ? '8' : ana.startsWith('10:') ? '10' : ana.startsWith('Vale:') ? 'vale' : ana.startsWith('As:') ? 'as' : null;
  if (!tur) return null;
  const op = parseFloat(getComputedStyle(e).opacity) || 0;
  const b = document.querySelector('.kutu-sonuc');
  return { tur, ana, op, rozet: b ? b.textContent.trim() : '', rozetGorunur: !!b && getComputedStyle(b).display !== 'none' };
})()`;

const ADLAR = { 7: 'etki_7_dikey.png', 8: 'etki_8_dikey.png', 10: 'etki_10_dikey.png', vale: 'etki_vale_dikey.png', as: 'etki_as_dikey.png' };

async function main() {
  await mkdir(OUT, { recursive: true });
  const sunucu = await sunucuBaslat();
  const port = sunucu.address().port;
  const tarayici = await chromium.launch();
  const kalan = new Set(Object.keys(ADLAR));
  const bulunan = new Map();
  const hatalar = [];
  try {
    for (const tohum of [5, 7, 11, 13, 17, 19, 23, 29]) {
      if (!kalan.size) break;
      const ctx = await tarayici.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
      const pg = await ctx.newPage();
      pg.on('pageerror', (e) => hatalar.push(e.message));
      pg.on('console', (m) => { if (m.type() === 'error') hatalar.push(m.text()); });
      await pg.route('**/playgama-bridge.js', (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body: SAHTE }));
      await pg.addInitScript(() => {
        try { localStorage.setItem('__sahte_depo', JSON.stringify({ ogretici_pisyedili: 'true' })); } catch (e) {}
        window.__sahteAyar = { dil: 'tr', ses: false };
      });
      await pg.goto(`http://127.0.0.1:${port}/pis-yedili/index.html?hiz=0.5&tohum=${tohum}`, { waitUntil: 'load', timeout: 30000 });
      await pg.waitForSelector('#ana.acik', { timeout: 20000 });
      await pg.click('#bOyna');
      await pg.waitForSelector('#masa.acik', { timeout: 20000 });
      const t0 = Date.now();
      while (kalan.size && Date.now() - t0 < 50000) {
        const d = await pg.evaluate(DURUM);
        if (d && kalan.has(d.tur) && d.op > 0.8 && d.rozetGorunur) {
          await pg.screenshot({ path: path.join(OUT, ADLAR[d.tur]) });
          kalan.delete(d.tur);
          bulunan.set(d.tur, { tohum, ...d });
          console.log('yakalandi', d.tur, d.ana, '| rozet:', d.rozet);
        }
        await pg.evaluate(TIKLA);
        await pg.waitForTimeout(20);
      }
      await ctx.close();
    }
  } finally {
    await tarayici.close();
    await new Promise((r) => sunucu.close(r));
  }
  console.log('bulunan:', JSON.stringify([...bulunan.entries()]));
  if (hatalar.length) console.log('hatalar:', hatalar.slice(0, 5));
  if (kalan.size) { console.error('eksik:', [...kalan]); process.exit(1); }
}

main().catch((e) => { console.error(e); process.exit(1); });
