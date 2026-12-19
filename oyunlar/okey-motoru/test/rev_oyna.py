# Kullanım: python3 rev_oyna.py <oyun> [hizli|elle|ogretici]
#  hizli: insan yerine bot, 3 boyutta tam oyun (konsol hatası ve takılma denetimi)
#  elle: gerçek tıklamayla bir el (zar animasyonu dahil), rakip taş sayıları doğrulanır, el sonu ekran görüntüsü
#  ogretici: öğreticiyi baştan sona tıklayarak oynar
import sys, os, json, time
sys.path.insert(0, os.path.dirname(__file__))
from rev_ortak import *
from playwright.sync_api import sync_playwright
oyun = sys.argv[1]; mod = sys.argv[2] if len(sys.argv) > 2 else 'hizli'
cikti = os.path.join(KOK, 'ekran-goruntuleri', oyun); os.makedirs(cikti, exist_ok=True)
srv, port = sunucu_baslat(); sonuc = []
def kaydet(pg, ad): pg.screenshot(path=os.path.join(cikti, f'rev_{ad}.png'))
def sayilar(pg):
    return pg.evaluate("""() => { const o = window.__okey; const oy = (typeof o.oyun === 'function') ? o.oyun() : o.oyun; const e = oy.el;
      const dom = [1,2,3].map(s => document.getElementById('el'+s).querySelectorAll('.tas.arka').length);
      return { dom, gercek: [1,2,3].map(s => e.eller[s].length), deste: e.deste.length, rozet: document.querySelector('.deste-rozet').textContent, sira: e.sira, asama: e.asama }; }""")
with sync_playwright() as p:
    b = p.chromium.launch()
    if mod == 'hizli':
        for i, (w, h) in enumerate([(390, 844), (800, 800), (1280, 720)]):
            for tohum in (3, 9):
                pg, logs = sayfa(b, port, oyun, f'tohum={tohum}&hizli=1&zorluk={["kolay","normal","usta"][i]}&baslangic=6' + ('&el=2' if oyun == 'okey101' else ''), w, h)
                pg.click('#bOyna'); t0 = time.time()
                try: pg.wait_for_selector('#modal:not([hidden]) #bTekrar', timeout=170000); ok = True
                except Exception: ok = False
                sonuc.append({'boyut': f'{w}x{h}', 'tohum': tohum, 'bitti': ok, 'sn': round(time.time() - t0, 1), 'konsol': logs})
                pg.close()
    elif mod == 'elle':
        pg, logs = sayfa(b, port, oyun, 'dil=tr&tohum=5&ogretici=0&hizlidagitim=1', 390, 844)
        pg.click('#bOyna')
        for tur in range(40):
            try: pg.wait_for_function("document.querySelector('#deste.alinabilir') || document.querySelector('#modal:not([hidden]) #bDevam:not([disabled])')", timeout=40000)
            except Exception as e: sonuc.append({'zaman_asimi': tur}); break
            if pg.query_selector('#modal:not([hidden]) #bDevam'): break
            sn = sayilar(pg); sonuc.append(sn)
            assert sn['dom'] == sn['gercek'], sn
            assert sn['rozet'].endswith(str(sn['deste'])), sn
            pg.click('#deste')
            pg.wait_for_function("document.querySelector('#bAt') && !document.querySelector('#deste.alinabilir')")
            pg.locator('#istaka .tas').nth(tur % 5).click(); pg.click('#bAt')
            pg.wait_for_timeout(250)
        pg.wait_for_timeout(300)
        kaydet(pg, 'dikey_orta2')
        sonuc.append({'konsol': logs})
    elif mod == 'ogretici':
        w, h = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (390, 844)
        etiket = sys.argv[5] if len(sys.argv) > 5 else 'dikey'
        pg, logs = sayfa(b, port, oyun, 'dil=en&tohum=5', w, h)
        pg.click('#bOyna'); pg.wait_for_selector('.ogr-balon', timeout=8000); pg.wait_for_timeout(400)
        kaydet(pg, f'{etiket}_ogretici1')
        sonuc.append(('adim1', pg.inner_text('.ogr-adim')))
        pg.click('.ogr-dugme'); pg.wait_for_timeout(500); kaydet(pg, f'{etiket}_ogretici2'); sonuc.append(('adim2', pg.inner_text('.ogr-adim')))
        pg.click('.ogr-dugme'); pg.wait_for_selector('#deste.alinabilir', timeout=20000); pg.wait_for_timeout(500); kaydet(pg, f'{etiket}_ogretici3'); sonuc.append(('adim3', pg.inner_text('.ogr-adim')))
        pg.click('#deste'); pg.wait_for_selector('.ogr-adim:has-text("4/5")', timeout=8000); pg.wait_for_timeout(500); kaydet(pg, f'{etiket}_ogretici4')
        pg.click('.ogr-dugme'); pg.wait_for_selector('.ogr-adim:has-text("5/5")', timeout=8000); pg.wait_for_timeout(500); kaydet(pg, f'{etiket}_ogretici5')
        pg.click('#bPer'); pg.wait_for_timeout(300); kaydet(pg, f'{etiket}_ogretici5b')
        if oyun == 'okey101':
            pg.click('#bAc'); pg.wait_for_timeout(900); kaydet(pg, f'{etiket}_kutlama')
        else:
            pg.click('#istaka .tas[data-id="27"]'); pg.click('#bAt'); pg.wait_for_timeout(900); kaydet(pg, f'{etiket}_kutlama')
        pg.wait_for_function("!document.querySelector('.ogr-balon')", timeout=8000)
        pg.wait_for_selector('.gdz', timeout=15000); sonuc.append('ogretici sonrasi gercek oyun basladi')
        sonuc.append({'konsol': logs})
    b.close()
print(json.dumps(sonuc, indent=0, ensure_ascii=False)[:3000])
