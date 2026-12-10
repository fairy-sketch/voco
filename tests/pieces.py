"""Renders every piece (topic x format x variant x headline, with and without answered facts, EN and NL)
at full size and reports anything cut off, sticking out or squeezed. Exit 1 if anything is found."""
import sys, subprocess, time, pathlib, json
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).parent.parent / 'dist'); PORT = '8816'
CHECK = r"""(args) => { const [lang, answered] = args; P.lang = lang; P.ans = answered ? { nyeprice:'from €95 per person, dinner and party', lpctime:'18:30', sdprice:'from €189 per night for two', pet:'€35', royal:'2027', gruttom2:'up to 135 people, 160 m²', gruttoeq:'screen, sound, daylight' } : {};
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;width:4000px'; document.body.appendChild(box);
  const jobs = [];
  for (const tk of TOPIC_ORDER){
    for (const vi of [0,1,2]) for (const hook of [0,1,2]) jobs.push(['post vi' + vi + ' h' + hook, tk, () => pcPost(tk, { vi, hook })]);
    jobs.push(['post thanks', tk, () => pcPost(tk, { vi:0, hook:2, thanks:1 })]);
    for (const fmt of Object.keys(IN_FMT)) for (const hook of [0,1,2]) for (const qr of [true, false]) jobs.push(['in ' + fmt + ' h' + hook + (qr ? '' : ' noqr'), tk, () => pcIn(tk, fmt, { hook, qr })]);
    for (const fmt of Object.keys(MO_SIZE)) for (const i of [0,1,2]) jobs.push(['motion ' + fmt + ' s' + i, tk, () => moScene(tk, fmt, i)]);
    jobs.push(['mail lead', tk, () => mailSec({ topic:tk, form:'date' }, 0)]); jobs.push(['mail short', tk, () => mailSec({ topic:tk, form:'short' }, 1)]); jobs.push(['mail short cut', tk, () => mailSec({ topic:tk, form:'short', cut:1 }, 1)]);
    for (const m of [false, true]) for (const lead of [0,1,2]) for (const id of PG_ORDER) jobs.push(['page ' + (m ? 'phone ' : '') + id + ' h' + lead, tk, () => pgSec(id, tk, { m, lead, faq:true })]);
  }
  for (const t of ['screen','table']) for (const o of [{ tonight:1 }, { welcome:1 }]) jobs.push(['in ' + t + ' ' + Object.keys(o)[0], 'nye', () => pcIn('nye', t, o)]);
  const bad = [];
  for (const [name, tk, fn] of jobs){
    const t = document.createElement('div'); t.innerHTML = fn(); i18nTree(t); box.replaceChildren(...t.childNodes);
    const root = box.firstElementChild; const R = root.getBoundingClientRect(); const fixedH = /height:\s*\d/.test(root.getAttribute('style') || '');
    const probs = new Set();
    for (const el of root.querySelectorAll('*')){
      if (el.closest('.vph') || el.closest('svg')) continue;
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) continue;
      if (r.right > R.right + 1 || r.left < R.left - 1) probs.add('sticks out sideways: ' + (el.textContent || el.className).trim().slice(0, 50));
      if (fixedH && r.bottom > R.bottom + 1) probs.add('cut off at the bottom: ' + (el.textContent || el.className).trim().slice(0, 50));
      if (el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible' && el.children.length === 0) probs.add('text clipped: ' + el.textContent.trim().slice(0, 50));
    }
    for (const row of root.querySelectorAll('.vrow')){ const a = row.children[0], b = row.children[1]; if (!a || !b) continue; const lh = parseFloat(getComputedStyle(a).lineHeight) || parseFloat(getComputedStyle(a).fontSize) * 1.4;
      if (a.getBoundingClientRect().height > lh * 1.6) probs.add('label wraps: ' + a.textContent.trim()); if (b.getBoundingClientRect().height > lh * 2.6) probs.add('value runs over 2 lines: ' + b.textContent.trim().slice(0, 50)); }
    for (const h of root.querySelectorAll('.vh')){ const lh = parseFloat(getComputedStyle(h).lineHeight); if (h.getBoundingClientRect().height > lh * 4.2) probs.add('headline over 4 lines: ' + h.textContent.trim().slice(0, 50)); }
    if (probs.size) bad.push([tk, name, [...probs]]);
  }
  box.remove(); return { n: jobs.length, bad }; }"""
srv = subprocess.Popen(['python3','-m','http.server',PORT,'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
total = []; n = 0
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); ctx = b.new_context(viewport={'width':1440,'height':900}); ctx.route('**/*vocohotels.com/**', lambda r: r.abort()); pg = ctx.new_page()
        pg.goto(f'http://127.0.0.1:{PORT}/'); pg.evaluate("localStorage.setItem('eadem_voco_seen','1')"); pg.reload(); pg.wait_for_timeout(600); pg.evaluate("document.fonts.ready")
        for lang in (sys.argv[1].split(',') if len(sys.argv) > 1 else ['en','nl']):
            for answered in [False, True]:
                r = pg.evaluate(CHECK, [lang, answered]); n += r['n']
                for x in r['bad']: total.append([lang, 'answered' if answered else 'open'] + x)
        b.close()
finally:
    srv.terminate()
json.dump(total, open('/home/claude/work/qa/pieces.json', 'w'), ensure_ascii=False, indent=1)
print('pieces rendered', n, '· with problems', len(total))
from collections import Counter
c = Counter((x[2], x[3].split(' h')[0].split(' noqr')[0]) for x in total)
for k, v in c.most_common(60): print(' ', v, k)
sys.exit(1 if total else 0)
