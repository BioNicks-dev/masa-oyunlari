# Playwright: kart oyunlarını (pisti, batak, pis-yedili) gerçek tıklamayla oynatır; reklam çağrılarını sahte Bridge ile denetler.
# Kullanım: python3 oyna_kart.py <oyun> [hedefTur: el|oyun]
import sys, json, time
sys.path.insert(0, __file__.rsplit('/', 1)[0])
from ortak_yardimci import *
from playwright.sync_api import sync_playwright

def adim(pg):
    """Bir tur için tek hamle dener; ne yaptığını döndürür."""
    return pg.evaluate("""() => {
      const gor = (e) => e && e.offsetParent !== null;
      const m = document.querySelector('#modal:not([hidden])');
      if (m) {
        if (m.querySelector('#bTekrar')) return 'oyunsonu';
        const d = m.querySelector('#bDevam'); if (d && !d.disabled) return 'elsonu';
        if (d) return 'bekle-reklam';
        const bt = m.querySelector('button:not(.kapat):not([disabled])'); if (bt) { bt.click(); return 'modal-dugme'; }
        return 'modal';
      }
      const ih = document.querySelector('#ihalePanel:not([hidden])');
      if (ih) { const b = ih.querySelector('[data-d]:not([disabled])') || ih.querySelector('#bPas:not([disabled])'); if (b) { b.click(); return 'ihale'; } return 'bekle'; }
      const el = document.querySelector('#elSen .kart.yasal') || document.querySelector('#elSen.oynanabilir .kart:not(.kapali)');
      if (el) { el.click(); return 'kart'; }
      const pas = document.querySelector('#bPas'); const de = document.querySelector('#deste.parla');
      if (de) { de.click(); return 'cek'; }
      if (gor(pas) && !pas.disabled && !pas.hidden && document.querySelector('#elSen .kart.kapali') && !document.querySelector('#elSen .kart.yasal')) { pas.click(); return 'pas'; }
      return 'bekle';
    }""")

def calistir(oyun, sorgu, sahte=True, hedef='oyun', ayar=None, w=390, h=844, ekran=None):
    with sync_playwright() as p:
        b = p.chromium.launch()
        ctx, pg, logs, dis = sayfa_ac(b, oyun, sorgu, w, h, sahte=sahte)
        pg.wait_for_selector('.ekran.acik', timeout=15000)
        if sahte and ayar: pg.evaluate("(a) => Object.assign(window.__fake.S, a)", ayar)
        if ayar and ayar.get('hedef51'):
            pg.click('#bAyarlar'); pg.click('[data-ayar="hedef"] [data-v="51"]'); pg.click('#ayarlar [data-geri]')
        pg.click('#bOyna')
        son = time.time() + 240; sonuc = {'olaylar': []}
        while time.time() < son:
            a = adim(pg)
            if a in ('elsonu', 'oyunsonu'):
                sonuc['olaylar'].append(a)
                if a == 'elsonu' and ekran: pg.screenshot(path=ekran + '_elsonu.png')
                if a == 'oyunsonu' and ekran: pg.screenshot(path=ekran + '_oyunsonu.png')
                if a == 'elsonu':
                    if hedef == 'el': break
                    pg.evaluate("document.querySelector('#modal #bDevam').click()")
                else: break
            pg.wait_for_timeout(60 if a != 'bekle' else 150)
        sonuc['konsol'] = logs; sonuc['dis'] = dis
        sonuc['cagri'] = pg.evaluate("(window.__fake ? window.__fake.cagri : window.__cagri)")
        sonuc['odulGorunur'] = pg.evaluate("(() => { const b = document.querySelector('#bOdul'); return !!b && !b.hidden && b.offsetParent !== null; })()")
        b.close()
        return sonuc
if __name__ == '__main__':
    oyun = sys.argv[1]
    r = calistir(oyun, 'lang=tr&hiz=0.1', hedef=(sys.argv[2] if len(sys.argv) > 2 else 'oyun'), ayar={'hedef51': True} if oyun == 'pisti' else None)
    print(json.dumps({k: v for k, v in r.items() if k != 'cagri'}, ensure_ascii=False))
    for c in r['cagri']:
        if not c['ad'].startswith('progress'): print(' ', c['t'], c['ad'], json.dumps(c['a'], ensure_ascii=False)[:70])
