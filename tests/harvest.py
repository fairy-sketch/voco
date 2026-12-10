"""Collects every English text the dummy can show (all screens, after every click) as keys for src/nl.json.
Prints the keys that nl.json does not have yet into /home/claude/work/missing.json."""
import sys, subprocess, time, pathlib, json, re
from playwright.sync_api import sync_playwright
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from smoke import STATES  # same screens as the click test
ROOT = str(pathlib.Path(__file__).parent.parent / 'dist'); PORT = '8815'
DAYS = 'Mon|Tue|Wed|Thu|Fri|Sat|Sun'; MONS = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec'
RX = re.compile(r'\b(' + DAYS + r')\b|\b(' + MONS + r')\b|\d+(?:[.,:]\d+)*')
def key(s): return RX.sub(lambda m: '§D' if m.group(1) else '§M' if m.group(2) else '#', s)
COLLECT = """() => { const out = []; const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())){ const p = n.parentElement; if (!p || p.closest('textarea, script, style, [data-noi18n]')) continue; out.push(n.nodeValue); }
  for (const el of document.querySelectorAll('[placeholder], [title], [aria-label]')) for (const a of ['placeholder','title','aria-label']) if (el.getAttribute(a)) out.push(el.getAttribute(a));
  for (const el of document.querySelectorAll('[data-a=copy]')) out.push(el.dataset.v);
  return out; }"""
EXTRA = "() => [].concat(...Object.values(CH).filter(c => c.demos).map(c => c.demos.map(d => d[2])), START_DEMO.map(d => d[0]), NL_DEMO.map(d => d[1]))"
import os
NLMODE = os.environ.get('NLMODE') == '1'
PART = pathlib.Path('/home/claude/work/harvest-' + ('nl' if NLMODE else 'part') + '.json')
state = json.loads(PART.read_text()) if PART.exists() else {'found':{}, 'done':[]}
found = state['found']
def save(tag): state['done'].append(tag); PART.write_text(json.dumps(state, ensure_ascii=False))
def add(lst):
    for s in lst:
        c = re.sub(r'\s+', ' ', s or '').strip()
        if c and re.search('[A-Za-z]', c):
            k = c if c in found else key(c)
            found.setdefault(key(c), c)
