"""Clicks every control on every screen and reports the ones without a visible consequence, plus any error.
A control may do nothing only if it is the option that is already selected."""
import sys, subprocess, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).parent.parent / 'dist'); PORT = '8813'
SNAP = "() => document.getElementById('app').innerHTML + '|' + document.getElementById('pv').innerHTML + '|' + location.hash + '|' + [...document.querySelectorAll('textarea,input:not([type=file])')].map(e => e.value).join('~')"
LIST = "() => [...document.querySelectorAll('#app [data-a], #pv [data-a], #app a[href^=\"#\"]')].filter(e => e.offsetParent !== null && !e.disabled).map((e, i) => ({ i, a: e.dataset.a || 'link', v: e.dataset.v || e.getAttribute('href') || '', t: (e.textContent || '').trim().slice(0, 40), pressed: e.getAttribute('aria-pressed') }))"
# states: route + setup clicks (selector, wait ms)
RFB = ('[data-a=role][data-v=fb]', 300); RREV = ('[data-a=role][data-v=rev]', 300); ROPS = ('[data-a=role][data-v=ops]', 300); OPEN1 = ('.v-rvstart [data-a=apopen]', 300)
STATES = [('start', []), ('offers', []), ('offers', [('[data-a=demo][data-v="offers:1"]', 420)]), ('offers', [('[data-a=demo][data-v="offers:1"]', 420), ('.v-opt >> nth=0', 420)]), ('offers', [('[data-a=demo][data-v="offers:2"]', 420), ('.v-opt >> nth=0', 420), ('[data-a=ofedit]', 250)]),
  ('offers', [('[data-a=demo][data-v="offers:1"]', 420), ('.v-opt >> nth=0', 420), ('[data-a=ofedit]', 250), ('[data-a=apsend]', 250)]),
  ('social', []), ('social', [('[data-a=demo][data-v$=":1"]', 420)]), ('newsletter', []), ('newsletter', [('[data-a=nlopen]', 250)]), ('newsletter', [('[data-a=nlopen]', 250), ('[data-a=apsend]', 250)]),
  ('plan', []), ('plan', [('[data-a=occprice][data-v=none]', 420)]), ('inhouse', []), ('inhouse', [('[data-a=demo][data-v="inhouse:1"]', 420)]), ('motion', []), ('motion', [('[data-a=demo][data-v$=":1"]', 420)]), ('motion', [('[data-a=demo][data-v$=":1"]', 420), ('.v-opt >> nth=3', 420)]),
  ('website', []), ('website', [('[data-a=demo][data-v="website:0"]', 420), ('.v-opt >> nth=0', 420)]), ('brand', []), ('brand', [('.mxc >> nth=0', 250)]), ('brand', [('.mxc >> nth=1', 250)]), ('brand', [('.mxc >> nth=7', 250)]), ('read', []), ('approvals', []), ('start', [RFB]), ('start', [RFB, OPEN1]), ('start', [RFB, OPEN1, ('[data-a=apask]', 200)]), ('start', [ROPS]), ('inhouse', [('[data-a=demo][data-v="inhouse:1"]', 420), ('[data-a=apsend] >> nth=0', 250)]), ('approvals', [('[data-a=ruleadd]', 200)]), ('start', [RREV]), ('start', [RREV, OPEN1]), ('approvals', [('[data-a=apaway][data-v=fb]', 200)]), ('plan', [])]
def main():
    global bad, errs, n
    srv = subprocess.Popen(['python3','-m','http.server',PORT,'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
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
                if only and (si < int(only[5:]) if only.startswith('from:') else route != only): continue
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

if __name__ == "__main__":
    main()
