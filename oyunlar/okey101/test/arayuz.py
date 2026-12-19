# Playwright: 101 Okey arayüz akışı (gerçek tıklama/sürükleme): çek, diz, aç, işle, at.
import sys, json
from playwright.sync_api import sync_playwright
port = sys.argv[1] if len(sys.argv) > 1 else '8801'
def idf(k, r, s): return k * 52 + r * 13 + s - 1
ACIS = [idf(0,0,13), idf(0,1,13), idf(0,2,13), idf(0,3,11), idf(0,3,12), idf(0,3,13), idf(0,1,9), idf(0,1,10), idf(0,1,11)]
ARTIK = [idf(0,2,2), idf(0,0,3), idf(1,1,6), idf(1,1,12)]   # mavi 12 -> mavi 9-10-11-12'ye işlenir
sonuc = {}
def senaryoB(pg, touch):
    log = []
    pg.goto(f'http://127.0.0.1:{port}/okey101/index.html?tohum=31'); pg.wait_for_function('window.__okeyHazir===true')
    pg.click('#bOyna'); pg.wait_for_selector('#deste.alinabilir', timeout=60000)
    pg.evaluate("""([m, h]) => { const o = window.__okey.oyun(); const e = o.el; e.okey = {renk:0, sayi:5};
        e.acilan[0] = true; e.aciciTur[0] = 'per'; e.masa = [{pid: 900, sahip: 0, tur: 'seri', puan: 30, siralama: m.map((x, i) => ({id: x, renk: 1, sayi: 9 + i, joker: false}))}];
        e.eller[0] = h; window.__okey.yenile(); }""", [[idf(0,1,9), idf(0,1,10), idf(0,1,11)], [idf(1,1,12), idf(0,2,2), idf(0,0,3), idf(1,3,6)]])
    pg.click('#deste'); pg.wait_for_function("document.querySelector('#siraSerit').textContent.includes('discard')")
    n1 = pg.evaluate("window.__okey.oyun().el.eller[0].length")
    tas = pg.locator(f'.istakada[data-id="{idf(1,1,12)}"]')
    if touch:
        tas.tap(); pg.wait_for_timeout(100)
        assert pg.locator('#acikPerler .per-grup.uygun').count() == 1, 'uygun per vurgusu yok'
        pg.locator('#acikPerler .per-grup.uygun').first.tap()
    else:
        tb = tas.bounding_box(); g = pg.locator('#acikPerler .per-grup').first
        pg.mouse.move(tb['x']+tb['width']/2, tb['y']+tb['height']/2); pg.mouse.down()
        gb = g.bounding_box(); pg.mouse.move(gb['x']+gb['width']/2, gb['y']+gb['height']/2, steps=8); pg.mouse.up()
    pg.wait_for_timeout(200)
    n2 = pg.evaluate("window.__okey.oyun().el.eller[0].length"); per = pg.evaluate("window.__okey.oyun().el.masa[0].siralama.length")
    log.append(f'isleme el {n1}->{n2}, per uzunlugu={per}')
    assert n2 == n1 - 1 and per == 4, 'işleme olmadı'
    # uymayan taş: hata iletisi, el değişmez
    t2 = pg.locator(f'.istakada[data-id="{idf(1,3,6)}"]')
    if touch: t2.tap(); pg.locator('#acikPerler .per-grup').first.tap()
    else: t2.click(); pg.locator('#acikPerler .per-grup').first.click()
    pg.wait_for_timeout(150)
    assert pg.evaluate("window.__okey.oyun().el.eller[0].length") == n2
    log.append('uymayan tas reddedildi: ' + (pg.locator('.mesaj').first.inner_text() if pg.locator('.mesaj').count() else '-'))
    # ceza önizleme: işlenebilir taş yok; siyah 2 seç ve at
    ilk = pg.locator(f'.istakada[data-id="{idf(0,2,2)}"]')
    if touch: ilk.tap(); pg.locator('#bAt').tap()
    else: ilk.click(); pg.click('#bAt')
    pg.wait_for_function("window.__okey.oyun().el.sira!==0", timeout=10000)
    log.append('atildi')
    return log
