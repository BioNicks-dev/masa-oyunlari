# Playwright: her oyunu 3 zorlukta, 3 pencere boyutunda baştan sona (hızlı kip: insan yerine usta bot) oynatır.
# Takılma, konsol hatası, sayfa hatası ve zaman aşımı denetlenir. Kullanım: python3 oyna.py <oyun> [port]
import sys, time, json
from playwright.sync_api import sync_playwright
oyun = sys.argv[1]; port = sys.argv[2] if len(sys.argv) > 2 else '8801'
BOYUT = [(390, 844), (800, 800), (1280, 720)]
sonuc = []
with sync_playwright() as p:
    b = p.chromium.launch()
    for i, zor in enumerate(['kolay', 'normal', 'usta']):
        w, h = BOYUT[i]
        for tohum in (3, 9):
            pg = b.new_page(viewport={'width': w, 'height': h}); logs = []
            pg.on('console', lambda m: logs.append((m.type, m.text)) if m.type in ('error', 'warning') else None)
            pg.on('pageerror', lambda e: logs.append(('pageerror', str(e))))
            pg.goto(f'http://127.0.0.1:{port}/{oyun}/index.html?tohum={tohum}&hizli=1&zorluk={zor}&baslangic=6'); pg.wait_for_function('window.__okeyHazir===true')
            pg.click('#bOyna'); t0 = time.time()
            try:
                pg.wait_for_selector('#modal:not([hidden]) #bTekrar', timeout=170000); ok = True
            except Exception as e:
                ok = False
            metin = pg.inner_text('#modalKutu')[:80].replace('\n', ' | ') if ok else pg.inner_text('#siraSerit')
            sonuc.append({'zorluk': zor, 'boyut': f'{w}x{h}', 'tohum': tohum, 'bitti': ok, 'sn': round(time.time() - t0, 1), 'sonuc': metin, 'konsol': logs})
            pg.close()
    b.close()
print(json.dumps(sonuc, indent=1, ensure_ascii=False))
bad = [s for s in sonuc if not s['bitti'] or s['konsol']]
print('TAMAM' if not bad else 'SORUN', len(sonuc), 'oyun')
