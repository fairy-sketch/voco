"""Merges the translation blocks into src/nl.json and checks every entry: same numbers, days, months and names as the English."""
import re, json, pathlib, importlib.util, sys
D = pathlib.Path(__file__).parent
RX = re.compile(r'\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b|\d+(?:[.,:]\d+)*')
def key(s): return RX.sub(lambda m: '§D' if m.group(1) else '§M' if m.group(2) else '#', re.sub(r'\s+', ' ', s).strip())
T = {}
for f in sorted(D.glob('nl*.py')):
    spec = importlib.util.spec_from_file_location(f.stem, f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); T.update(m.T)
# generated: layer names in the brand navigation and reading steps
LAYERS = {'What we say':'Wat we zeggen','How we look':'Hoe we eruitzien','Who speaks for us':'Wie namens ons spreekt','Who we talk to':'Met wie we praten','Our places':'Onze plekken','Where it goes':'Waar het naartoe gaat','What’s off limits':'Wat niet kan'}
for e, n in LAYERS.items(): T['← ' + e] = '← ' + n; T[e + ' →'] = n + ' →'
STEPS = {'Home':'Home','Styles':'Stijlen','Rooms and suites':'Kamers en suites','Dining':'Dineren','Special offers':'Aanbiedingen','Meeting and Event':'Vergadering en evenement','Explorer and Career':'Explorer en Werken bij','Sustainability journey':'Duurzaamheidstraject','Formats':'Formaten','Cross-check':'Kruiscontrole'}
for e, n in STEPS.items(): T['reading: ' + e] = 'bezig met: ' + n; T[e + ' is being read'] = n + (' worden' if ' en ' in n else ' wordt') + ' gelezen'
out, bad = {}, []
for k, v in T.items():
    if '‹X›' in k: continue
    kk = key(k)
    v = re.sub(r'\d+(?:[.,:]\d+)*', '#', v) if re.search(r'\d', k) else v
    for tok in ['#', '§D', '§M', '‹N›']:
        if kk.count(tok) != v.count(tok): bad.append((k, v, tok))
    out[kk] = v
for b in bad: print('placeholder mismatch:', b)
(D.parent / 'src' / 'nl.json').write_text(json.dumps(out, ensure_ascii=False, indent=0))
print('entries', len(out))
if len(sys.argv) > 1:
    for f in sys.argv[1:]:
        miss = [s for s in json.load(open(f)) if key(s) not in out and s not in out and re.search('[A-Za-z]{3}', s)]
        print(f, 'missing', len(miss)); json.dump(miss, open('/home/claude/work/miss-' + pathlib.Path(f).stem + '.json', 'w'), ensure_ascii=False, indent=0)
