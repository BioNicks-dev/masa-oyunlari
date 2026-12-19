# Playwright: öğretici / zar / deste demo sayfalarını gerçek tarayıcıda dener (sunucu: oyunlar/ klasöründe http.server 8812).
import json, sys
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ortak_yardimci import *
from playwright.sync_api import sync_playwright
OUT = str(KOK.parent.parent / 'ekran-goruntuleri' / 'ortak') + '/'
U = f'http://127.0.0.1:{PORT}/ortak/test/'
KUTU = "() => { const b = document.querySelector('.ogr-balon'); if (!b) return null; const r = b.getBoundingClientRect(); const g = document.querySelector('.ogr-gec').getBoundingClientRect(); return {l: r.left, t: r.top, r: r.right, b: r.bottom, vw: innerWidth, vh: innerHeight, gecH: g.height, gecPx: parseFloat(getComputedStyle(document.querySelector('.ogr-gec')).fontSize), dugmePx: (document.querySelector('.ogr-dugme')||{}).offsetHeight || 0, kayma: document.documentElement.scrollHeight > innerHeight + 1 || document.documentElement.scrollWidth > innerWidth + 1}; }"
sonuc = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for (w, h, ad, mobil) in [(390, 844, 'dikey', True), (844, 390, 'yatay', True), (700, 700, 'kare', False), (360, 360, 'minik', True)]:
        ctx = b.new_context(viewport={'width': w, 'height': h}, has_touch=mobil, is_mobile=mobil); pg = ctx.new_page(); logs = []
        pg.on('console', lambda m: logs.append(m.text) if m.type in ('error', 'warning') else None); pg.on('pageerror', lambda e: logs.append(str(e)))
        pg.goto(U + 'ogretici_demo.html?lang=tr'); pg.wait_for_selector('.ogr-balon')
        r = {'adimlar': []}
        for i in range(4):
            k = pg.evaluate(KUTU); k['icinde'] = k['l'] >= 0 and k['t'] >= 0 and k['r'] <= k['vw'] and k['b'] <= k['vh']; k['metin'] = pg.inner_text('.ogr-balon ul')[:60]
            r['adimlar'].append(k)
            if i in (1, 2) and ad in ('dikey', 'kare'): pg.screenshot(path=OUT + f'ogretici_{ad}_adim{i+1}.png')
            if i == 2:  # olay adımı: devam düğmesi yok, delik açık: gerçek kart tıklaması ilerletir
                r['olayAdimiDevamYok'] = pg.locator('.ogr-dugme').count() == 0
                pg.click('.kart[data-k="K"]'); pg.wait_for_timeout(800)
            elif pg.locator('.ogr-dugme').count(): pg.click('.ogr-dugme'); pg.wait_for_timeout(100)
        r['bitti'] = pg.inner_text('#durum'); r['aciksa'] = pg.locator('.ogr-kok').count()
        pg.reload(); pg.wait_for_timeout(600); r['ikinciAcilis'] = pg.locator('.ogr-balon').count()   # bellek yedeği sayfa yenilenince sıfırlanır: Bridge yok -> beklenen 1
        pg.click('.ogr-gec'); pg.wait_for_timeout(100); r['gecSonrasi'] = pg.locator('.ogr-kok').count()
        pg.click('#bNasil'); pg.wait_for_selector('.ogr-balon'); r['tekrarAcildi'] = True
        r['dokunMetni'] = 'dokun' in pg.inner_text('.ogr-balon') if False else None
        r['konsol'] = logs; sonuc[ad] = r; ctx.close()
    # tıkla / dokun cihaz metni
    for mobil in (False, True):
        ctx = b.new_context(viewport={'width': 600, 'height': 600}, has_touch=mobil, is_mobile=mobil); pg = ctx.new_page()
        pg.goto(U + 'ogretici_demo.html?lang=tr'); pg.wait_for_selector('.ogr-balon'); pg.click('.ogr-dugme'); pg.click('.ogr-dugme'); pg.wait_for_selector('.ogr-balon li')
        sonuc['eylem_' + ('mobil' if mobil else 'masaustu')] = pg.inner_text('.ogr-balon ul'); ctx.close()
    # zar
    ctx = b.new_context(viewport={'width': 600, 'height': 600}); pg = ctx.new_page(); logs = []
    pg.on('console', lambda m: logs.append(m.text) if m.type == 'error' else None); pg.on('pageerror', lambda e: logs.append(str(e)))
    pg.goto(U + 'zar_demo.html'); pg.click('#sabit'); pg.wait_for_timeout(300); pg.screenshot(path=OUT + 'zar_atis.png'); t0 = pg.evaluate('performance.now()')
    pg.wait_for_function("document.getElementById('sonuc').textContent.includes('=')", timeout=3000); sure = pg.evaluate('performance.now()') - t0 + 300
    pg.wait_for_timeout(300); pg.screenshot(path=OUT + 'zar_sonuc.png')
    sonuc['zar'] = {'sabitSonuc': pg.inner_text('#sonuc'), 'yaklasikSure_ms': round(sure), 'konsol': logs}
    pg.click('#at'); pg.wait_for_function("document.getElementById('sonuc').textContent.includes('=')", timeout=3000)
    pg.wait_for_timeout(1400); sonuc['zar']['rastgele'] = pg.inner_text('#sonuc')
    # sonuc yuzu: 3+5 sabit iken ön yüzler gerçekten 3 ve 5 mi (kümenin ekrandaki ön yüz sayısı)
    ctx.close()
    # deste
    for dil in ('en', 'tr'):
        ctx = b.new_context(viewport={'width': 390, 'height': 500}); pg = ctx.new_page(); pg.goto(U + 'deste_demo.html?lang=' + dil)
        m0 = pg.inner_text('.deste-rozet'); pg.click('#cek'); pg.wait_for_timeout(150); vur = pg.evaluate("document.querySelector('.deste-rozet').classList.contains('deste-vurgu')")
        if dil == 'tr': pg.screenshot(path=OUT + 'deste_rozet.png')
        pg.wait_for_timeout(700); sonuc['deste_' + dil] = {'once': m0, 'sonra': pg.inner_text('.deste-rozet'), 'vurguVar': vur, 'vurguBitti': not pg.evaluate("document.querySelector('.deste-rozet').classList.contains('deste-vurgu')")}; ctx.close()
    b.close()
print(json.dumps(sonuc, ensure_ascii=False, indent=1))
