# Gerçek Bridge (mock platform) ile: açılış, el sonunda showInterstitial, kayıt yenileyince geri yükleme, bridge betiği hiç yüklenmezse yedek.
import sys, json
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ortak_yardimci import *
import oyna_kart, oyna_okey
from playwright.sync_api import sync_playwright
from senaryo import ilerle, bekle_hazir, OKEY
out = {}
with sync_playwright() as p:
    b = p.chromium.launch()
    for oyun in ['pisti', 'batak', 'pis-yedili', 'duz-okey', 'okey101']:
        r = {}
        ctx, pg, logs, dis = sayfa_ac(b, oyun, 'lang=tr&hiz=0.1', sahte=False)
        bekle_hazir(pg, oyun)
        r['platform'] = pg.evaluate("[bridge.platform.id, bridge.version, bridge.advertisement.isRewardedSupported, bridge.advertisement.isInterstitialSupported]")
        r['odul_dugmesi_mockta_gorunur'] = None
        # ayar değiştir -> yenile -> geri yüklendi mi (Bridge'in kendi mock depolaması)
        pg.click('#bAyarlar'); pg.click('[data-ayar="muzik"] [data-v="false"]'); pg.wait_for_timeout(300)
        pg.evaluate("bridge.storage.flush && bridge.storage.flush()"); pg.wait_for_timeout(300)
        pg.reload(); bekle_hazir(pg, oyun); pg.click('#bAyarlar')
        r['muzik_kapali_geri_yuklendi'] = pg.evaluate("document.querySelector('[data-ayar=\"muzik\"] [data-v=\"false\"]').classList.contains('secili')")
        pg.click('#ayarlar [data-geri], #ayarlar .x-dugme, #ayarlar [data-geri]') if False else None
        r['oyunKodu_localStorage_anahtarlari'] = pg.evaluate("Object.keys(localStorage)")
        r['konsol'] = logs; r['dis'] = dis
        ctx.close()
        out[oyun] = r
    # bridge betiği hiç yüklenmezse (ör. dosya eksik): oyun yine açılır (bellek içi yedek)
    for oyun in ['pisti', 'duz-okey']:
        ctx = b.new_context(); pg = ctx.new_page(); logs = []
        pg.on('console', lambda m: logs.append((m.type, m.text)) if m.type == 'error' else None)
        pg.on('pageerror', lambda e: logs.append(('pageerror', str(e))))
        pg.route('**/playgama-bridge.js', lambda r: r.abort())
        pg.goto(f'http://127.0.0.1:{PORT}/{oyun}/index.html?lang=tr'); 
        try: pg.wait_for_selector('.ekran.acik', timeout=8000); ok = True
        except Exception: ok = False
        out['bridgesiz_' + oyun] = {'acildi': ok, 'konsol': [l for l in logs if 'ERR_FAILED' not in l[1]]}
        ctx.close()
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=1))
