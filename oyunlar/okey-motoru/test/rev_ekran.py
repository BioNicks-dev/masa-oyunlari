# Kullanım: python3 rev_ekran.py <oyun> [boyut ...]   Ekran görüntüleri: ekran-goruntuleri/<oyun>/rev_*.png
import sys, os, json, time
sys.path.insert(0, os.path.dirname(__file__))
from rev_ortak import *
from playwright.sync_api import sync_playwright
oyun = sys.argv[1]; secilen = sys.argv[2:] or list(BOYUTLAR)
cikti = os.path.join(KOK, 'ekran-goruntuleri', oyun); os.makedirs(cikti, exist_ok=True)
srv, port = sunucu_baslat(); sorun = []
def kaydet(pg, ad): pg.screenshot(path=os.path.join(cikti, f'rev_{ad}.png'))
with sync_playwright() as p:
    b = p.chromium.launch()
    for ad in secilen:
        w, h = BOYUTLAR[ad]
        pg, logs = sayfa(b, port, oyun, 'dil=tr&tohum=5&ogretici=0', w, h)
        kaydet(pg, f'{ad}_menu')
        pg.click('#bOyna')
        pg.wait_for_selector('.gdz', timeout=5000); pg.wait_for_timeout(1500); kaydet(pg, f'{ad}_zar')
        pg.wait_for_selector('#deste.alinabilir, #bAt', state='attached', timeout=15000)
        pg.wait_for_function("document.querySelector('#deste.alinabilir')", timeout=20000)
        pg.wait_for_timeout(300); kaydet(pg, f'{ad}_oyun')
        for x in tasma_denetle(pg): sorun.append((ad, 'oyun', x))
        pg.close()
    b.close()
print(json.dumps(sorun, ensure_ascii=False, indent=1)); print('bitti')