srv = subprocess.Popen(['python3','-m','http.server',PORT,'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width':1440,'height':900}); ctx.route('**/*vocohotels.com/**', lambda r: r.abort()); pg = ctx.new_page()
        U = f'http://127.0.0.1:{PORT}/'
        def setup(route, steps):
            pg.goto('about:blank'); pg.goto(U); pg.evaluate("localStorage.clear(); localStorage.setItem('eadem_voco_seen','1'); localStorage.setItem('eadem_fast','1'); " + ("localStorage.setItem('eadem_voco_lang','nl');" if NLMODE else '')); pg.goto('about:blank'); pg.goto(U + '#' + route); pg.wait_for_timeout(200)
            for sel, w in steps: pg.click(sel); pg.wait_for_timeout(w)
        if 'pre' not in state['done']:
          setup('start', []); add(pg.evaluate(EXTRA))
          # reading flow and answered states
          pg.evaluate("localStorage.removeItem('eadem_voco_seen')"); pg.goto('about:blank'); pg.goto(U + '#read'); pg.wait_for_timeout(200); add(pg.evaluate(COLLECT))
          pg.click('[data-a=rdgo]'); 
          for i in range(14): pg.wait_for_timeout(60); add(pg.evaluate(COLLECT))
          # sentences about something new: names become the placeholder ‹N›
          for ch, sent, name in [('social','Valentine’s dinner at Botanica, a post for locals','Valentine’s dinner'), ('inhouse','A table card for the jazz evening every Thursday','The jazz evening'), ('offers','Kingsday brunch in the Atrium','Kingsday brunch'), ('motion','A teaser for the wine tasting on 20 January','The wine tasting'), ('website','A page for our spring wedding fair','Our spring wedding fair')]:
              setup(ch, []); pg.fill('#in-' + ch, sent); pg.click(f'[data-a=make][data-v={ch}]'); pg.wait_for_timeout(500)
              if pg.locator('.v-opt').count(): pg.click('.v-opt >> nth=0'); pg.wait_for_timeout(600)
              add([x.replace(name, '‹N›') for x in pg.evaluate(COLLECT)])
              for btn in pg.locator('[data-a=ansin]').all()[:1]:
                  pg.locator('.v-q input').first.fill('Saturday 14 February'); btn.click(); pg.wait_for_timeout(300); add([x.replace(name, '‹N›') for x in pg.evaluate(COLLECT)])
          setup('newsletter', []); pg.fill('#nlin', 'jazz evening at Ultramarijn every Thursday'); pg.click('[data-a=nladd]'); pg.wait_for_timeout(200); add([x.replace('Jazz evening', '‹N›') for x in pg.evaluate(COLLECT)]); pg.click('[data-a=nlopen]'); pg.wait_for_timeout(300); add([x.replace('Jazz evening', '‹N›') for x in pg.evaluate(COLLECT)])
          save('pre')
        for si, (route, steps) in enumerate(STATES):
            if str(si) in state['done'] or (os.environ.get('ONLY') and str(si) not in os.environ['ONLY'].split(',')): continue
            setup(route, steps); add(pg.evaluate(COLLECT)); items = pg.evaluate("() => [...document.querySelectorAll('#app [data-a], #pv [data-a], #app a[href^=\"#\"]')].filter(e => e.offsetParent !== null && !e.disabled).length")
            for i in range(items):
                setup(route, steps)
                h = pg.locator('#app [data-a], #pv [data-a], #app a[href^="#"]').locator('visible=true')
                if i >= h.count(): continue
                try: h.nth(i).click(timeout=1500)
                except Exception: continue
                pg.wait_for_timeout(90); add(pg.evaluate(COLLECT)); pg.wait_for_timeout(160); add(pg.evaluate(COLLECT))
            save(str(si)); print(si, route, len(found), flush=True)
        b.close()
finally:
    srv.terminate()
if NLMODE:
    EN = re.compile(r"\b(the|and|your|you|with|for|to|what|who|not|yet|from|every|this|are|our|will|does|should|has|have|by|at|it|is being|ready|page|piece|pieces|post|offer|open|add|view|check|schedule|draft|build|remove)\b", re.I)
    SKIP = re.compile(r'^(thehague\.vocohotels|https?:|[a-z0-9.\-]+\.(com|nl)(/\S*)?$|\S+@ihg\.com)|Founders Grotesk|Bold Flavo|Ready to ring|check-out is by|three-course set menu at|Every Drop Counts Room$|Stay Longer and Save|Free Breakfast Offer|The Hague By Bike|Le Petit Chef Experience|Cyber Exclusive|Celebrate the Season$|Where city meets beach|An urban home|«Come on in»|Rooms & Suites|Check availability|Special offers|Meeting and Event|Dining$|Pet Getaway|well-behaved|from #th of August|set menu or buffet|by #am|# PM')
    left = sorted(set(v for v in found.values() if EN.search(v) and not SKIP.search(v)))
    json.dump(left, open('/home/claude/work/nl-left.json', 'w'), ensure_ascii=False, indent=0); print('english left', len(left)); raise SystemExit
nl = json.loads((pathlib.Path(__file__).parent.parent / 'src' / 'nl.json').read_text())
missing = {k: v for k, v in found.items() if k not in nl and v not in nl}
json.dump(found, open('/home/claude/work/strings.json', 'w'), ensure_ascii=False, indent=0)
json.dump(missing, open('/home/claude/work/missing.json', 'w'), ensure_ascii=False, indent=0)
print('strings', len(found), 'missing', len(missing))
