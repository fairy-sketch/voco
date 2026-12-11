"""Plays through the day of the marketing person at voco The Hague and takes a screenshot at each step.
Usage: journeys.py [en|nl] [desktop|phone] [journey ids, comma-separated]"""
import sys, subprocess, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = str(pathlib.Path(__file__).parent.parent / 'dist'); PORT = '8817'; OUT = pathlib.Path('/home/claude/work/j')
lang = sys.argv[1] if len(sys.argv) > 1 else 'en'; dev = sys.argv[2] if len(sys.argv) > 2 else 'desktop'; only = sys.argv[3].split(',') if len(sys.argv) > 3 else None
NL = lang == 'nl'
J = {
 'j1': [('fresh',), ('goto','read'), ('shot','read-start'), ('click','[data-a=rdgo]'), ('wait',7000), ('shot','read-done'), ('click','.v-src a.bb'), ('wait',800), ('shot','dashboard')],
 'j2': [('goto','start'), ('type','#uin','Valentine’s dinner at Botanica, a post for locals' if not NL else 'Valentijnsdiner in Botanica, een bericht voor buurtbewoners'), ('click','[data-a=ugo]'), ('wait',3800), ('shot','custom-post'),
        ('fillq','w','Saturday 14 February, 19:00' if not NL else 'zaterdag 14 februari, 19:00'), ('wait',600), ('shot','custom-answered'), ('click','[data-a=apsend]'), ('wait',500), ('shot','custom-scheduled')],
 'j3': [('goto','inhouse'), ('type','#in-inhouse','A table card for Le Petit Chef' if not NL else 'Een tafelkaart voor Le Petit Chef'), ('click','[data-a=make][data-v=inhouse]'), ('wait',4200), ('shot','typed-tablecard')],
 'j4': [('goto','brand'), ('shot','brand'), ('click','[data-a=sharp] >> nth=0'), ('wait',500), ('shot','brand-pet-answered'), ('goto','inhouse'), ('click','.v-card >> nth=3'), ('wait',500), ('shot','pet-roomcard'), ('key','Escape'), ('goto','website'), ('click','[data-a=apsend][data-v="fix:petfee"]'), ('wait',400), ('shot','website-petfee')],
 'j5': [('goto','offers'), ('click','.dumpf [data-a=demo] >> nth=0'), ('wait',2600), ('click','.v-opt >> nth=0'), ('wait',3800), ('shot','offer-nye'), ('click','a[href="#plan"] >> nth=0'), ('wait',600), ('fill','#occp','from €95 per person' if not NL else 'vanaf €95 per persoon'), ('click','[data-a=occprice][data-v=set]'), ('wait',400), ('shot','plan-ready'), ('click','.plc [data-a=occview] >> nth=3'), ('wait',500), ('shot','plan-lobby')],
 'j6': [('goto','newsletter'), ('type','#nlin','jazz evening at Ultramarijn every Thursday' if not NL else 'jazzavond in Ultramarijn, elke donderdag'), ('click','[data-a=nladd]'), ('wait',500), ('shot','nl-added'), ('click','[data-a=nlopen]'), ('wait',600), ('shot','nl-editor', True), ('click','[data-a=apsend]'), ('wait',300), ('click','[data-a=role][data-v=rev]'), ('wait',300), ('click','.v-rvstart [data-a=apopen]'), ('wait',400), ('fill','#apf-nyeprice','€ 149'), ('click','[data-a=apfact][data-v="nyeprice:"]'), ('wait',300), ('click','[data-a=approve]'), ('wait',300), ('click','[data-a=role][data-v=ops]'), ('wait',300), ('click','.v-rvstart [data-a=apopen]'), ('wait',400), ('shot','nl-ops-review'), ('click','[data-a=approve]'), ('wait',300), ('click','[data-a=role][data-v=mk]'), ('wait',300), ('hash','newsletter'), ('wait',500), ('click','[data-a=nlmore]'), ('wait',500), ('shot','nl-more')],
 'j7': [('goto','motion'), ('click','.dumpf [data-a=demo] >> nth=1'), ('wait',2400), ('click','.v-opt >> nth=3'), ('wait',4500), ('shot','motion-916'), ('click','[data-v="motion:fmt:16:9"]'), ('wait',3500), ('shot','motion-169')],
 'j8': [('goto','offers'), ('type','#in-offers','Sleep and Dine for January weekends' if not NL else 'Slapen en Dineren voor januari'), ('click','[data-a=make][data-v=offers]'), ('wait',2400), ('click','.v-opt >> nth=0'), ('wait',3800), ('click','[data-a=ofedit]'), ('wait',600), ('shot','offer-editor'), ('click','[data-a=ofm][data-v="1"]'), ('wait',500), ('shot','offer-editor-phone'),
        ('fill','#ofin','make it shorter' if not NL else 'maak het korter'), ('click','[data-a=ofsay]'), ('wait',400), ('shot','offer-shorter')],
 'j10': [('goto','approvals'), ('shot','mk-approvals', True),
        ('click','[data-a=role][data-v=rev]'), ('wait',400), ('shot','rev-start'), ('click','.v-rvstart [data-a=apopen]'), ('wait',600), ('shot','rev-plan', True),
        ('fill','#apf-nyeprice','€ 149'), ('click','[data-a=apfact][data-v="nyeprice:"]'), ('wait',300), ('click','[data-a=approve]'), ('wait',500), ('shot','rev-pet', True),
        ('click','[data-a=apfact][data-v="pet:€35"]'), ('wait',300), ('click','[data-a=approve]'), ('wait',500),
        ('click','[data-a=role][data-v=fb]'), ('wait',400), ('shot','fb-start'), ('click','.v-rvstart [data-a=apopen]'), ('wait',600), ('shot','fb-review', True),
        ('fill','#apf-lpctime','18:30'), ('click','[data-a=apfact][data-v="lpctime:"]'), ('wait',300),
        ('click','[data-a=apask]'), ('click','[data-a=apchip][data-v="Other headline"]'), ('fill','#apin','Please mention the vegetarian menu' if not NL else 'Graag het vegetarische menu noemen'), ('click','[data-a=apreq]'), ('wait',500), ('shot','fb-sentback'),
        ('click','[data-a=role][data-v=mk]'), ('wait',300), ('shot','mk-start-change'), ('hash','approvals'), ('click','[data-a=apapply]'), ('wait',400), ('shot','mk-applied'),
        ('click','[data-a=role][data-v=fb]'), ('click','.v-rvstart [data-a=apopen]'), ('wait',500), ('click','[data-a=approve]'), ('wait',500),
        ('click','[data-a=role][data-v=ops]'), ('wait',300), ('shot','ops-start'), ('click','.v-rvstart [data-a=apopen]'), ('wait',500), ('shot','ops-review', True), ('click','[data-a=approve]'), ('wait',500), ('click','[data-a=approve]'), ('wait',500), ('click','[data-a=approve]'), ('wait',500), ('shot','ops-after', True),
        ('click','[data-a=role][data-v=mk]'), ('wait',300), ('hash','plan'), ('wait',400), ('shot','mk-plan', True), ('hash','approvals'), ('click','[data-a=apaway][data-v=fb]'), ('wait',300), ('shot','mk-log', True)],
 'j9': [('goto','start'), ('click','[data-a=ugo]'), ('wait',300), ('shot','empty-create'), ('type','#uin','hello'), ('click','[data-a=ugo]'), ('wait',1200), ('shot','vague-create'), ('goto','website'), ('click','[data-a=wsctx] >> nth=0'), ('wait',300), ('shot','website-ctx')],
}
errs = []
srv = subprocess.Popen(['python3','-m','http.server',PORT,'--bind','127.0.0.1'],cwd=ROOT,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as p:
        b = p.chromium.launch(); vp = {'width':1440,'height':900} if dev == 'desktop' else {'width':390,'height':844}
        for jid, steps in J.items():
            if only and jid not in only: continue
            ctx = b.new_context(viewport=vp, device_scale_factor=1, is_mobile=dev != 'desktop', has_touch=dev != 'desktop'); ctx.route('**/*vocohotels.com/**', lambda r: r.abort()); pg = ctx.new_page()
            pg.on('pageerror', lambda e, j=jid: errs.append(j + ': ' + str(e)[:200]))
            U = f'http://127.0.0.1:{PORT}/'; pg.goto(U); pg.evaluate("(l) => { localStorage.clear(); localStorage.setItem('eadem_voco_seen','1'); if (l === 'nl') localStorage.setItem('eadem_voco_lang','nl'); }", lang)
            for st in steps:
                a = st[0]
                try:
                    if a == 'fresh': pg.evaluate("localStorage.removeItem('eadem_voco_seen')")
                    elif a == 'goto': pg.goto('about:blank'); pg.goto(U + '#' + st[1]); pg.wait_for_timeout(500)
                    elif a == 'hash': pg.evaluate("(h) => { location.hash = '#' + h; }", st[1]); pg.wait_for_timeout(400)
                    elif a == 'type': pg.click(st[1]); pg.keyboard.type(st[2], delay=4)
                    elif a == 'fill': pg.fill(st[1], st[2])
                    elif a == 'fillq': pg.fill(f'input[id^="q-c"][id$="{st[1]}"]', st[2]); pg.click(f'button[data-a=ansin][data-v$="{st[1]}"]')
                    elif a == 'click': pg.click(st[1], timeout=4000)
                    elif a == 'key': pg.keyboard.press(st[1])
                    elif a == 'wait': pg.wait_for_timeout(st[1])
                    elif a == 'shot': pg.screenshot(path=str(OUT / f'{lang}-{dev}-{jid}-{st[1]}.jpg'), type='jpeg', quality=58, full_page=len(st) > 2)
                except Exception as e: errs.append(f'{jid} step {st}: {str(e).splitlines()[0][:160]}')
            ctx.close()
        b.close()
finally:
    srv.terminate()
print('errors:', len(errs)); [print('  ', e) for e in errs]
