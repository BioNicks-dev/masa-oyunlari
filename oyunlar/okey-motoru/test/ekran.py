# Playwright: 3 (+1) ekran boyutunda ana ekran / oyun ortası / el sonu görüntüsü + taşma ve üst üste binme denetimi.
# Kullanım: python3 ekran.py <oyun klasörü adı> [port]
import sys, json
from playwright.sync_api import sync_playwright
oyun = sys.argv[1]; port = sys.argv[2] if len(sys.argv) > 2 else '8801'
BOYUT = {'dikey_390x844': (390, 844), 'kare_800x800': (800, 800), 'masaustu_1280x720': (1280, 720), 'yatay_844x390': (844, 390)}
KOK = f'/home/claude/oyunlar/ekran-goruntuleri/{oyun}'
import os; os.makedirs(KOK, exist_ok=True)
KONTROL = """() => {
  const W = innerWidth, H = innerHeight, sorun = [];
  const se = document.scrollingElement;
  if (se.scrollHeight > H + 1 || se.scrollWidth > W + 1) sorun.push('sayfa kaydirmasi ' + se.scrollWidth + 'x' + se.scrollHeight);
  const gorunur = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none'; };
  const ic = (sel) => { for (const e of document.querySelectorAll(sel)) { if (!gorunur(e)) continue; const r = e.getBoundingClientRect();
      if (r.left < -1 || r.top < -1 || r.right > W + 1 || r.bottom > H + 1) sorun.push('tasma: ' + sel + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round)); } };
  const acik = document.querySelector('.ekran.acik'); const mod = document.querySelector('#modal:not([hidden])');
  const kapsam = mod ? '#modalKutu, .modal-x' : (acik ? '#' + acik.id + ' ' : '');
  if (mod) ic('#modalKutu'); 
  if (acik && acik.id === 'masa') {
    ['.ust-serit', '.rakipler', '.orta', '.sira-serit', '.alt-alan', '.istaka', '.ikonlar', '.oyuncu-kutu', '.hucre', '#acikPerler', '.dugme-sira'].forEach(ic);
    const bloklar = ['.ust-serit', '.rakipler', '.orta', '.alt-alan'].map((s) => document.querySelector(s)).filter(Boolean).map((e) => e.getBoundingClientRect());
    for (let i = 0; i < bloklar.length; i++) for (let j = i + 1; j < bloklar.length; j++) { const a = bloklar[i], b = bloklar[j];
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) sorun.push('ust uste: blok ' + i + ' ve ' + j); }
    // orta alandaki hücreler birbirini ezmesin
    const h = [...document.querySelectorAll('.orta .hucre')].filter(gorunur).map((e) => e.getBoundingClientRect());
    for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) { const a = h[i], b = h[j];
      if (a.left < b.right - 2 && b.left < a.right - 2 && a.top < b.bottom - 2 && b.top < a.bottom - 2) sorun.push('hucre ust uste ' + i + ',' + j); }
    const o = document.querySelector('.orta').getBoundingClientRect();
    for (const e of document.querySelectorAll('.orta .hucre, #acikPerler')) { if (!gorunur(e)) continue; const r = e.getBoundingClientRect();
      if (r.top < o.top - 2 || r.bottom > o.bottom + 2 || r.left < o.left - 2 || r.right > o.right + 2) sorun.push('orta tasmasi: ' + (e.id || e.className) + ' ' + [r.left, r.top, r.right, r.bottom].map(Math.round) + ' orta ' + [o.left, o.top, o.right, o.bottom].map(Math.round)); }
    // metin taşması
    for (const e of document.querySelectorAll('.oyuncu-kutu .ad, .sira-serit, .kucuk-dugme')) { if (!gorunur(e)) continue; if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow === 'hidden') sorun.push('metin kesildi: ' + e.textContent.trim().slice(0, 24)); }
  }
  return sorun;
}"""
sonuc = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for ad, (w, h) in BOYUT.items():
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=(w < 500 or h < 500), is_mobile=False)
        pg = ctx.new_page(); logs = []
        pg.on('console', lambda m: logs.append((m.type, m.text)) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: logs.append(('pageerror', str(e))))
        s = []
        pg.goto(f'http://127.0.0.1:{port}/{oyun}/index.html?tohum=31'); pg.wait_for_function('window.__okeyHazir===true')
        s += ['ana: ' + x for x in pg.evaluate(KONTROL)]
        pg.screenshot(path=f'{KOK}/ana_{ad}.png')
        pg.click('#bNasil'); pg.wait_for_timeout(100); s += ['nasil: ' + x for x in pg.evaluate(KONTROL)]; pg.screenshot(path=f'{KOK}/nasil_{ad}.png')
        pg.click('#nasilX'); pg.click('#bAyarlar'); pg.wait_for_timeout(100); s += ['ayar: ' + x for x in pg.evaluate(KONTROL)]; pg.screenshot(path=f'{KOK}/ayarlar_{ad}.png')
        pg.click('#ayarX')
        pg.click('#bOyna'); pg.wait_for_timeout(300)
        pg.screenshot(path=f'{KOK}/ipucu_{ad}.png')
        pg.wait_for_selector('#deste.alinabilir', timeout=30000)
        pg.click('#deste'); pg.wait_for_function("document.querySelector('#bAt')&&document.querySelector('#siraSerit').textContent.length>0 && !document.querySelector('#hizliIpucu').hidden===false || true")
        pg.wait_for_timeout(500)
        # 101'de açma + işleme için ek adım oyun başına tanımlı değil; yalnız diz
        try: pg.click('#bPer')
        except Exception: pass
        pg.wait_for_timeout(200)
        s += ['oyun: ' + x for x in pg.evaluate(KONTROL)]
        pg.screenshot(path=f'{KOK}/oyun_{ad}.png')
        # menü penceresi
        pg.click('#bMenu'); pg.wait_for_timeout(150); s += ['menu: ' + x for x in pg.evaluate(KONTROL)]; pg.screenshot(path=f'{KOK}/duraklat_{ad}.png'); pg.click('#modalX')
        # el sonu: hızlı kip 2
        pg.goto(f'http://127.0.0.1:{port}/{oyun}/index.html?tohum=31&hizli=2'); pg.wait_for_function('window.__okeyHazir===true')
        pg.click('#bOyna'); pg.wait_for_selector('#modal:not([hidden]) #bDevam', timeout=120000); pg.wait_for_timeout(1500)
        s += ['elsonu: ' + x for x in pg.evaluate(KONTROL)]
        pg.screenshot(path=f'{KOK}/elsonu_{ad}.png')
        sonuc[ad] = {'sorunlar': s, 'konsol': logs}
        ctx.close()
    b.close()
print(json.dumps(sonuc, indent=1, ensure_ascii=False))
