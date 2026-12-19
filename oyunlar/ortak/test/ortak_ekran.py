# Playwright: yeni yazı tipi (Rubik) yükleniyor mu, konsol hatası var mı, düğme/metin boyutları, ses motoru, öğretici/zar/deste demoları, test_paket menüsü.
# Sunucu: oyunlar/ klasöründe `python3 -m http.server 8812 --bind 127.0.0.1`.  Kullanım: python3 ortak_ekran.py
import sys, json
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ortak_yardimci import *
from playwright.sync_api import sync_playwright
OUT = str(KOK.parent.parent / 'ekran-goruntuleri' / 'ortak') + '/'
U = f'http://127.0.0.1:{PORT}'
OLC = """() => {
  const k = [...document.querySelectorAll('button, .dugme')].filter(b => b.offsetParent !== null && b.textContent.trim().length > 1).map(b => ({t: b.textContent.trim().slice(0,18), px: parseFloat(getComputedStyle(b).fontSize), w: getComputedStyle(b).fontWeight, f: getComputedStyle(b).fontFamily.slice(0,12)}));
  return { kucukDugme: k.filter(x => x.px < 18), toplam: k.length, sayfaTasma: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1,
    font: [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family + ' ' + f.weight), rubikOk: document.fonts.check('800 18px Rubik') };
}"""
sonuc = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for oyun in ['pisti', 'batak', 'pis-yedili', 'duz-okey', 'okey101']:
        for (w, h, ad) in [(390, 844, 'dikey'), (844, 390, 'yatay'), (700, 700, 'kare')]:
            ctx, pg, logs, dis = sayfa_ac(b, oyun, 'lang=tr', w, h, sahte=True)
            pg.wait_for_selector('.ekran.acik', timeout=15000); pg.wait_for_timeout(700)
            o = pg.evaluate(OLC); o['konsol'] = logs; o['disIstek'] = dis
            sonuc[f'{oyun}_{ad}'] = o
            if ad == 'dikey' or oyun in ('pisti', 'duz-okey'): pg.screenshot(path=OUT + f'{oyun}_menu_{ad}.png')
            ctx.close()
    # ses motoru: tek müzik kaynağı, filtre
    ctx, pg, logs, dis = sayfa_ac(b, 'pisti', 'lang=en', 390, 844, sahte=True)
    pg.wait_for_selector('.ekran.acik'); pg.mouse.click(200, 400); pg.wait_for_timeout(3500)
    sonuc['ses'] = {'konsol': logs, 'ogg': [d for d in dis if '.ogg' in d]}
    ctx.close()
    # test_paket menüsü
    ctx = b.new_context(viewport={'width': 390, 'height': 700}); pg = ctx.new_page(); logs = []
    pg.on('console', lambda m: logs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: logs.append(str(e)))
    pg.goto(U + '/test_paket/index.html'); pg.screenshot(path=OUT + 'test_paket_menu.png')
    pg.click('text=Pisti'); pg.wait_for_timeout(2500)
    fr = pg.frame_locator('#cerceve'); fr.locator('.ekran.acik').wait_for(timeout=15000)
    sonuc['test_paket'] = {'oyunda': pg.evaluate("document.body.classList.contains('oyunda')"), 'cubukGorunur': pg.locator('#geri').is_visible(), 'iframeH': pg.evaluate("document.getElementById('cerceve').getBoundingClientRect().height")}
    pg.screenshot(path=OUT + 'test_paket_oyunda.png')
    pg.click('#geri'); pg.wait_for_timeout(300)
    sonuc['test_paket']['menuyeDondu'] = pg.evaluate("!document.body.classList.contains('oyunda')") and pg.locator('text=Batak').is_visible()
    pg.click('text=Okey >> nth=0'); pg.wait_for_timeout(2500); pg.frame_locator('#cerceve').locator('.ekran.acik').wait_for(timeout=15000)
    sonuc['test_paket']['okeyAcildi'] = True; pg.click('#geri')
    sonuc['test_paket']['konsol'] = logs; ctx.close()
    b.close()
print(json.dumps(sonuc, ensure_ascii=False, indent=1))
