# Playwright: ipucu, duraklat/devam, dil değişimi, pencere kapatma (X) düğmeleri, TR görünüm. Kullanım: python3 menuler.py <oyun> [port]
import sys, json
from playwright.sync_api import sync_playwright
oyun = sys.argv[1]; port = sys.argv[2] if len(sys.argv) > 2 else '8801'
log = []; konsol = []
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 390, 'height': 844}, has_touch=True, locale='tr-TR')
    pg = ctx.new_page()
    pg.on('console', lambda m: konsol.append(m.text) if m.type in ('error', 'warning') else None)
    pg.on('pageerror', lambda e: konsol.append(str(e)))
    pg.goto(f'http://127.0.0.1:{port}/{oyun}/index.html?tohum=31'); pg.wait_for_function('window.__okeyHazir===true')
    log.append('dil (tr-TR locale): ' + pg.inner_text('.baslik') + ' / ' + pg.inner_text('#bOyna'))
    assert pg.inner_text('#bOyna') == 'Oyna'
    # ayarlar: İngilizceye geç ve geri
    pg.click('#bAyarlar'); pg.click('.segment[data-ayar=dil] button[data-v=en]'); assert pg.inner_text('#bOyna') == 'Play'
    pg.click('.segment[data-ayar=dil] button[data-v=tr]'); assert pg.inner_text('#bOyna') == 'Oyna'
    pg.screenshot(path=f'/home/claude/oyunlar/ekran-goruntuleri/{oyun}/ayarlar_tr_dikey_390x844.png')
    pg.click('#ayarX')
    pg.click('#bNasil'); pg.screenshot(path=f'/home/claude/oyunlar/ekran-goruntuleri/{oyun}/nasil_tr_dikey_390x844.png'); pg.click('#nasilX')
    pg.click('#bOyna'); pg.wait_for_selector('#hizliIpucu:not([hidden])', timeout=5000)
    pg.screenshot(path=f'/home/claude/oyunlar/ekran-goruntuleri/{oyun}/ipucu3sn_tr_dikey_390x844.png')
    pg.wait_for_selector('#hizliIpucu', state='hidden', timeout=6000); log.append('3 sn ipucu kendiliginden kapandi')
    pg.wait_for_selector('#deste.alinabilir', timeout=60000)
    # ipucu düğmesi
    say0 = pg.inner_text('#ipucuSay'); pg.tap('#bIpucu'); pg.wait_for_timeout(200); say1 = pg.inner_text('#ipucuSay')
    log.append(f'ipucu {say0}->{say1}: ' + pg.inner_text('#siraSerit')); assert int(say1) == int(say0) - 1
    pg.screenshot(path=f'/home/claude/oyunlar/ekran-goruntuleri/{oyun}/oyun_tr_ipucu_dikey_390x844.png')
    # duraklat
    pg.tap('#bMenu'); pg.wait_for_selector('#modalX'); log.append('duraklat: ' + pg.inner_text('#modalKutu h2'))
    pg.tap('#modalX'); assert pg.locator('#modal').is_hidden()
    pg.tap('#bMenu'); pg.tap('#bAnaM'); pg.wait_for_selector('#ana.acik'); log.append('ana ekrana donuldu')
    # yeni oyun, sayfa yenilemeden tekrar
    pg.tap('#bOyna'); pg.wait_for_selector('#deste.alinabilir', timeout=60000); log.append('yeniden baslatildi')
    # el sonu penceresinin X düğmesi: hızlı kip 2
    pg.goto(f'http://127.0.0.1:{port}/{oyun}/index.html?tohum=31&hizli=2'); pg.wait_for_function('window.__okeyHazir===true')
    pg.click('#bOyna'); pg.wait_for_selector('#modal:not([hidden]) #bDevam', timeout=120000)
    pg.wait_for_function("!document.querySelector('#bDevam').disabled")
    pg.screenshot(path=f'/home/claude/oyunlar/ekran-goruntuleri/{oyun}/elsonu_tr_dikey_390x844.png')
    odul = pg.locator('#bOdul'); pg.click('#bOdul'); pg.wait_for_timeout(100); log.append('odul: ' + odul.inner_text())
    pg.click('#modalX'); pg.wait_for_timeout(300); log.append('X ile sonraki ele gecildi: modal gizli=' + str(pg.locator('#modal').is_hidden()))
    # oyun sonuna kadar (hizli=2: pencereler elle) -> oyun sonu penceresinde X = ana ekran
    for _ in range(40):
        pg.wait_for_selector('#modal:not([hidden])', timeout=120000)
        if pg.locator('#bTekrar').count(): break
        pg.wait_for_function("!document.querySelector('#bDevam').disabled"); pg.click('#modalX'); pg.wait_for_timeout(100)
    log.append('oyun sonu: ' + pg.inner_text('#modalKutu h2'))
    pg.click('#modalX'); pg.wait_for_selector('#ana.acik'); log.append('oyun sonu X -> ana ekran')
    b.close()
print(json.dumps({'log': log, 'konsol': konsol}, indent=1, ensure_ascii=False))
