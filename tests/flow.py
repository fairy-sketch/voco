import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).parent.parent / 'dist'); PORT = '8812'; OUT = pathlib.Path('/home/claude/work/vshots'); OUT.mkdir(exist_ok=True)
srv = subprocess.Popen(['python3','-m','http.server',PORT,'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width':1440,'height':900}); ctx.route('**/*vocohotels.com/**', lambda r: r.abort()); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        U = f'http://127.0.0.1:{PORT}/'
        pg.goto(U); pg.evaluate("localStorage.setItem('eadem_voco_seen','1')")
        def go(r): pg.goto('about:blank'); pg.goto(U + '#' + r); pg.wait_for_timeout(700)
        def shot(n, full=False): pg.screenshot(path=str(OUT / f'f-{n}.jpg'), type='jpeg', quality=60, full_page=full)
        go('social'); pg.click('text=NYE party'); pg.wait_for_timeout(5200); shot('social-res')
        go('offers'); pg.click('.dumpf >> text=Sleep and Dine'); pg.wait_for_timeout(2600); shot('offers-ask'); pg.click('.v-opt >> nth=0'); pg.wait_for_timeout(3600); shot('offers-res'); pg.click('text=Open and adjust'); pg.wait_for_timeout(600); shot('offers-ed'); pg.click('text=Create as draft in WordPress'); pg.click('text=Make all four'); pg.wait_for_timeout(500); shot('offers-more', True)
        go('inhouse'); pg.click('text=Table card for Le Petit Chef'); pg.wait_for_timeout(5200); shot('inhouse-res')
        pg.click('.v-tabs >> text=Lobby'); pg.wait_for_timeout(400); shot('inhouse-screen')
        go('motion'); pg.click('text=Teaser for the NYE party'); pg.wait_for_timeout(2400); pg.click('.v-opt >> nth=0'); pg.wait_for_timeout(4200); shot('motion-res')
        go('website'); shot('website', True); pg.click('text=Page for De Grutto'); pg.wait_for_timeout(2600); pg.click('.v-opt >> nth=0'); pg.wait_for_timeout(3600); shot('website-res')
        go('newsletter'); shot('nl'); pg.click('text=View and finish'); pg.wait_for_timeout(600); shot('nl-ed', True)
        go('offers'); shot('offers-home', True); pg.click('text=Open the plan'); pg.wait_for_timeout(600); shot('occ'); pg.click('text=Prepare all 12'); pg.wait_for_timeout(4200); pg.click('.plc >> text=View >> nth=3'); pg.wait_for_timeout(500); shot('occ-pv'); go('offers'); pg.click('.dumpf >> text=NYE Party'); pg.wait_for_timeout(2600); pg.click('.v-opt >> nth=0'); pg.wait_for_timeout(3600); shot('offers-nye')
        go('brand'); shot('brand', True); pg.click('.mxc >> nth=1'); pg.wait_for_timeout(500); shot('brand-look', True)
        pg.evaluate("localStorage.removeItem('eadem_voco_seen')"); go('read'); shot('read0'); pg.click('text=Read >> nth=-1'); pg.wait_for_timeout(2500); shot('read1'); pg.wait_for_timeout(4500); shot('read2')
        print('errors:', errs); b.close()
finally:
    srv.terminate()
