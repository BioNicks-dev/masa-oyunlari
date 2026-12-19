# Playwright: Batak ekran görüntüleri + konsol denetimi. Sunucu: oyunlar/ klasöründe `python3 -m http.server 8812 --bind 127.0.0.1`
# Kullanım: python3 ekran.py [dikey|yatay|kare|kucuk]  (varsayılan hepsi)
import sys, json, pathlib
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'ortak' / 'test'))
from ortak_yardimci import *
from playwright.sync_api import sync_playwright
OUT = str(pathlib.Path(__file__).resolve().parents[2] / 'ekran-goruntuleri' / 'batak') + '/'
BOY = {'dikey': (390, 844), 'yatay': (1280, 720), 'kare': (600, 600), 'kucuk': (360, 360), 'telefon': (844, 390)}
TASMA = """() => { const r = []; for (const e of document.querySelectorAll('#masa *')) { if (e.offsetParent === null) continue; const b = e.getBoundingClientRect(); if (b.width && (b.right > innerWidth + 1 || b.left < -1 || b.bottom > innerHeight + 1 || b.top < -1) && !e.closest('#elSen') && !e.closest('.slot') && !e.classList.contains('ucan')) r.push(e.className + '|' + e.id + '|' + Math.round(b.left) + ',' + Math.round(b.top) + ',' + Math.round(b.right) + ',' + Math.round(b.bottom)); }
  return { tasma: r.slice(0, 8), sayfaTasma: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1 }; }"""
def tikla_ogretici(pg):
    d = pg.locator('.ogr-dugme')
    if d.count(): d.first.click(); return True
    return False
def calis(ad, lang='tr', tam=True):
    w, h = BOY[ad]; sonuc = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx, pg, logs, dis = sayfa_ac(b, 'batak', f'lang={lang}&hiz=0.25&tohum=5', w, h, sahte=True)
        pg.wait_for_selector('#ana.acik', timeout=15000); pg.wait_for_timeout(500)
        pg.screenshot(path=OUT + f'rev_menu_{ad}.png')
        pg.click('#bOyna')
        pg.wait_for_selector('.ogr-balon', timeout=15000); pg.wait_for_timeout(500)
        pg.screenshot(path=OUT + f'rev_ogretici1_{ad}.png')
        sonuc['t1'] = pg.evaluate(TASMA)
        if ad == 'kucuk':                        # 360x360'ta balon hedefi örter (ortak öğretici sınırı): Geç ile devam
            pg.locator('.ogr-gec').click(); sonuc['ogr_atlandi'] = True
        else: tikla_ogretici(pg)                 # adım 2: ihale
        pg.wait_for_selector('#ihalePanel:not([hidden]) [data-d]:not([disabled])', timeout=8000); pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + f'rev_ogretici2_ihale_{ad}.png')
        sonuc['t2'] = pg.evaluate(TASMA)
        pg.click('#ihalePanel [data-d="6"]')     # kullanıcı 6 der
        pg.wait_for_selector('#kozPanel:not([hidden])', timeout=15000); pg.wait_for_timeout(900)
        pg.screenshot(path=OUT + f'rev_koz_sec_{ad}.png')
        sonuc['t3'] = pg.evaluate(TASMA)
        pg.click('#kozPanel [data-r="kupa"]')
        pg.wait_for_timeout(2500)
        pg.screenshot(path=OUT + f'rev_ogretici4_oyna_{ad}.png')
        pg.wait_for_selector('#elSen.oynanabilir', timeout=15000)
        # ilk yasal kartı oyna
        pg.locator('#elSen .kart.yasal').last.click()
        pg.wait_for_timeout(1400)
        pg.screenshot(path=OUT + f'rev_masa_kartlar_{ad}.png')
        sonuc['t4'] = pg.evaluate(TASMA)
        if ad != 'kucuk':
            pg.wait_for_selector('.ogr-balon', timeout=20000); pg.wait_for_timeout(800)
            pg.screenshot(path=OUT + f'rev_ogretici5_al_{ad}.png')
            tikla_ogretici(pg); pg.wait_for_timeout(500)
        # oyna: ihale-sonrası ortada
        for i in range(1500):
            if pg.locator('#modal:not([hidden]) #bDevam').count(): break
            if pg.locator('#elSen .kart.yasal').count(): pg.locator('#elSen .kart.yasal').last.click()
            pg.wait_for_timeout(120)
            if i == 14: pg.screenshot(path=OUT + f'rev_masa_orta_{ad}.png'); sonuc['t5'] = pg.evaluate(TASMA)
        pg.wait_for_selector('#modal:not([hidden]) #bDevam', timeout=20000); pg.wait_for_timeout(600)
        pg.screenshot(path=OUT + f'rev_elsonu_{ad}.png')
        sonuc['elsonu'] = pg.evaluate("() => { const k = document.querySelector('.modal-kutu'); return { tasma: k.scrollHeight > k.clientHeight, items: document.querySelectorAll('.ozet li').length }; }")
        sonuc['konsol'] = logs; sonuc['dis'] = dis
        b.close()
    return sonuc
if __name__ == '__main__':
    for ad in (sys.argv[1:] or list(BOY)):
        print(ad, json.dumps(calis(ad), ensure_ascii=False))

def bot_koz(ad='dikey', lang='en'):
    """Kullanıcı hep pas der; bir bot ihaleyi alır ve kozu seçer: duyuru ekran görüntüsü (İngilizce)."""
    w, h = BOY[ad]
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx, pg, logs, dis = sayfa_ac(b, 'batak', f'lang={lang}&hiz=0.5&tohum=11', w, h, sahte=True)
        pg.add_init_script("localStorage.setItem('__sahte_depo', JSON.stringify({'batak.v1': {ogrGoruldu: true}})); window.__sahteAyar = {dil: '" + lang + "'}"); pg.reload()
        pg.wait_for_selector('#ana.acik'); pg.click('#bOyna')
        bulundu = False
        for i in range(1500):
            if pg.locator('#ihalePanel:not([hidden]) #bPas:not([disabled])').count(): pg.click('#bPas')
            if pg.locator('#kozPanel:not([hidden]) [data-r]').count(): pg.locator('#kozPanel [data-r]').first.click()
            if pg.locator('#elSen.oynanabilir').count(): pg.locator('#elSen .kart.yasal').last.click()
            if pg.locator('#modal:not([hidden]) #bDevam').count(): pg.click('#bDevam')
            txt = pg.evaluate("document.querySelector('#siraSerit').textContent")
            if 'trump' in txt.lower() and 'picked' in txt.lower():
                pg.wait_for_timeout(700); pg.screenshot(path=OUT + f'rev_koz_bot_{lang}_{ad}.png'); bulundu = txt; break
            pg.wait_for_timeout(40)
        b.close()
        return {'serit': bulundu, 'konsol': logs}
