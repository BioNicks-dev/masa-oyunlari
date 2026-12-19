# Revizyon ekran testleri için ortak yardımcılar: süreç içi küçük HTTP sunucusu (arka plan süreci bırakmaz) + sayfa açma.
import threading, http.server, socketserver, functools, os
KOK = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
class _Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def sunucu_baslat():
    h = functools.partial(_Sessiz, directory=KOK)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]
BOYUTLAR = {'dikey': (390, 844), 'yatay': (1280, 720), 'kare': (600, 600), 'kucuk': (360, 360)}
def sayfa(b, port, oyun, sorgu, w, h):
    pg = b.new_page(viewport={'width': w, 'height': h}); logs = []
    pg.on('console', lambda m: logs.append((m.type, m.text)) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: logs.append(('pageerror', str(e))))
    pg.goto(f'http://127.0.0.1:{port}/{oyun}/index.html?{sorgu}')
    pg.wait_for_function('window.__okeyHazir===true', timeout=15000)
    return pg, logs
def tasma_denetle(pg):
    """Sayfa kaymıyor mu, hiçbir görünür öğe pencere dışına taşıyor mu? Taşanları döndürür."""
    return pg.evaluate("""() => {
      const W = innerWidth, H = innerHeight, out = [];
      if (document.documentElement.scrollWidth > W + 1 || document.documentElement.scrollHeight > H + 1) out.push('sayfa kayıyor');
      for (const e of document.querySelectorAll('#uygulama *')) {
        if (e.closest('#modalKutu') || e.closest('.ogr-kok')) continue;
        const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
        if (r.width === 0 || r.height === 0 || cs.visibility === 'hidden' || cs.display === 'none') continue;
        if (e.closest('[hidden]') || e.closest('.ekran:not(.acik)')) continue;
        if (r.right > W + 2 || r.bottom > H + 2 || r.left < -2 || r.top < -2) out.push((e.id || e.className || e.tagName) + ' ' + Math.round(r.left) + ',' + Math.round(r.top) + ',' + Math.round(r.right) + ',' + Math.round(r.bottom));
      }
      return out.slice(0, 8);
    }""")
