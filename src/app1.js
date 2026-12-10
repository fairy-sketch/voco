/* ================= Eadem · voco The Hague. Same frame as every company: one entry, one channel page, one brand. ================= */
const store = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch(e){} };
const stored = k => { try { return localStorage.getItem(k); } catch(e){ return null; } };
const P = { flash:'', ans:{}, ph:{}, remote:false, mk:{}, err:{}, u:{}, pv:null,
  soc:{ plan:{}, pv:{}, conn:false }, nl:{ items:NL_START.map(x => Object.assign({}, x)), removed:[], subj:0, view:'inbox', open:false, handed:false, more:false, err:'' },
  of:null, occ:{ done:{}, busy:{}, price:null }, web:{ fixed:{}, skip:{}, ctx:{} }, mx:{ open:null, q:'', exp:{}, line:false, add:{} }, rd:{ ph:'idle', step:0, srcs:[SITE, 'instagram.com/vocothehague', 'linkedin.com/company/vocothehague', 'facebook.com/vocotheHague'] } };
try { P.ans = JSON.parse(stored('eadem_voco_ans') || '{}') || {}; } catch(e){ P.ans = {}; }
const V = {}, A = {};

/* The examples are tied to December 2026. Outside that window the dummy stands on Monday 14 December. */
const TODAY = (() => { const n = new Date(); return n.getFullYear() === 2026 && n.getMonth() === 11 && n.getDate() >= 10 && n.getDate() <= 22 ? new Date(2026, 11, n.getDate()) : new Date(2026, 11, 14); })();
const DN = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'], MN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const day = off => new Date(TODAY.getTime() + off * 864e5);
const fmtD = d => DN[d.getDay()] + ' ' + d.getDate() + ' ' + MN[d.getMonth()];
const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
const greet = () => { const h = new Date().getHours(); return h < 11 ? 'Good morning' : h < 18 ? 'Hello' : 'Good evening'; };
const svg = (d, s) => `<svg width="${s || 17}" height="${s || 17}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const BACK = 'M15 18l-6-6 6-6';
const socOff = p => p.off === 'fri' ? (((5 - TODAY.getDay() + 7) % 7) || 7) : p.off;

function flash(t){ P.flash = t; clearTimeout(flash.t); flash.t = setTimeout(() => { P.flash = ''; const f = document.querySelector('.flash'); if (f){ f.style.opacity = '0'; setTimeout(() => { if (f.classList.contains('flash') && !P.flash) f.remove(); }, 400); } }, 3200); }
const flashHtml = () => P.flash ? `<div class="flash" role="status">${esc(P.flash)}</div>` : '';
/* A timer only acts if the thing it was started for is still the current one. */
const FAST = stored('eadem_fast') ? .04 : 1; /* tests run the same flows with short timers */
function later(ms, ok, fn){ setTimeout(() => { if (ok()){ fn(); render(); } }, ms * FAST); }
function answer(k, v){ if (v == null || v === '') delete P.ans[k]; else P.ans[k] = v; store('eadem_voco_ans', JSON.stringify(P.ans)); }
/* A sentence about something Eadem has not read: it builds from the sentence, takes place and time from it, and asks only for what is still missing. */
const PLACES = ['Botanica','Ultramarijn','Atrium','De Grutto','the vault','the garden'];
const WHEN_RX = /\b((every|each|elke|iedere)\s+(monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend|maandag|dinsdag|woensdag|donderdag|vrijdag|zaterdag|zondag)|(on\s+)?\d{1,2}\s+(january|february|march|april|may|june|july|august|september|october|november|december|januari|februari|maart|mei|juni|juli|augustus|oktober)(\s+\d{4})?(,?\s+\d{1,2}[:.]\d{2})?)\b/i;
function customTopic(text){ let s = String(text).trim(), when = null, where = null;
  const w = s.match(WHEN_RX); if (w){ when = w[0].replace(/^on\s+/i, ''); when = when.charAt(0).toUpperCase() + when.slice(1); s = s.replace(w[0], ' '); }
  for (const p of PLACES){ const re = new RegExp('\\s*\\b(at|in|op)\\s+(the\\s+|het\\s+|de\\s+)?' + p.replace(/^the /, '') + '\\b', 'i'); if (re.test(s)){ where = p.replace(/^the /, 'The '); s = s.replace(re, ' '); break; } }
  const name = s.replace(/^\s*(please\s+)?(make\s+|create\s+|i need\s+|we need\s+)?(a |an |the |een |de |het )?(new )?(instagram |social )?(post|story|table card|tafelkaart|lobby screen|screen|poster|teaser video|teaser|video|page|offer page|offer|newsletter item|item|card|bericht|pagina)\s*(about|for|on|over|voor)?\s*/i, '').replace(/[,.;:!?].*$/, '').replace(/\s+(for|voor)\s+(locals|guests|families|business guests|our guests|gasten|buurtbewoners)\s*$/i, '').replace(/\s+/g, ' ').trim();
  const words = name.split(' ').filter(Boolean); if (!/[a-z]/i.test(name) || (words.length < 2 && name.length < 8) || /^(hi|hello|hallo|hey|test|help)$/i.test(name)) return null;
  const N = name.charAt(0).toUpperCase() + name.slice(1), k = 'c' + (++customTopic.n);
  TOPICS[k] = { name:N, kind:'Event', custom:true, photo:where === 'Ultramarijn' ? 'ultramarijn' : where === 'Botanica' ? 'botanica' : 'facade', page:'/', kicker:when || 'At voco The Hague', hooks:[N + '.', 'Save the date: ' + N + '.', N + ', at voco The Hague.'],
    line:N + ' at voco The Hague, in the heart of the Royal Quarter.', short:'In the heart of the Royal Quarter.', facts:[['When','{' + k + 'w}'],['Where','{' + k + 'p}']], cta:['Find out more', SITE], url:SITE, open:[k + 'w', k + 'p'], kw:[],
    chips:['From your sentence', N, when || 'date not known yet', where || 'place not known yet'] };
  OPEN[k + 'w'] = { q:'When is it?', why:'Your sentence has no date, and Eadem does not guess one.', ph:'e.g. Saturday 14 February, 19:00', label:'When' };
  OPEN[k + 'p'] = { q:'Where in the house?', why:'Botanica, Ultramarijn, Atrium or De Grutto?', ph:'e.g. Botanica', label:'Where' };
  if (when) P.ans[k + 'w'] = when; if (where) P.ans[k + 'p'] = where;
  return k; }
customTopic.n = 0;
const findTopic = text => { const s = String(text).toLowerCase(); return TOPIC_ORDER.find(k => TOPICS[k].kw.some(w => new RegExp('(^|[^a-z])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(s))) || null; };
const chOf = text => { const s = ' ' + String(text).toLowerCase() + ' '; return ['inhouse','motion','newsletter','social','website','offers'].find(k => CH_KW[k].some(w => s.includes(w))) || null; };
const openOf = tk => T(tk).open.filter(k => !ansOf(k));
const checkLine = t => `<span class="okline"><i>✓</i><span>${t}</span></span>`;
const hello = (h, sub, back) => `<div class="hello">${back ? `<a class="back" href="#${back[0]}" style="text-decoration:none">${svg(BACK, 16)}${esc(back[1])}</a>` : ''}<h1>${h}</h1><p class="sub">${sub}</p></div>`;
const AV = () => `<span class="fav" style="background:#F8B90D;display:flex;align-items:center;justify-content:center">${FINCH(24)}</span>`;

/* ================= Create: one sentence → understood → one question → built in view ================= */
const IN_OF = text => { const s = text.toLowerCase(); return /table|menu/.test(s) ? 'table' : /lobby|screen/.test(s) ? 'screen' : /lift|poster|elevator/.test(s) ? 'lift' : /room|welcome card/.test(s) ? 'room' : null; };
const ASK = {
  offers:(t) => ({ q:'What should guests do on the page?', opts:t.kind === 'Event' ? [['Get tickets','The button leads to the ticket shop', 1],['Reserve a table','Opens the reservation'],['Ask a question','A short form to the team']] : [['Book the rate','The button opens the booking with the rate selected', 1],['Ask for a quote','A short form to reservations'],['Call me back','Name and number, the team calls']] }),
  inhouse:(t, z) => IN_OF(z.text) ? null : ({ q:'Where will it be?', opts:[['On the table','A6 card with QR code', t.kind === 'Event' ? 1 : 0],['Lobby screen','1920 × 1080, readable from two metres'],['In the lift','A3 poster'],['In the room','A5 card', t.kind === 'Offer' ? 1 : 0]] }),
  motion:() => ({ q:'Which format?', opts:[['Portrait 9:16','Reel and story'],['Feed 4:5','Instagram and Facebook feed'],['Landscape 16:9','Lobby screen and website'],['All formats','9:16, 4:5 and 16:9 in one go']] }),
  website:(t) => ({ q:'What should visitors do on the page?', opts:t.kind === 'House' ? [['Send an enquiry','A short form to the events team', 1],['Call','The number, large, at the top'],['Download the fact sheet','As soon as you have added one']] : [['Book the rate','The button opens the booking with the rate selected', 1],['Ask for a quote','A short form to reservations']] }) };
function mkStart(ch, text, tk){ const topic = tk || findTopic(text) || customTopic(text), z = P.mk[ch] = { ph:topic ? 'think' : 'none', text, topic, step:0, ans:null, sel:{ hook:0, vi:0, lead:0 } };
  P.err[ch] = false; if (ch === 'offers') P.of = null; if (!topic) return; if (T(topic).custom) z.custom = true;
  later(650, () => P.mk[ch] === z, () => { const a = ASK[ch] && ASK[ch](T(topic), z); if (a){ z.ph = 'ask'; z.ask = a; } else { if (ch === 'inhouse') z.fmt = IN_OF(z.text); mkBuild(ch, z); } }); }
function mkBuild(ch, z){ z.ph = 'build'; z.step = 0; const n = CH[ch].steps.length, dur = ch === 'motion' ? 700 : 620;
  const tick = () => later(dur, () => P.mk[ch] === z && z.ph === 'build', () => { z.step++; if (z.step >= n) z.ph = 'done'; else tick(); }); tick(); }
A.make = ch => { const el = document.getElementById('in-' + ch), text = (el ? el.value : '').trim(); if (!text){ P.err[ch] = true; if (el) el.focus(); return; } const z0 = P.mk[ch]; if (z0 && z0.ph === 'done' && tr(z0.text) === text){ flash('Already built from this sentence. Change the sentence, or pick another option below.'); return; } if (z0 && z0.ph === 'ask' && tr(z0.text) === text){ flash('One answer first: ' + z0.ask.q); return; } mkStart(ch, text); };
A.demo = v => { const [ch, i] = v.split(':'), d = CH[ch].demos[+i], el = document.getElementById('in-' + ch); P.mk[ch] = null; P.err[ch] = false; typeInto(el, d[2], () => { mkStart(ch, d[2], d[1]); render(); }); };
A.mkans = v => { const [ch, i] = v.split(':'), z = P.mk[ch]; if (!z || z.ph !== 'ask') return; z.ans = z.ask.opts[+i][0];
  if (ch === 'inhouse') z.fmt = ['table','screen','lift','room'][+i]; if (ch === 'motion'){ z.fmt = ['9:16','4:5','16:9','9:16'][+i]; z.all = +i === 3; } mkBuild(ch, z); };
A.mkreset = ch => { P.mk[ch] = null; const el = document.getElementById('in-' + ch); if (el){ el.value = ''; el.focus(); } };
A.sel = v => { const a = v.indexOf(':'), b = v.indexOf(':', a + 1), ch = v.slice(0, a), k = v.slice(a + 1, b), i = v.slice(b + 1), z = P.mk[ch]; if (z) z.sel[k] = isNaN(+i) ? i : +i; };
function typeInto(el, text, done){ if (!el){ done(); return; } clearInterval(typeInto.t); text = tr(text); el.value = ''; el.focus(); let i = 0; typeInto.t = setInterval(() => { i += FAST < 1 ? 999 : 2; el.value = text.slice(0, i); if (i >= text.length){ clearInterval(typeInto.t); setTimeout(done, 220 * FAST); } }, 16); }
function maker(ch){ const c = CH[ch], z = P.mk[ch], e = P.err[ch]; let body;
  if (!z) body = `<div class="dumpf"><span class="lbl">Examples:</span>${c.demos.map((d, i) => `<button class="ch" data-a="demo" data-v="${ch}:${i}">${esc(d[0])}</button>`).join('')}</div>`;
  else if (z.ph === 'none') body = `<div class="v-none"><span><b>Tell Eadem a little more.</b> A name for it is enough, for example «Valentine’s dinner at Botanica». Or start from one of these:</span><div class="dumpf">${c.demos.map((d, i) => `<button class="ch" data-a="demo" data-v="${ch}:${i}">${esc(d[0])}</button>`).join('')}</div></div>`;
  else { const t = T(z.topic), chips = t.chips.concat(z.fmt && ch === 'inhouse' ? [IN_FMT[z.fmt][0]] : [], z.ans ? [z.ans] : []);
    body = `<div class="mkchips"><span class="lbl">${z.ph === 'think' ? 'One moment …' : 'Understood'}</span>${z.ph === 'think' ? '' : chips.map(x => `<span class="pl found">${esc(x)}</span>`).join('')}</div>${z.custom && z.ph !== 'think' ? `<div class="asnote">Nothing about this on ${SITE} yet. Eadem builds it from your sentence and marks what it does not know, instead of inventing it.</div>` : ''}`;
    if (z.ph === 'ask') body += `<div class="v-ask"><b>${esc(z.ask.q)}</b><div class="v-opts">${z.ask.opts.map((o, i) => `<button class="v-opt" data-a="mkans" data-v="${ch}:${i}">${o[2] ? '<em>Recommended</em>' : ''}<b>${esc(o[0])}</b><span>${esc(o[1])}</span></button>`).join('')}</div></div>`;
    if (z.ph === 'build') body += ch === 'motion' ? `<div class="v-load"><span><b>Building your video …</b></span><div class="v-bar"><i></i></div><span class="v-note">Script, scenes and animation come from your brand. This takes a moment.</span></div>` : `<div class="v-steps">${c.steps.map((s, i) => `<span class="${i < z.step ? 'ok' : i === z.step ? 'on' : ''}">${s}</span>`).join('')}</div>`;
    if (z.ph === 'done') body += RES[ch](z); }
  return `<section class="card2 dump mk"><h2>${c.q} <span class="lbl" style="font-size:14px">One sentence is enough.</span></h2><div class="mkin"><textarea class="zt${e ? ' err' : ''}" id="in-${ch}" rows="2" placeholder="${esc(c.ph)}" data-enter="make:${ch}"></textarea><button class="bb" data-a="make" data-v="${ch}">Create</button></div>${e ? '<span class="v-err">Write briefly what you need. One sentence is enough.</span>' : ''}${body}</section>`; }
const RES = {};

/* ================= Start ================= */
function needList(){ const out = [], open = FIXES.filter(f => !P.web.fixed[f.id] && !P.web.skip[f.id]).length, chg = P.ap.items.filter(x => x.state === 'changes'), wt = P.ap.items.filter(x => x.state === 'waiting');
  for (const it of chg) out.push({ t:'Change requested: ' + it.title, s:'«' + it.changes[it.changes.length - 1].text + '» · ' + ROLES[it.changes[it.changes.length - 1].by].name, go:'#approvals', btn:'View' });
  if (wt.length) out.push({ t:wt.length + (wt.length === 1 ? ' piece is' : ' pieces are') + ' with F&B or Operations', s:'They go out by themselves after the last OK.', go:'#approvals', btn:'View' });
  if (!ansOf('pet')) out.push({ t:'Is the pet fee €30 or €35 per night?', s:'Two pages, two prices. Once you say which, every piece uses the same one.', go:'#brand', btn:'Answer' });
  if (!P.nl.handed) out.push({ t:'December newsletter is ready', s:'Three items, checked and assembled. Ready to hand over.', go:'#newsletter', btn:'View' });
  if (open) out.push({ t:open + (open === 1 ? ' spot' : ' spots') + ' on your site do not add up', s:'An offer that has ended, a wrong year, two prices. Each with a fix.', go:'#website', btn:'View' });
  if (!Object.keys(P.ph).length && !P.remote) out.push({ t:'Your photos are missing', s:'Until they are here, the pieces show where each photo goes.', go:'#brand', btn:'Add', mx:'look' });
  out.push({ t:'Who is the face of the hotel?', s:'Two general managers are named on the site, and there is no portrait yet.', go:'#brand', btn:'Answer', mx:'people' });
  return out.slice(0, 4); }
function weekItems(){ const out = [];
  OCC.items.forEach((x, k) => { let d = new Date(OCC.date.getTime() + x.off * 864e5); if (x.off < 0 && d < TODAY) d = new Date(TODAY); out.push({ d, ch:x.ch, t:x.short, sub:'NYE Party', ok:!!P.occ.done[k], okt:'ready', pend:'draft missing', go:'#plan' }); });
  out.push({ d:day(1), ch:'newsletter', t:'December newsletter', sub:'9:00', ok:P.nl.handed, okt:'handed over', pend:'not handed over', go:'#newsletter' });
  SOC_PREP.forEach((p, i) => out.push({ d:day(socOff(p)), ch:'social', t:'Post · ' + T(p.topic).name, sub:p.time + ' · ' + p.ch.join(', '), ok:!!P.soc.plan['p' + i], okt:'scheduled', pend:'not scheduled', go:'#social' }));
  return out; }
function weekTile(){ const days = [0, 1, 2, 3, 4].map(day), items = weekItems(), inWeek = items.filter(x => days.some(d => sameDay(d, x.d))), ready = inWeek.filter(x => x.ok).length;
  return `<section class="tile s4 wkt"><div class="th"><span>This week</span><span>${ready} of ${inWeek.length} ready</span></div>
   <div class="wkg" style="--n:5">${days.map((d, i) => { const its = items.filter(x => sameDay(x.d, d)).slice(0, 4); return `<div class="wkc${i === 0 ? ' today' : ''}"><div class="wkh"><b>${i === 0 ? 'Today' : DN[d.getDay()]}</b><span>${i === 0 ? DN[d.getDay()] + ' ' : ''}${d.getDate()} ${MN[d.getMonth()]}</span></div>
     ${its.length ? its.map(x => `<a class="wki ${x.ok ? 'ok' : 'wait'}" href="${x.go}"><span class="ic">${svg(CH[x.ch].icon, 14)}</span><b>${esc(x.t)}</b><span class="sub">${esc(x.sub)}</span><span class="st">${esc(x.ok ? x.okt : x.pend)}</span></a>`).join('') : '<span class="wke">Nothing planned</span>'}</div>`; }).join('')}</div></section>`; }
function nextTile(){ const n = OCC.items.length, done = Object.keys(P.occ.done).length;
  const rows = [['Thu 31 Dec','NYE Party','Dinner at Botanica, party at Ultramarijn · ' + done + ' of ' + n + ' pieces ready','#plan', done / n],
    ['until Wed 23 Dec','Royal Christmas Fair','On Lange Voorhout · a post and a newsletter item are ready','#social'],
    ['every Fri and Sat','Le Petit Chef','Table card and Friday post are ready','#inhouse'],
    ['Wed 31 Mar','The Royal Suite ends','The page says 2026 · the fix is ready','#website']];
  return `<section class="tile s2 anl"><div class="th"><span>Up next</span><span>Dates</span></div><div class="nxl">${rows.map((r, i) => `<a class="nxr${i === 0 ? ' first' : ''}" href="${r[3]}"><span class="dt">${r[0]}</span><span class="t"><b>${r[1]}</b><span>${esc(r[2])}</span>${i === 0 ? `<i class="nxbar"><i style="width:${Math.round(r[4] * 100)}%"></i></i>` : ''}</span><span aria-hidden="true">→</span></a>`).join('')}</div></section>`; }
V.start = () => { if (P.role !== 'mk') return startReviewer(); const u = P.u, need = needList();
  const under = u.think ? `<div class="mkchips"><span class="lbl">One moment …</span></div>` : u.und ? `<div class="asnote">Eadem understood: this becomes ${esc(u.und)}.</div>` : u.ask ? `<div class="asnote">What is it for?</div><div class="dumpf">${CH_ORDER.map(k => `<button class="ch" data-a="upick" data-v="${k}">${esc(CH[k].name)}</button>`).join('')}</div>` : `<div class="dumpf">${START_DEMO.map((d, i) => `<button class="ch" data-a="udemo" data-v="${i}">${esc(d[0])}</button>`).join('')}</div>`;
  return `<div class="col" style="max-width:1160px">${flashHtml()}<div class="bento">
   <section class="tile s4" aria-label="Create"><div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap"><div><h1 style="margin:0;font-size:40px;line-height:1.05">${greet()}, voco The Hague.</h1><div class="h1b">What do you need?</div></div><span class="lbl" style="margin:0">One sentence is enough · ⌘K from anywhere</span></div>
    <div class="hbox${u.err ? ' err' : ''}"><label for="uin" style="position:absolute;left:-9999px">What do you need?</label><textarea id="uin" rows="1" placeholder="e.g. a post about the NYE party, for locals" data-enter="ugo"></textarea><button class="bb" data-a="ugo">Create</button></div>
    ${u.err ? '<span class="v-err">Write briefly what you need. One sentence is enough.</span>' : ''}${under}</section>
   ${weekTile()}
   <section class="tile s2 wait"><div class="th"><span>Needs you</span><span>${need.length || ''}</span></div>${need.map(x => `<div class="wrow"><span class="t"><b>${esc(x.t)}</b><span>${esc(x.s)}</span></span><a class="bb sm" href="${x.go}"${x.mx ? ` data-a="mxgo" data-v="${x.mx}"` : ''} style="text-decoration:none">${x.btn}</a></div>`).join('')}</section>
   ${nextTile()}
  </div></div>`; };
function uGo(text, ch, tk){ const z = P.u = { think:true }; render();
  later(550, () => P.u === z, () => { const c = ch || chOf(text); if (!c){ z.think = false; z.ask = true; z.text = text; return; }
    z.think = false; z.und = { social:'a post for Instagram, LinkedIn and Facebook', offers:'an offer page with everything that goes with it', inhouse:'a piece for the house', motion:'a short video', website:'a page for your website', newsletter:'an item for the next newsletter' }[c];
    later(900, () => P.u === z, () => { P.u = {}; uOpen(c, text, tk); }); }); }
function uOpen(c, text, tk){ location.hash = '#' + c; setTimeout(() => { if (c === 'newsletter'){ nlAdd(text); render(); return; } const el = document.getElementById('in-' + c); if (el) el.value = tr(text); mkStart(c, text, tk); render(); }, 60); }
A.ugo = () => { const el = document.getElementById('uin'), text = (el ? el.value : '').trim(); if (!text){ P.u = { err:true }; if (el) el.focus(); return; } uGo(text); };
A.udemo = i => { const d = START_DEMO[+i], el = document.getElementById('uin'); P.u = {}; typeInto(el, d[0], () => uGo(d[0], d[1], d[2])); };
A.upick = c => { const text = P.u.text || ''; P.u = {}; uOpen(c, text); };
A.mxgo = v => { P.mx.open = v; P.mx.keep = true; };

/* ================= Social media ================= */
function caption(tk, ch, hook, o = {}){ const t = T(tk), h = tr(o.thanks ? 'Thank you for a night to remember.' : t.hooks[hook || 0]); return ch === 'Instagram' ? h + ' ' + tr(t.short) + ' ' + tr('Link in bio.') : h + ' ' + tr(t.line.replace(/\{pet\}|\{royal\}/g, '').replace(/\s+\./g, '.')) + ' ' + tr(t.cta[0]) + ': ' + t.cta[1]; }
function feed(ch, tk, o, big){ const cap = esc(caption(tk, ch, o.hook, o)), img = `<div class="fimg">${sc(pcPost(tk, o), 1080)}</div>`;
  return ch === 'Instagram' ? `<div class="feed ig"><div class="fh">${AV()}<span><b>${BRAND.ig}</b></span></div>${img}<div class="ff"><span>♡</span><span>Comment</span></div><p class="fc"><b>${BRAND.ig}</b> ${cap}</p></div>`
    : `<div class="feed li"><div class="fh">${AV()}<span><b>${BRAND.li}</b><small>${ch === 'LinkedIn' ? 'Company page' : 'Facebook page'}</small></span></div><p class="fc">${cap}</p>${img}<div class="ff"><span>Like</span><span>Comment</span><span>Share</span></div></div>`; }
const chTabs = (list, cur, act) => `<div class="sugtabs">${list.map(c => `<button data-a="${act[0]}" data-v="${act[1]}:${c}" aria-pressed="${c === cur}"><i class="${c === 'Instagram' ? 'ig' : 'in'}"></i>${c}</button>`).join('')}</div>`;
RES.social = z => { const t = T(z.topic), chs = ['Instagram','LinkedIn','Facebook'], cur = z.sel.pv || 'Instagram', o = { hook:z.sel.hook, vi:z.sel.vi }, planned = P.soc.plan.mk && P.soc.plan.mk.z === z;
  return `<div class="res2 reveal"><div class="resl">${chTabs(chs, cur, ['sel', 'social:pv'])}<div class="feedw">${feed(cur, z.topic, o)}</div></div>
   <div class="resr"><div class="rgrp"><span class="lbl">Opening</span>${t.hooks.map((h, i) => `<button class="ropt" data-a="sel" data-v="social:hook:${i}" aria-pressed="${z.sel.hook === i}">${esc(h)}</button>`).join('')}</div>
    <div class="rgrp"><span class="lbl">Image</span><div class="rimgs">${[0, 1, 2].map(i => `<button data-a="sel" data-v="social:vi:${i}" aria-pressed="${z.sel.vi === i}">${sc(pcPost(z.topic, { hook:z.sel.hook, vi:i }), 1080)}</button>`).join('')}</div></div>
    ${openGrp(z.topic)}${checkLine('Checked: voice, colours, logo, one message' + (openOf(z.topic).length ? ', nothing invented' : ''))}
    <div class="whenl"><span class="lbl">When</span><span class="whenrow"><input type="date" class="whend" id="mkd" value="${iso(day(1))}" aria-label="Date"><input type="time" class="whent" id="mkt" value="12:00" step="900" aria-label="Time"></span><span class="lbl">Instagram, LinkedIn and Facebook</span></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${planned ? `<span class="pl found">Scheduled · ${esc(P.soc.plan.mk.when)}</span>` : (() => { const o = { hook:z.sel.hook, vi:z.sel.vi }, sp = { title:'Post · ' + t.name, label:'Post', tk:z.topic, o, kind:'post', snap:() => pieceOf('post', z.topic, o), then:'Scheduled', fin:w => A.mkplan(w) }; sp.pre = () => { const w = mkWhen(); sp.then = 'Scheduled for ' + w + ' on Instagram, LinkedIn and Facebook'; return w; }; return gateBtn('soc:mk:' + z.topic + ':' + z.sel.hook + z.sel.vi, sp, 'Scheduled'); })()}<button class="bo" data-a="copy" data-v="${esc(caption(z.topic, cur, z.sel.hook))}">Copy text</button><button class="bo" data-a="mkreset" data-v="social">New post</button></div>
    <span class="lbl conn" style="margin-top:-4px">Scheduling runs through your own Instagram, LinkedIn and Facebook access.</span></div></div>`; };
const mkWhen = () => { const d = document.getElementById('mkd'), t = document.getElementById('mkt'), dt = d && d.value ? new Date(d.value + 'T00:00') : day(1); return fmtD(dt) + ', ' + (t && t.value || '12:00'); };
A.mkplan = v => { const z = P.mk.social; if (!z) return; const when = typeof v === 'string' && v ? v : mkWhen();
  P.soc.plan.mk = { z, tk:z.topic, o:{ hook:z.sel.hook, vi:z.sel.vi }, when, ch:['Instagram','LinkedIn','Facebook'] }; flash('Scheduled for ' + when + ' on Instagram, LinkedIn and Facebook'); };
A.splan = i => { const p = SOC_PREP[+i]; P.soc.plan['p' + i] = { tk:p.topic, o:{ hook:p.hook, vi:p.vi }, when:fmtD(day(socOff(p))) + ', ' + p.time, ch:p.ch }; flash('Scheduled for ' + fmtD(day(socOff(p))) + ', ' + p.time + ' on ' + p.ch.join(' and ')); };
A.sunplan = k => { delete P.soc.plan[k]; flash('Taken out of the plan'); };
A.spv = v => { const [i, c] = v.split(':'); P.soc.pv[i] = c; };
A.copy = v => { try { navigator.clipboard.writeText(tr(v)).catch(() => {}); } catch(e){} flash('Text copied'); };
A.sconn = () => { P.soc.conn = true; flash('In the product you sign in once with Instagram, LinkedIn and Facebook. In this preview nothing is connected.'); };
V.social = () => { const plan = Object.entries(P.soc.plan);
  return `<div class="col" style="max-width:980px">${flashHtml()}${hello('Social media', CH.social.sub)}${maker('social')}
   <section class="sec"><div class="sech"><h2>Prepared for you</h2><span class="lbl">3 posts · designed and checked</span></div><div class="sugs2">${SOC_PREP.map((p, i) => { const cur = P.soc.pv[i] || p.ch[0], pl = P.soc.plan['p' + i];
     return `<div class="sug2">${chTabs(p.ch, cur, ['spv', i])}${feed(cur, p.topic, { hook:p.hook, vi:p.vi })}<div class="sugt"><span class="why">${esc(p.why)}</span><span class="lbl">${fmtD(day(socOff(p)))} · ${p.time}${p.ch.includes('LinkedIn') ? '' : ' · not on LinkedIn: this one is for guests, not for business contacts'}</span>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${pl ? `<span class="pl found">Scheduled</span>` : gateBtn('soc:p' + i, { sm:true, title:'Post · ' + T(p.topic).name, label:'Post', tk:p.topic, o:{ hook:p.hook, vi:p.vi }, kind:'post', snap() { return pieceOf('post', p.topic, this.o); }, then:'Scheduled for ' + fmtD(day(socOff(p))) + ', ' + p.time, fin:() => A.splan(i) }, 'Scheduled')}<button class="lk sm" data-a="copy" data-v="${esc(caption(p.topic, cur, p.hook))}">Copy text</button></div></div></div>`; }).join('')}</div></section>
   <section class="sec"><div class="sech"><h2>Your plan</h2><span class="lbl">${plan.length ? plan.length + ' scheduled' : 'nothing scheduled yet'}</span></div>${plan.length ? `<div class="v-list">${plan.map(([k, p]) => `<div class="r"><span class="t"><b>${esc(T(p.tk).name)}</b><span>${esc(p.when)} · ${p.ch.join(', ')}</span></span><span class="v-dot on">scheduled</span><span style="display:flex;gap:6px"><button class="bo sm" data-a="pv" data-v="post:${p.tk}:${esc(JSON.stringify(p.o))}">View</button><button class="bo sm" data-a="sunplan" data-v="${k}">Take out</button></span></div>`).join('')}</div>` : `<div class="card2"><span class="lbl">Schedule one of the prepared posts, or write a sentence at the top.</span></div>`}</section>
   <section class="card2 know"><div class="sech"><h2>What Eadem keeps in mind</h2><span class="lbl">from your brand</span></div><div class="takes"><span>On Instagram the link goes in the bio</span><span>One message per post</span><span>Only your own photos</span><span>No price without a source</span></div>
    <div class="v-off"><span>Your channels have not been read yet. Once they are connected, Eadem learns what works for you.</span>${P.soc.conn ? '' : '<button class="bo sm" data-a="sconn">Connect channels</button>'}</div></section></div>`; };

/* ================= Offers: the page is the heart of the offer ================= */
const slug = tk => T(tk).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
RES.offers = z => { const t = T(z.topic), open = openOf(z.topic);
  return `<div class="v-res wide"><div class="v-stage"><div class="v-page" style="width:100%">${sc(pgAll(z.topic, { lead:z.sel.lead, goal:z.ans }), 1200)}</div></div>
   <div class="v-side"><div class="rgrp"><span class="lbl">Guiding idea · it then applies to every piece</span>${t.hooks.map((h, i) => `<button class="ropt" data-a="sel" data-v="offers:lead:${i}" aria-pressed="${z.sel.lead === i}">${esc(h)}</button>`).join('')}</div>
    ${openGrp(z.topic)}${checkLine('Checked: brand, contrast, phone, facts with source' + (open.length ? ' · ' + open.length + (open.length === 1 ? ' fact' : ' facts') + ' open, marked yellow' : ''))}
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bb" data-a="ofedit">Open and adjust</button><button class="bo" data-a="mkreset" data-v="offers">New offer</button></div>
    ${z.topic === OCC.topic ? `<div class="asnote">This offer has a date. Eadem has planned ${OCC.items.length} pieces around 31 December: before, on the night and after. <a href="#plan" style="color:inherit;font-weight:600">Open the plan →</a></div>` : ''}
    <span class="v-note">Lands as a draft in WordPress under <span data-noi18n>${SITE}/offers/${slug(z.topic)}/</span>. You publish.</span></div></div>`; };
A.ofedit = () => { const z = P.mk.offers; if (!z) return; P.of = { tk:z.topic, lead:z.sel.lead, goal:z.ans, m:false, faq:false, shorter:false, order:['intro','incl','faq'], off:{}, log:[{ t:'The page is built from the offer on your site. Tell me what should change, or pick a suggestion.' }], done:false, more:false }; window.scrollTo(0, 0); };
A.ofback = () => { P.of = null; };
A.ofm = v => { P.of.m = v === '1'; };
A.ofup = id => { const o = P.of.order, i = o.indexOf(id); if (i > 0){ o.splice(i, 1); o.splice(i - 1, 0, id); } };
A.ofoff = id => { P.of.off[id] = true; ofSay(null, 'Removed «' + { intro:'Introduction', incl:'What you get', faq:'Good to know' }[id] + '». You can bring it back below the page.'); };
A.ofon = id => { delete P.of.off[id]; };
function ofSay(me, t){ if (me) P.of.log.push({ me:true, t:me }); P.of.log.push({ t, ok:true }); P.of.log = P.of.log.slice(-6); }
function ofDo(k, me){ const c = P.of; if (k === 'short'){ c.shorter = !c.shorter; ofSay(me, c.shorter ? 'The introduction is down to one line.' : 'The introduction is back to full length.'); }
  else if (k === 'faq'){ c.faq = true; delete c.off.faq; ofSay(me, 'Added «Good to know» with the questions the offer page answers.'); }
  else if (k === 'lead'){ c.lead = (c.lead + 1) % 3; ofSay(me, 'New headline. It now also applies to the post, the newsletter item and the table card.'); }
  else ofSay(me, 'In this preview Eadem changes length, headline, questions and order. Everything else comes with the engine.'); }
A.ofsug = k => { P.of.err = false; ofDo(k); };
A.ofsay = () => { const el = document.getElementById('ofin'), s = (el ? el.value : '').trim(); if (!s){ P.of.err = true; if (el) el.focus(); return; } P.of.err = false; el.value = ''; const l = s.toLowerCase(); ofDo(/short|brief|less/.test(l) ? 'short' : /faq|question|good to know/.test(l) ? 'faq' : /headline|title|idea/.test(l) ? 'lead' : '', s); };
A.ans = v => { const i = v.indexOf(':'), k = v.slice(0, i), val = v.slice(i + 1); answer(k, val); flash('Saved. Every piece now says ' + val + '.'); };
A.ansin = k => { const el = document.getElementById('q-' + k), val = (el ? el.value : '').trim(); if (!val){ P.qerr = k; if (el) el.focus(); return; } P.qerr = null; answer(k, val); flash('Saved. It now appears in every piece for ' + (Object.values(TOPICS).find(t => t.open.includes(k)) || { name:'this topic' }).name + '.'); };
A.ofdraft = () => { P.of.done = true; flash('Draft created in WordPress. Nothing is public until you publish it.'); };
A.ofmore = () => { P.of.more = true; flash('Four pieces built from the same facts'); };
const openGrp = tk => { const o = openOf(tk); return o.length ? `<div class="rgrp"><span class="lbl">Not known yet · marked yellow in the piece</span>${o.map(openQ).join('')}</div>` : ''; };
function openQ(k){ const q = OPEN[k]; return `<div class="v-q"><b>${esc(q.q)}</b><span>${esc(q.why)}</span>${q.opts ? q.opts.map(o => `<button class="bo sm" data-a="ans" data-v="${k}:${o}">${o}</button>`).join('') : `<input id="q-${k}" class="${P.qerr === k ? 'err' : ''}" placeholder="${esc(q.ph)}" data-enter="ansin:${k}"><button class="bo sm" data-a="ansin" data-v="${k}">Insert</button>${P.qerr === k ? '<span class="v-err" style="flex-basis:100%">Enter it here, or leave it open. Until then the spot stays marked.</span>' : ''}`}</div>`; }
function ofEditor(){ const c = P.of, t = T(c.tk), o = { lead:c.lead, goal:c.goal, m:c.m, shorter:c.shorter, faq:c.faq }, W = c.m ? 390 : 1200, open = openOf(c.tk);
  const mid = c.order.filter(id => (id !== 'faq' || c.faq) && !c.off[id]), off = Object.keys(c.off).filter(id => id !== 'faq' || c.faq);
  const secs = ['nav','hero'].map(id => sc(pgSec(id, c.tk, o), W)).concat(mid.map((id, i) => `<div class="v-sec">${sc(pgSec(id, c.tk, o), W)}<div class="v-tools">${i > 0 ? `<button data-a="ofup" data-v="${id}">↑ Up</button>` : ''}<button data-a="ofoff" data-v="${id}">Remove</button></div></div>${id === 'intro' ? open.map(openQ).join('') : ''}`), ['book','foot'].map(id => sc(pgSec(id, c.tk, o), W)));
  const more = [['Newsletter item','mailsec',{}],['Post','post',{ vi:0, hook:c.lead }],['Lobby screen','in',{ fmt:'screen', hook:c.lead }],['Table card','in',{ fmt:'table', hook:c.lead }]];
  return `<div class="col" style="max-width:1180px">${flashHtml()}<div class="v-edtop"><button class="back" data-a="ofback">${svg(BACK, 16)}Offers</button><h1>Offer page · ${esc(t.name)}</h1><div class="v-tabs"><button data-a="ofm" data-v="0" aria-pressed="${!c.m}">Computer</button><button data-a="ofm" data-v="1" aria-pressed="${c.m}">Phone</button></div>${c.done ? '<span class="pl found">Draft in WordPress</span>' : (() => { const o = { lead:c.lead, goal:c.goal, shorter:c.shorter, faq:c.faq }; return gateBtn('of:' + c.tk, { title:'Offer page · ' + t.name, label:'Offer page', tk:c.tk, o, kind:'page', snap:() => pieceOf('page', c.tk, o), then:'Draft created in WordPress', fin:() => { c.lead = o.lead; c.shorter = o.shorter; c.done = true; } }, 'Draft in WordPress'); })()}</div>
   <div class="v-ed"><div style="display:flex;flex-direction:column;gap:12px;min-width:0"><div class="v-page${c.m ? ' m' : ''}">${secs.join('')}</div>
     ${off.length ? `<div class="v-off"><span>Removed:</span>${off.map(id => `<button class="lk" data-a="ofon" data-v="${id}">${{ intro:'Introduction', incl:'What you get', faq:'Good to know' }[id]} · bring back</button>`).join('')}</div>` : ''}
     ${checkLine('Checked: brand, contrast, phone, facts with source, search title and description' + (open.length ? ' · ' + open.length + ' open' : ''))}
     ${c.done ? `<section class="card2"><div class="sech"><h2>Everything for this offer</h2><span class="lbl">same guiding idea, same facts, linked to the new page</span></div>${c.more ? `<div class="v-grid4">${more.map(x => { const [h, w] = pieceOf(x[1], c.tk, x[2]); return `<button class="v-card v-thumbh" data-a="pv" data-v="${x[1]}:${c.tk}:${esc(JSON.stringify(x[2]))}">${sc(h, w)}<span class="t"><b>${x[0]}</b><span>Draft · view</span></span></button>`; }).join('')}</div>` : `<div class="v-off"><span>Newsletter item, post, lobby screen and table card.</span><button class="bb sm" data-a="ofmore">Make all four</button></div>`}${c.tk === OCC.topic ? `<div class="v-off"><span>This offer has a date, so there is more: ${OCC.items.length} pieces, planned around 31 December.</span><a class="bo sm" href="#plan" style="text-decoration:none">Open the plan</a></div>` : ''}</section>` : ''}</div>
    <aside class="v-panel"><h3><i>e_</i>Eadem</h3>${c.log.map(m => `<div class="v-msg${m.me ? ' me' : ''}">${esc(m.t)}${m.ok ? '<small>✓ stays in your brand</small>' : ''}</div>`).join('')}
     <div class="v-sugs"><button class="ch" data-a="ofsug" data-v="short">${c.shorter ? 'Longer' : 'Shorter'}</button>${c.faq && !c.off.faq ? '' : '<button class="ch" data-a="ofsug" data-v="faq">Add «Good to know»</button>'}<button class="ch" data-a="ofsug" data-v="lead">Other headline</button></div>
     <div class="v-pin"><input id="ofin" class="${c.err ? 'err' : ''}" placeholder="What should change?" data-enter="ofsay"><button class="bb sm" data-a="ofsay">Send</button></div>${c.err ? '<span class="v-err">Write what should change, or pick a suggestion.</span>' : ''}</aside></div></div>`; }
V.offers = () => { if (P.of) return ofEditor(); const n = OCC.items.length, done = Object.keys(P.occ.done).length, left = Math.round((OCC.date - TODAY) / 864e5);
  return `<div class="col" style="max-width:980px">${flashHtml()}${hello('Offers', CH.offers.sub)}${maker('offers')}
   <section class="sec"><div class="sech"><h2>With a date</h2><span class="lbl">planned around the day</span></div><div class="cpcs">
    <div class="cpc"><div class="thumb">${sc(pgAll('nye'), 1200)}</div><div class="sugt"><b>NYE Party</b><span class="lbl">Thursday 31 December · ${left} days to go · ${done} of ${n} pieces ready</span><span class="lbl">Before, on the night and after: posts, newsletter, lobby screen, table cards, video</span><div class="v-bar"><i style="width:${Math.round(done / n * 100)}%"></i></div><a class="bb sm" href="#plan" style="align-self:flex-start;text-decoration:none">Open the plan</a></div></div>
    <div class="cpc"><div class="thumb">${sc(pgAll('lpc'), 1200)}</div><div class="sugt"><b>Le Petit Chef</b><span class="lbl">Every Friday and Saturday · weekly pattern</span><span class="lbl">Table cards from Wednesday, a post on Friday morning, a story on Saturday</span><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="bo sm" data-a="pv" data-v="in:lpc:{&quot;fmt&quot;:&quot;table&quot;}">Table card</button><button class="bo sm" data-a="pv" data-v="post:lpc:{&quot;vi&quot;:1}">Friday post</button></div></div></div></div></section>
   <section class="sec"><div class="sech"><h2>Your offers today</h2><span class="lbl">10 offers · read on ${SITE}/offers</span></div><div class="v-list">${OFFERS_LIVE.map(o => `<div class="r"><span class="t"><b>${esc(o[0])}</b><span>${esc(o[1])}</span></span>${o[2] === 'ended' ? '<a class="v-dot need" href="#website" style="text-decoration:none;color:inherit">ended · still listed</a>' : '<span class="v-dot on">live</span>'}${o[2] === OCC.topic ? '<a class="bo sm" href="#plan" style="text-decoration:none">Plan</a>' : TOPICS[o[2]] ? `<button class="bo sm" data-a="pv" data-v="page:${o[2]}:{}">New page</button>` : '<span></span>'}</div>`).join('')}</div></section>
   <section class="card2 know"><div class="sech"><h2>What Eadem keeps in mind for your offers</h2></div><div class="takes"><span>A price only with a source and an end date</span><span>One action per page</span><span>Every offer ends by itself</span><span>The same facts in every piece</span><span>A date brings its own plan</span></div></section></div>`; };

/* ================= In-house ================= */
RES.inhouse = z => { const t = T(z.topic), fmt = z.fmt || 'table', o = { hook:z.sel.hook, qr:z.sel.qr !== 'off' };
  return `<div class="v-res"><div class="v-stage ${fmt === 'screen' || fmt === 'room' ? '' : 'narrow'}">${sc(pcIn(z.topic, fmt, o), IN_FMT[fmt][2])}<span class="v-note">${IN_FMT[fmt][0]} · ${IN_FMT[fmt][1]}</span></div>
   <div class="v-side"><div class="rgrp"><span class="lbl">Where</span><div class="v-tabs">${Object.keys(IN_FMT).map(k => `<button data-a="infmt" data-v="${k}" aria-pressed="${k === fmt}">${IN_FMT[k][0].replace('Poster for the lift', 'Lift').replace('Card for the room', 'Room').replace('Table card', 'Table').replace('Lobby screen', 'Lobby')}</button>`).join('')}</div></div>
    <div class="rgrp"><span class="lbl">Headline</span>${t.hooks.map((h, i) => `<button class="ropt" data-a="sel" data-v="inhouse:hook:${i}" aria-pressed="${z.sel.hook === i}">${esc(h)}</button>`).join('')}</div>
    ${fmt === 'room' ? '' : `<div class="rgrp"><span class="lbl">QR code to ${esc(t.cta[1])}</span><div class="v-tabs"><button data-a="sel" data-v="inhouse:qr:on" aria-pressed="${z.sel.qr !== 'off'}">With</button><button data-a="sel" data-v="inhouse:qr:off" aria-pressed="${z.sel.qr === 'off'}">Without</button></div></div>`}
    ${openGrp(z.topic)}${checkLine('Checked: brand, one message' + (fmt === 'screen' ? ', readable from two metres' : ', 3 mm bleed') + (fmt !== 'room' && z.sel.qr !== 'off' ? ', QR code scans' : ''))}
    <div style="display:flex;gap:8px;flex-wrap:wrap">${(() => { const o = { fmt, hook:z.sel.hook, qr:z.sel.qr !== 'off' }, th = fmt === 'screen' ? 'On the lobby screen until the end date' : 'Print-ready PDF'; return gateBtn('in:' + z.topic + ':' + fmt + ':' + z.sel.hook, { title:IN_FMT[fmt][0] + ' · ' + t.name, label:IN_FMT[fmt][0], tk:z.topic, o, kind:'in', snap:() => pieceOf('in', z.topic, o), then:th, done:'Approved · ' + th, fin:() => A.inout(fmt) }, fmt === 'screen' ? 'On the lobby screen' : 'Print-ready PDF'); })()}<button class="bo" data-a="mkreset" data-v="inhouse">New piece</button></div></div></div>`; };
A.infmt = v => { const z = P.mk.inhouse; if (z) z.fmt = v; };
A.inout = fmt => flash(fmt === 'screen' ? 'In the product this goes to your screen player with an end date. Nothing is sent from this preview.' : 'In the product you get a print PDF with bleed and print colours. This preview does not export.');
V.inhouse = () => `<div class="col" style="max-width:980px">${flashHtml()}${hello('In-house', CH.inhouse.sub)}${maker('inhouse')}
   <section class="sec"><div class="sech"><h2>Prepared for you</h2><span class="lbl">4 pieces · same facts as the website</span></div><div class="v-grid4">${IN_PREP.map(p => { const o = { fmt:p.fmt }; return `<button class="v-card v-thumbh" data-a="pv" data-v="in:${p.topic}:${esc(JSON.stringify(o))}">${sc(pcIn(p.topic, p.fmt), IN_FMT[p.fmt][2])}<span class="t"><b>${esc(T(p.topic).name)}</b><span>${IN_FMT[p.fmt][0]} · ${esc(p.where)}</span><span>${esc(p.until)}</span></span></button>`; }).join('')}</div></section>
   <section class="card2 know"><div class="sech"><h2>What Eadem keeps in mind in the house</h2></div><div class="takes"><span>One message per piece</span><span>A QR code instead of a link nobody types</span><span>Hours come from «Our places»</span><span>Every piece ends by itself</span></div></section></div>`;

/* ================= Motion ================= */
RES.motion = z => { const fmt = z.sel.fmt || z.fmt || '9:16', t = T(z.topic), cls = fmt === '9:16' ? 'narrow' : fmt === '4:5' ? 'mid' : '';
  return `<div class="v-res"><div class="v-stage ${cls}">${sc(pcMo(z.topic, fmt, { safe:z.sel.safe === 'on', paused:z.sel.play === 'off' }), MO_SIZE[fmt][0])}
    <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><div class="v-tabs">${Object.keys(MO_SIZE).map(k => `<button data-a="sel" data-v="motion:fmt:${k}" aria-pressed="${k === fmt}">${k}</button>`).join('')}</div><div class="v-tabs"><button data-a="sel" data-v="motion:play:${z.sel.play === 'off' ? 'on' : 'off'}" aria-pressed="false">${z.sel.play === 'off' ? '▶ Play' : '❚❚ Pause'}</button>${fmt === '9:16' ? `<button data-a="sel" data-v="motion:safe:${z.sel.safe === 'on' ? 'off' : 'on'}" aria-pressed="${z.sel.safe === 'on'}">Safe zone</button>` : ''}</div></div></div>
   <div class="v-side"><div class="rgrp"><span class="lbl">Storyboard · 10 seconds</span><div class="v-sb">${[['0:00','Opening'],['0:03','What and when'],['0:06','What to do']].map((s, i) => `<div>${sc(moScene(z.topic, fmt, i), MO_SIZE[fmt][0])}<b>${s[0]} · ${s[1]}</b></div>`).join('')}</div></div>
    ${openGrp(z.topic)}${checkLine('Checked: colours, fonts, logo, facts as on the page' + (fmt === '9:16' ? ', text outside the areas Instagram covers' : ''))}
    <div style="display:flex;gap:8px;flex-wrap:wrap">${(() => { const o = { fmt, paused:true }; return gateBtn('mo:' + z.topic + ':' + fmt, { title:'Video · ' + t.name, label:'Video', tk:z.topic, o, kind:'mo', snap:() => pieceOf('mo', z.topic, o), then:'Exported as MP4' + (z.all ? ' in three formats' : ''), done:'Approved · MP4 ready', fin:() => A.moout('MP4' + (z.all ? ' in three formats' : '')) }, 'MP4'); })()}<button class="bo" data-a="moout" data-v="GIF for the newsletter">GIF for the newsletter</button><button class="bo" data-a="mkreset" data-v="motion">New video</button></div>
    <span class="v-note">The video plays live here. Export to MP4 comes with the render engine.</span></div></div>`; };
A.moout = v => flash('Export as ' + v + ' comes with the render engine. In this preview the video plays in the page.');
V.motion = () => `<div class="col" style="max-width:980px">${flashHtml()}<div class="hello"><h1 class="hdemo">Motion<span class="pl demo" title="Prepared example. The engine for it is being built.">Example · engine in development</span></h1><p class="sub">${CH.motion.sub}</p></div>${maker('motion')}
   <section class="sec"><div class="sech"><h2>Where motion fits for you</h2><span class="lbl">from what Eadem read on ${SITE}</span></div><div class="rows">${[['Evenings with a date','NYE Party, Le Petit Chef: one teaser each, for reels and stories.','Teaser'],['The lobby screen','Moving image instead of a still. The same teaser, in landscape.','Screen'],['Offers that end','The Royal Suite runs until 31 March: a countdown in the last two weeks.','Countdown'],['The Hague explorer','Ten city guides this year. One short clip per guide.','Clip']].map(r => `<div class="r"><span class="t"><b>${r[0]}</b><span>${r[1]}</span></span><span class="pl good">${r[2]}</span></div>`).join('')}</div></section></div>`;
