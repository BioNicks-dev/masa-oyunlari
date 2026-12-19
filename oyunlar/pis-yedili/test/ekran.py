# Playwright ekran görüntüsü / duman testi (Pis Yedili). Sunucu: oyunlar/ klasöründe `python3 -m http.server 8812 --bind 127.0.0.1`
# Kullanım: python3 ekran.py [dikey|yatay|kare|kucuk ...]
import sys, pathlib, time, json
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'ortak' / 'test'))
from ortak_yardimci import sayfa_ac
from playwright.sync_api import sync_playwright

OUT = pathlib.Path(__file__).resolve().parents[2] / 'ekran-goruntuleri' / 'pis-yedili'
BOYUT = {'dikey': (390, 844), 'yatay': (1280, 720), 'kare': (600, 600), 'kucuk': (360, 360)}

def tikla(pg, sel):
    pg.evaluate("(s) => document.querySelector(s).click()", sel)

def ogr_yap(pg, ad, foto):
    """Öğreticiyi gerçek tıklamayla sonuna kadar oynar; her adımda ekran görüntüsü."""
    for adim in range(1, 6):
        pg.wait_for_selector('.ogr-balon', timeout=8000)
        pg.wait_for_timeout(700)
        if foto: pg.screenshot(path=str(OUT / f'rev_ogretici{adim}_{ad}.png'))
        if adim == 4:
            tikla(pg, '#deste')
        else:
            pg.wait_for_selector('#elSen .kart.yasal', timeout=8000)
            tikla(pg, '#elSen .kart.yasal')
        if adim == 3:
            pg.wait_for_selector('#modal:not([hidden]) [data-r]', timeout=5000)
            pg.wait_for_timeout(500)
            if foto: pg.screenshot(path=str(OUT / f'rev_ogretici3b_{ad}.png'))
            tikla(pg, '#modal [data-r="kupa"]')
        pg.wait_for_timeout(2600 if adim in (2, 3) else 1800)

def calis(ad, tam=True):
    w, h = BOYUT[ad]
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx, pg, logs, dis = sayfa_ac(b, 'pis-yedili', 'lang=tr', w, h, sahte=True)
        pg.add_init_script("window.__sahteAyar = { dil: 'tr' }")
        pg.reload()
        pg.wait_for_selector('#ana.acik', timeout=15000)
        pg.screenshot(path=str(OUT / f'rev_menu_{ad}.png'))
        tikla(pg, '#bOyna')
        ogr_yap(pg, ad, tam)
        pg.wait_for_selector('#masa.acik')
        # gerçek oyun
        t0 = time.time(); sayac = 0; efekt = False; rehber = False
        while time.time() - t0 < 90:
            d = pg.evaluate("""() => {
              const m = document.querySelector('#modal:not([hidden])');
              if (m) { if (m.querySelector('#bTekrar')) return 'oyunsonu'; const b = m.querySelector('#bDevam'); if (b) return 'elsonu'; const r = m.querySelector('[data-r]'); if (r) { r.click(); return 'renk'; } return 'modal'; }
              const y = document.querySelector('#elSen .kart.yasal'); if (y) { y.click(); return 'kart'; }
              const de = document.querySelector('#deste.parla'); if (de) { de.click(); return 'cek'; }
              const pas = document.querySelector('#bPas:not([hidden])'); if (pas && !document.querySelector('#elSen .kart.yasal')) { pas.click(); return 'pas'; }
              return 'bekle'; }""")
            if not efekt and tam and pg.evaluate("(() => { const a = document.querySelector('#buyukYazi .etki-ana'); return !!a && /^(7|8|10|Vale|As)/.test(a.textContent) && !a.textContent.includes('bitirdin') && parseFloat(getComputedStyle(document.querySelector('#buyukYazi')).opacity) > .9; })()"):
                pg.wait_for_timeout(150); pg.screenshot(path=str(OUT / f'rev_etki_{ad}.png')); efekt = True
            if d == 'kart': sayac += 1
            if sayac >= 4 and d == 'bekle' and not rehber and tam and pg.evaluate("document.querySelector('#modal').hidden && document.querySelector('#buyukYazi').innerHTML === ''"):
                pg.screenshot(path=str(OUT / f'rev_orta_{ad}.png'))
                tikla(pg, '#bKartlar'); pg.wait_for_timeout(400)
                pg.screenshot(path=str(OUT / f'rev_rehber_{ad}.png'))
                tikla(pg, '#modalKapat'); rehber = True
            if d == 'elsonu':
                pg.wait_for_timeout(400); pg.screenshot(path=str(OUT / f'rev_elsonu_{ad}.png')); break
            pg.wait_for_timeout(120)
        # taşma denetimi
        tasma = pg.evaluate("() => [document.documentElement.scrollWidth > innerWidth, document.documentElement.scrollHeight > innerHeight]")
        print(ad, 'tasma', tasma, 'konsol', logs, 'dis', dis)
        b.close()

if __name__ == '__main__':
    for ad in (sys.argv[1:] or list(BOYUT)):
        calis(ad)
