# Playwright senaryoları (sahte Bridge): ses/duraklatma/reklam/ödül/kayıt geri yükleme. Kullanım: python3 senaryo.py <oyun>
import sys, json, time
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ortak_yardimci import *
import oyna_kart, oyna_okey
from playwright.sync_api import sync_playwright

OKEY = {'duz-okey', 'okey101'}
def bekle_hazir(pg, oyun):
    if oyun in OKEY: pg.wait_for_function('window.__okeyHazir===true', timeout=15000)
    else: pg.wait_for_selector('.ekran.acik', timeout=15000)

def ilerle(pg, oyun, hedefler, sure=200):
    """Oyunu insan gibi oynatır; hedef modal ('elsonu'/'oyunsonu') görünene kadar."""
    mod = oyna_okey if oyun in OKEY else oyna_kart
    son = time.time() + sure
    while time.time() < son:
        a = mod.adim(pg)
        if a in hedefler: return a
        if oyun in OKEY:
            if a == 'cek': pg.click('#deste')
            elif a == 'at':
                oyna_okey.at_dene(pg)
        pg.wait_for_timeout(60 if a != 'bekle' else 150)
    return None

SPY = """
window.__calan = 0;
(() => { const s = AudioBufferSourceNode.prototype.start; AudioBufferSourceNode.prototype.start = function (...a) { window.__calan++; return s.apply(this, a); };
  const p = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function (...a) { window.__calan++; return p.apply(this, a); }; })();
"""
def calan(pg): return pg.evaluate('window.__calan')

def kayit_hizli(oyun):
    return 'lang=tr&hiz=0.1' if oyun not in OKEY else 'lang=tr' + ('&el=2' if oyun == 'okey101' else '')

def senaryo_ses_pause(oyun):
    s = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        # 1) platform sesi kapalı başlar: hiçbir ses çalmaz; sonra açılınca çalar
        ctx, pg, logs, dis = sayfa_ac(b, oyun, kayit_hizli(oyun), sahte=True)
        ctx.add_init_script(SPY); ctx.add_init_script("window.__sahteAyar = {ses:false}")
        pg.goto(pg.url); bekle_hazir(pg, oyun)
        pg.click('#bOyna'); pg.wait_for_timeout(1500)
        pg.mouse.click(200, 400); pg.wait_for_timeout(1500)
        s['ses_kapali_baslangic_calan'] = calan(pg)
        pg.evaluate("window.__fake.yay('audio_state_changed', true)"); pg.wait_for_timeout(800)
        pg.mouse.click(200, 400); pg.wait_for_timeout(1500)
        s['ses_acildi_sonra_calan'] = calan(pg)
        pg.evaluate("window.__fake.yay('audio_state_changed', false)"); pg.wait_for_timeout(500)
        n0 = calan(pg); pg.mouse.click(200, 400); pg.wait_for_timeout(1500)
        s['ses_tekrar_kapali_artis'] = calan(pg) - n0
        s['konsol1'] = logs
        ctx.close()
        # 2) pause: oyun akışı durur, devam edince sürer
        ctx, pg, logs, dis = sayfa_ac(b, oyun, 'lang=tr' + ('&el=2' if oyun == 'okey101' else ''), sahte=True)
        bekle_hazir(pg, oyun); pg.click('#bOyna')
        mod = oyna_okey if oyun in OKEY else oyna_kart
        INSAN = ('kart', 'cek', 'at', 'ihale', 'pas', 'modal-dugme')
        def insan_hamlesi():
            son = time.time() + 40
            while time.time() < son:
                a = mod.adim(pg)
                if a in INSAN:
                    pg.wait_for_timeout(300)
                    if oyun in OKEY:
                        if a == 'cek': pg.click('#deste')
                        elif a == 'at':
                            if not oyna_okey.at_dene(pg): a = 'at-basarisiz'
                    return a
                pg.wait_for_timeout(100)
        if oyun in OKEY:
            for _ in range(8):             # çek + at: sıra botlara geçer
                if insan_hamlesi() == 'at': break
                pg.wait_for_timeout(500)
        else:
            insan_hamlesi()
        pg.wait_for_timeout(900 if oyun in OKEY else 200)   # sıra botlara geçsin
        pg.evaluate("window.__fake.yay('pause_state_changed', true)")
        pg.wait_for_timeout(300)
        s['pointer_events_pause'] = pg.evaluate("getComputedStyle(document.getElementById('uygulama')).pointerEvents")
        gordu = []
        for i in range(40):
            a = mod.adim(pg)
            if a in INSAN: gordu.append(a)
            pg.wait_for_timeout(150)
        s['pause_iken_insan_sirasi_geldi'] = gordu[:3]
        pg.evaluate("window.__fake.yay('pause_state_changed', false)")
        s['pointer_events_devam'] = pg.evaluate("getComputedStyle(document.getElementById('uygulama')).pointerEvents")
        devam = None
        son = time.time() + 30
        while time.time() < son and not devam:
            a = mod.adim(pg)
            if a in INSAN: devam = a
            pg.wait_for_timeout(150)
        s['devam_sonra_insan_sirasi'] = devam
        s['konsol2'] = logs
        ctx.close(); b.close()
    return s

