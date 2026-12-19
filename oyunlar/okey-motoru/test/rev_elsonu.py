# Kullanım: python3 rev_elsonu.py <oyun> : el sonu özetini dikey/yatay/kare ekran görüntüsü olarak alır (rev_<boyut>_elsonu.png)
import sys, os
sys.path.insert(0, os.path.dirname(__file__))
from rev_ortak import *
from playwright.sync_api import sync_playwright
oyun = sys.argv[1]
srv, port = sunucu_baslat()
cikti = os.path.join(KOK, 'ekran-goruntuleri', oyun)
os.makedirs(cikti, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch()
    for ad in ('dikey', 'yatay', 'kare'):
        w, h = BOYUTLAR[ad]
        pg, logs = sayfa(b, port, oyun, 'dil=tr&tohum=3&hizli=2&ogretici=0', w, h)
        pg.click('#bOyna'); pg.wait_for_selector('#bDevam', timeout=60000); pg.wait_for_timeout(400)
        pg.screenshot(path=os.path.join(cikti, f'rev_{ad}_elsonu.png'))
        print(ad, logs)
    b.close()
