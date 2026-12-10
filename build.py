#!/usr/bin/env python3
"""Builds dist/index.html from src/. Fonts live in dist/fonts/."""
import pathlib, re
S = pathlib.Path(__file__).parent / 'src'; D = pathlib.Path(__file__).parent / 'dist'
r = lambda n: (S / n).read_text()
svg = lambda n: re.sub(r'\s*\n\s*', '', r(n)).replace('`', '')
js = '\n'.join([r('qrcode.js'), 'const LOGO_SVG = `' + svg('logo.svg') + '`;', 'const FINCH_SVG = `' + svg('finch.svg') + '`;', r('data.js'), r('pieces.js'), r('app1.js'), r('approvals.js'), r('i18n.js'), r('app2.js')])
assert '</script' not in js
icon = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 72 72'%3E%3Crect width='72' height='72' rx='18' fill='%231C1C1A'/%3E%3Ctext x='36' y='47' text-anchor='middle' font-family='Satoshi,Helvetica,Arial,sans-serif' font-weight='700' font-size='34' letter-spacing='-1.5' fill='%23fff'%3Ee_%3C/text%3E%3C/svg%3E"
import json
nl = json.dumps(json.loads(r('nl.json')), ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Eadem · voco The Hague</title>
<meta name="claude:search" content="Click dummy of Eadem for the hotel voco The Hague. One sentence becomes an offer page, a social post, a newsletter item, a table card, a lobby screen or a short video in the hotel's look. It also shows the brand in seven questions and a list of spots on the hotel website that do not add up. Light bento dashboard with a sidebar; a product prototype for a pitch.">
<link rel="icon" href="{icon}">
<style>
{r('base.css')}
{r('voco.css')}
</style>
</head>
<body>
{r('shell.html')}
<script type="application/json" id="nl-data">{nl}</script>
<script>
{js}
</script>
</body>
</html>
'''
(D / 'index.html').write_text(html)
print('dist/index.html', len(html) // 1024, 'KB')
