# Playwright yardımcıları (test düzeneği). Sunucu: oyunlar/ klasöründe `python3 -m http.server 8812 --bind 127.0.0.1`
import pathlib, json
KOK = pathlib.Path(__file__).resolve().parent
SAHTE = (KOK / 'bridge_sahte.js').read_text()
PORT = 8812
# Gerçek Bridge'e dokunmadan çağrıları izleyen sarmalayıcı (bridge global'i atanırken araya girer)
IZLE = """
(() => {
  const cagri = window.__cagri = []; const t0 = performance.now();
  const k = (ad, ...a) => cagri.push({ ad, a: JSON.parse(JSON.stringify(a, (_, v) => v === undefined ? null : v)), t: Math.round(performance.now() - t0), ekran: !!document.querySelector('.ekran.acik'), istek: (performance.getEntriesByType('resource')||[]).map(r=>r.name.split('/').pop()).filter(n=>/\\.(ogg|mp3)$/.test(n)).length });
  let gercek;
  const sar = (o, yol, ad) => { const f = o[yol]; o[yol] = function (...a) { k(ad, ...a); return f.apply(this, a); }; };
  Object.defineProperty(window, 'bridge', { configurable: true, get() { return gercek; }, set(v) {
    gercek = v;
    try {
      sar(v, 'setGameLoadingProgress', 'progress');
      const ilk = v.initialize.bind(v);
      v.initialize = function (...a) { k('initialize'); return ilk(...a).then((r) => { k('initialize:bitti'); return r; }); };
      const izle = { platform: ['sendMessage'], storage: ['get', 'set'], advertisement: ['showInterstitial', 'showRewarded'] };
      for (const mod of Object.keys(izle)) {
        const orijinal = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(v), mod).get.bind(v);
        Object.defineProperty(v, mod, { configurable: true, get() {
          const o = orijinal();
          return new Proxy(o, { get(t, p) { const d = Reflect.get(t, p); if (typeof d === 'function' && izle[mod].includes(p)) return (...a) => { k(mod + '.' + p, ...a); return d.apply(t, a); }; return typeof d === 'function' ? d.bind(t) : d; } });
        } });
      }
    } catch (e) { console.error('izleme', e); }
  } });
})();
"""
def sayfa_ac(b, oyun, sorgu='', w=390, h=844, sahte=False, izle=True, logs=None):
    ctx = b.new_context(viewport={'width': w, 'height': h})
    pg = ctx.new_page()
    logs = [] if logs is None else logs
    pg.on('console', lambda m: logs.append((m.type, m.text)) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append(('pageerror', str(e))))
    dis = []
    pg.on('request', lambda r: dis.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{PORT}') and not r.url.startswith('data:') else None)
    if sahte:
        pg.route('**/playgama-bridge.js', lambda r: r.fulfill(body=SAHTE, content_type='application/javascript'))
    elif izle:
        pg.add_init_script(IZLE)
    url = f'http://127.0.0.1:{PORT}/{oyun}/index.html' + (('?' + sorgu) if sorgu else '')
    pg.goto(url)
    return ctx, pg, logs, dis
