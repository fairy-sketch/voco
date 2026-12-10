"""Clicks every control on every screen and reports the ones without a visible consequence, plus any error.
A control may do nothing only if it is the option that is already selected."""
import sys, subprocess, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).parent.parent / 'dist'); PORT = '8813'
srv = subprocess.Popen(['python3','-m','http.server',PORT,'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
SNAP = "() => document.getElementById('app').innerHTML + '|' + document.getElementById('pv').innerHTML + '|' + location.hash + '|' + [...document.querySelectorAll('textarea,input:not([type=file])')].map(e => e.value).join('~')"
LIST = "() => [...document.querySelectorAll('#app [data-a], #pv [data-a], #app a[href^=\"#\"]')].filter(e => e.offsetParent !== null && !e.disabled).map((e, i) => ({ i, a: e.dataset.a || 'link', v: e.dataset.v || e.getAttribute('href') || '', t: (e.textContent || '').trim().slice(0, 40), pressed: e.getAttribute('aria-pressed') }))"
# states: route + setup clicks (selector, wait ms)
STATES = [('start', []), ('offers', []), ('offers', [('.dumpf >> text=Sleep and Dine', 420)]), ('offers', [('.dumpf >> text=Sleep and Dine', 420), ('.v-opt >> nth=0', 420)]), ('offers', [('.dumpf >> text=Pet package', 420), ('.v-opt >> nth=0', 420), ('text=Open and adjust', 250)]),
  ('offers', [('.dumpf >> text=Sleep and Dine', 420), ('.v-opt >> nth=0', 420), ('text=Open and adjust', 250), ('text=Create as draft in WordPress', 250), ('text=Make all four', 250)]),
  ('social', []), ('social', [('.dumpf >> text=Le Petit Chef', 420)]), ('newsletter', []), ('newsletter', [('text=View and finish', 250)]), ('newsletter', [('text=View and finish', 250), ('text=Hand over as a draft', 250), ('text=Make all three', 250)]),
  ('plan', []), ('plan', [('text=Prepare all 12', 420)]), ('inhouse', []), ('inhouse', [('.dumpf >> text=Lobby screen for the NYE party', 420)]), ('motion', []), ('motion', [('.dumpf >> text=Le Petit Chef', 420)]), ('motion', [('.dumpf >> text=Le Petit Chef', 420), ('.v-opt >> nth=3', 420)]),
  ('website', []), ('website', [('.dumpf >> text=Page for De Grutto', 420), ('.v-opt >> nth=0', 420)]), ('brand', []), ('brand', [('.mxc >> nth=0', 250)]), ('brand', [('.mxc >> nth=1', 250)]), ('brand', [('.mxc >> nth=7', 250)]), ('read', [])]
bad = []; errs = []; n = 0
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width':1440,'height':900}); ctx.route('**/*vocohotels.com/**', lambda r: r.abort()); pg = ctx.new_page()
        pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        U = f'http://127.0.0.1:{PORT}/'
        def setup(route, steps):
            pg.goto('about:blank'); pg.goto(U); pg.evaluate("localStorage.clear(); localStorage.setItem('eadem_voco_seen','1'); localStorage.setItem('eadem_fast','1')"); pg.goto('about:blank'); pg.goto(U + '#' + route); pg.wait_for_timeout(200)
            for sel, w in steps: pg.click(sel); pg.wait_for_timeout(w)
        only = sys.argv[1] if len(sys.argv) > 1 else None
        for si, (route, steps) in enumerate(STATES):
            if only and route != only: continue
            setup(route, steps); items = pg.evaluate(LIST)
            for it in items:
                setup(route, steps); els = pg.evaluate(LIST)
                if it['i'] >= len(els): continue
                before = pg.evaluate(SNAP)
                h = pg.locator('#app [data-a], #pv [data-a], #app a[href^="#"]').locator('visible=true').nth(it['i'])
                try: h.click(timeout=2000)
                except Exception as e: bad.append((route, si, it['a'], it['t'], 'not clickable')); continue
                pg.wait_for_timeout(420); n += 1
                after = pg.evaluate(SNAP); flash = pg.evaluate("() => !!document.querySelector('.flash')")
                if before == after and not flash and it['pressed'] != 'true' and it['a'] not in ('copy',): bad.append((route, si, it['a'], it['v'][:30], it['t']))
        b.close()
finally:
    srv.terminate()
print('clicked', n, '· errors', errs)
print('no visible consequence:', len(bad))
for x in bad: print('  ', x)
sys.exit(1 if bad or errs else 0)