def senaryo_reklam_odul(oyun):
    s = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        for mod in ('izle', 'iptal', 'hata', 'desteksiz'):
            ctx, pg, logs, dis = sayfa_ac(b, oyun, kayit_hizli(oyun), sahte=True)
            ctx.add_init_script("window.__sahteAyar = " + json.dumps({'odul': mod if mod != 'desteksiz' else 'izle', 'odulDestek': mod != 'desteksiz', 'adMs': 700}))
            pg.goto(pg.url); bekle_hazir(pg, oyun)
            if oyun == 'pisti':
                pg.click('#bAyarlar'); pg.click('[data-ayar="hedef"] [data-v="51"]'); pg.click('#ayarlar [data-geri]')
            pg.click('#bOyna')
            a = ilerle(pg, oyun, ('elsonu',))
            if not a: s[mod] = 'elsonu gelmedi'; ctx.close(); continue
            gorunur = pg.evaluate("(() => { const b = document.querySelector('#bOdul'); return !!b && !b.hidden && b.offsetParent !== null; })()")
            r = {'dugme_gorunur': gorunur}
            if gorunur:
                ip0 = pg.evaluate("window.__fake.S.depo ? 0 : 0")
                def ipucu():
                    return pg.evaluate("(() => { const el = document.querySelector('#ipucuSay'); return el ? el.textContent : (document.querySelector('#hizliIpucu,#bIpucu i, .ipucu-say')||{}).textContent; })()")
                pg.click('#bOdul'); pg.wait_for_timeout(2500)
                depo = pg.evaluate("window.__fake.S.depo")
                kayit = json.loads(list(depo.values())[0]) if depo else {}
                r['ipucu_kayit'] = kayit.get('ipucu'); r['cagri'] = [c['ad'] + ':' + str(c['a']) for c in pg.evaluate('window.__fake.cagri') if c['ad'] == 'showRewarded']
                r['oyun_devam_edebilir'] = pg.evaluate("(() => { const d = document.querySelector('#bDevam'); return !!d && !d.disabled; })()")
            s[mod] = r
            s.setdefault('konsol', []).extend(logs)
            ctx.close()
        b.close()
    return s

def senaryo_kayit_geri_yukleme(oyun):
    s = {}
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx, pg, logs, dis = sayfa_ac(b, oyun, kayit_hizli(oyun), sahte=True)
        bekle_hazir(pg, oyun)
        # ayar değiştir: müzik kapat -> storage.set
        pg.click('#bAyarlar'); 
        sel = '[data-ayar="muzik"] [data-v="false"]'; pg.click(sel); pg.wait_for_timeout(300)
        sets = [c for c in pg.evaluate('window.__fake.cagri') if c['ad'] == 'storage.set']
        s['ayar_degisimi_set_sayisi'] = len(sets)
        s['set_anahtarlar'] = [c['a'][0] for c in sets]
        pg.reload(); bekle_hazir(pg, oyun)
        gets = [c for c in pg.evaluate('window.__fake.cagri') if c['ad'] == 'storage.get']
        s['yenileme_get'] = [c['a'][0] for c in gets]
        pg.click('#bAyarlar')
        s['muzik_kapali_geri_yuklendi'] = pg.evaluate("(() => { const b = document.querySelector('[data-ayar=\"muzik\"] [data-v=\"false\"]'); return /sec|aktif|acik|on|selected/i.test(b.className + ' ' + (b.getAttribute('aria-pressed')||'')); })()")
        s['siniflar'] = pg.evaluate("document.querySelector('[data-ayar=\"muzik\"] [data-v=\"false\"]').className")
        s['konsol'] = logs
        ctx.close(); b.close()
    return s

if __name__ == '__main__':
    oyun = sys.argv[1]; hangi = sys.argv[2:] or ['ses', 'odul', 'kayit']
    out = {}
    if 'ses' in hangi: out['ses_pause'] = senaryo_ses_pause(oyun)
    if 'kayit' in hangi: out['kayit'] = senaryo_kayit_geri_yukleme(oyun)
    if 'odul' in hangi: out['odul'] = senaryo_reklam_odul(oyun)
    print(json.dumps(out, ensure_ascii=False, indent=1))