def calistir(pg, touch):
    log = []
    pg.goto(f'http://127.0.0.1:{port}/okey101/index.html?tohum=31'); pg.wait_for_function('window.__okeyHazir===true')
    pg.click('#bOyna')
    pg.wait_for_selector('#deste.alinabilir', timeout=60000)
    # durumu kur: elimizi açışa uygun yap (arayüz testi); okey = sarı 5
    pg.evaluate("""([acis, artik]) => { const o = window.__okey.oyun(); const e = o.el; e.okey = {renk:0, sayi:5};
        e.eller[0] = [...acis, ...artik]; window.__okey.yenile(); }""", [ACIS, ARTIK])
    pg.click('#deste')
    pg.wait_for_function("document.querySelector('#siraSerit').textContent.includes('discard')")
    n0 = pg.evaluate("window.__okey.oyun().el.eller[0].length")
    # Auto diz + Open
    def tikla(sel):
        if touch: pg.locator(sel).first.tap()
        else: pg.click(sel)
    tikla('#bPer')
    txt = pg.inner_text('#bAc')
    log.append('ac_dugmesi=' + txt)
    assert '105' in txt or '1' in txt, txt
    tikla('#bAc')
    pg.wait_for_function("window.__okey.oyun().el.acilan[0]===true")
    n1 = pg.evaluate("window.__okey.oyun().el.eller[0].length")
    masa = pg.evaluate("window.__okey.oyun().el.masa.length")
    log.append(f'el {n0}->{n1}, masa perleri={masa}')
    assert masa >= 3 and n1 < n0
    assert pg.locator('#acikPerler .per-grup').count() == masa
    # işleme: mavi 12'yi seç, masadaki mavi 9-10-11'e sürükle/dokun
    ids = pg.evaluate("window.__okey.oyun().el.eller[0]")
    hedefId = idf(1,1,12)
    if hedefId in ids:
        tas = pg.locator(f'.istakada[data-id="{hedefId}"]')
        if touch:
            tas.tap(); pg.wait_for_timeout(100)
            pg.locator('#acikPerler .per-grup.uygun').first.tap()
        else:
            tb = tas.bounding_box(); g = pg.locator('#acikPerler .per-grup').nth(2) if pg.locator('#acikPerler .per-grup.uygun').count() == 0 else pg.locator('#acikPerler .per-grup.uygun').first
            pg.mouse.move(tb['x']+tb['width']/2, tb['y']+tb['height']/2); pg.mouse.down()
            gb = g.bounding_box(); pg.mouse.move(gb['x']+gb['width']/2, gb['y']+gb['height']/2, steps=8); pg.mouse.up()
        pg.wait_for_timeout(200)
        n2 = pg.evaluate("window.__okey.oyun().el.eller[0].length")
        log.append(f'isleme {n1}->{n2}')
        assert n2 == n1 - 1, 'işleme olmadı'
    # at: ilk taşı seç, At
    ilk = pg.locator('.istakada').first
    if touch: ilk.tap(); pg.wait_for_timeout(100); pg.locator('#bAt').tap()
    else: ilk.click(); pg.click('#bAt')
    pg.wait_for_function("window.__okey.oyun().el.sira!==0 || window.__okey.oyun().el.bitti", timeout=10000)
    log.append('atildi')
    return log
with sync_playwright() as p:
    b = p.chromium.launch()
    for ad, (w, h, touch) in {'fare_1280x720': (1280, 720, False), 'dokunmatik_390x844': (390, 844, True)}.items():
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=touch)
        pg = ctx.new_page(); konsol = []
        pg.on('console', lambda m: konsol.append(m.text) if m.type in ('error', 'warning') else None)
        pg.on('pageerror', lambda e: konsol.append(str(e)))
        try: sonuc[ad] = {'log': calistir(pg, touch) + senaryoB(pg, touch), 'konsol': konsol}
        except Exception as e:
            pg.screenshot(path=f'/tmp/arayuz_hata_{ad}.png'); sonuc[ad] = {'HATA': str(e)[:400], 'konsol': konsol}
        ctx.close()
    b.close()
print(json.dumps(sonuc, indent=1, ensure_ascii=False))
