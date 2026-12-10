import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).parent.parent / 'dist'); PORT = '8811'; OUT = pathlib.Path('/home/claude/work/vshots'); OUT.mkdir(exist_ok=True)
routes = sys.argv[1].split(',') if len(sys.argv) > 1 else ['start','offers','social','newsletter','plan','inhouse','motion','website','brand','read']
full = len(sys.argv) > 2
srv = subprocess.Popen(['python3','-m','http.server',PORT,'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width':1440,'height':900}); ctx.route('**/*vocohotels.com/**', lambda r: r.abort()); pg = ctx.new_page(); errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('console: ' + m.text[:200]) if m.type == 'error' and 'ERR_' not in m.text and 'Failed to load' not in m.text else None)
        pg.goto(f'http://127.0.0.1:{PORT}/'); pg.evaluate("localStorage.setItem('eadem_voco_seen','1')")
        for r in routes:
            pg.goto('about:blank'); pg.goto(f'http://127.0.0.1:{PORT}/#{r}'); pg.wait_for_timeout(900)
            pg.screenshot(path=str(OUT / f'{r}.jpg'), type='jpeg', quality=62, full_page=full)
        print('errors:', errs)
        b.close()
finally:
    srv.terminate()
