# Playwright: okey oyunlarını (duz-okey, okey101) gerçek tıklamayla oynatır (insan hamleleri: çek + at); sahte Bridge ile reklam çağrılarını denetler.
# Kullanım: python3 oyna_okey.py <oyun> [el|oyun]
import sys, json, time
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ortak_yardimci import *
from playwright.sync_api import sync_playwright

def adim(pg):
    return pg.evaluate("""() => {
      const gor = (e) => e && e.offsetParent !== null;
      const m = document.querySelector('#modal:not([hidden])');
      if (m) {
        if (m.querySelector('#bTekrar')) return 'oyunsonu';
        const d = m.querySelector('#bDevam'); if (d && !d.disabled) return 'elsonu';
        if (d) return 'bekle-reklam';
        return 'modal';
      }
      if (document.querySelector('#deste.alinabilir')) return 'cek';
      const at = document.querySelector('#bAt');
      if (at && gor(at) && document.querySelector('#istaka .tas') && /at|discard/i.test((document.querySelector('#siraSerit')||{}).textContent||'')) return 'at';
      return 'bekle';
    }""")

def at_dene(pg):
    for _ in range(3):
        try:
            pg.locator('#istaka .tas').first.click(timeout=2000)
            if pg.locator('#bAt').is_enabled(): pg.click('#bAt', timeout=2000); return True
        except Exception: pass
    return False

def calistir(oyun, sorgu, sahte=True, hedef='oyun', ayar=None, w=390, h=844, ekran=None, sure=280):
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx, pg, logs, dis = sayfa_ac(b, oyun, sorgu, w, h, sahte=sahte)
        pg.wait_for_function('window.__okeyHazir===true', timeout=15000)
        if sahte and ayar: pg.evaluate("(a) => Object.assign(window.__fake.S, a)", ayar)
        pg.click('#bOyna')
        son = time.time() + sure; sonuc = {'olaylar': []}
        while time.time() < son:
            a = adim(pg)
            if a in ('elsonu', 'oyunsonu'):
                sonuc['olaylar'].append(a)
                if ekran: pg.screenshot(path=ekran + '_' + a + '.png')
                if a == 'elsonu':
                    if hedef == 'el': break
                    pg.evaluate("document.querySelector('#modal #bDevam').click()")
                else: break
            if a == 'cek': pg.click('#deste')
            elif a == 'at':
                at_dene(pg)
            pg.wait_for_timeout(80 if a != 'bekle' else 200)
        sonuc['konsol'] = logs; sonuc['dis'] = dis
        sonuc['cagri'] = pg.evaluate("(window.__fake ? window.__fake.cagri : window.__cagri)")
        sonuc['odulGorunur'] = pg.evaluate("(() => { const b = document.querySelector('#bOdul'); return !!b && !b.hidden && b.offsetParent !== null; })()")
        b.close()
        return sonuc
if __name__ == '__main__':
    oyun = sys.argv[1]
    q = 'lang=tr&' + ('baslangic=2' if oyun == 'duz-okey' else 'el=2')
    r = calistir(oyun, q, hedef=(sys.argv[2] if len(sys.argv) > 2 else 'oyun'))
    print(json.dumps({k: v for k, v in r.items() if k != 'cagri'}, ensure_ascii=False))
    for c in r['cagri']:
        if not c['ad'].startswith('progress'): print(' ', c['t'], c['ad'], json.dumps(c['a'], ensure_ascii=False)[:70])
