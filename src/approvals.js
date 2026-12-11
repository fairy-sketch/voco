/* ================= Approvals: Marketing creates, F&B checks the content, the Operations Manager approves.
   Same model as the output concept (section 9): roles and rules. A bigger house only adds rules. ================= */
const ROLES = {
  mk:{ name:'Marketing', does:'Creates and sends for review', where:'Cluster team for voco The Hague and Crowne Plaza Amsterdam-South' },
  fb:{ name:'F&B Manager', does:'Checks food and drink: times, menus, places', where:'In the house', sub:'F&B Service Manager' },
  rev:{ name:'Revenue Manager', does:'Checks prices and rates, fills in what is missing', where:'Cluster Revenue & Reservations', sub:'Cluster Commercial Director' },
  sales:{ name:'Meetings & Events', does:'Checks meetings, groups and De Grutto', where:'Cluster sales team', sub:'Cluster Senior Sales Manager' },
  ops:{ name:'Operations Manager', does:'Approves for the house: can we deliver it?', where:'In the house', sub:'General Manager' } };
const COND = { all:'Every piece', fb:'Food and drinks: Botanica, Ultramarijn, Le Petit Chef, menus', price:'A price, a rate or a fee', events:'Meetings and events: De Grutto, the vault, groups', web:'A change to the website' };
/* Who knows a missing fact. The person asked fills it in during the review, instead of a mail back and forth. */
const OWNER = { nyeprice:'rev', sdprice:'rev', pet:'rev', royal:'rev', lpctime:'fb', gruttom2:'sales', gruttoeq:'sales' };
P.role = 'mk';
P.ap = { items:[], log:[], done:{}, facts:{}, away:{}, rules:[
  { id:'r1', cond:'all', who:'ops', step:'approve', on:true, lock:true },
  { id:'r2', cond:'fb', who:'fb', step:'check', on:true },
  { id:'r3', cond:'price', who:'rev', step:'check', on:true },
  { id:'r4', cond:'events', who:'sales', step:'check', on:true } ], cur:null, ask:null, n:0, add:null };
const GATE = {};
const FB_TOPICS = ['nye','lpc','sleepdine','breakfast'];
const rn = k => P.ap.away[k] && ROLES[k].sub ? ROLES[k].sub + ' (for ' + ROLES[k].name + ')' : ROLES[k].name;
const alcoholOf = tk => { if (!tk) return false; const t = T(tk); return /champagne|cocktail|wine|prosecco|bubbles|beer|gin\b|wijn|bier|bubbels/i.test(t.name + ' ' + t.line + ' ' + t.facts.map(f => f.join(' ')).join(' ')); };
function factsOf(spec){ const t = spec.tk ? T(spec.tk) : null, f = { fb:false, price:false, events:false, web:spec.kind === 'fix' || spec.kind === 'page' };
  if (spec.kind === 'fix') f.fb = /dining|hours|menu|Botanica|Ultramarijn|Petit Chef|Sleep and Dine/i.test(spec.title + ' ' + (spec.ut || ''));
  if (t){ f.fb = FB_TOPICS.includes(spec.tk) || (t.custom && /Botanica|Ultramarijn/.test((P.ans[spec.tk + 'p'] || '') + t.line)) || /dinner|brunch|menu|wine|cocktail|breakfast|lunch|diner|ontbijt/i.test(t.name);
    f.price = t.facts.some(x => /€|\{pet\}/.test(x[1])) || t.open.some(k => OWNER[k] === 'rev'); f.events = spec.tk === 'grutto' || t.kind === 'House' && spec.tk !== 'breakfast'; }
  if (spec.kind === 'fix') f.price = /fee|price|€/i.test(spec.title);
  return f; }
/* Facts are checked once. A check holds for every piece built from the same facts, until an answer the checker owns changes. */
const factSig = (tk, who) => JSON.stringify(T(tk).open.filter(k => OWNER[k] === who).map(k => ansOf(k) || ''));
const factOk = (tk, who) => { const f = tk && P.ap.facts[tk + ':' + who]; return f && f.sig === factSig(tk, who) ? f : null; };
function route(spec){ const f = factsOf(spec), steps = [];
  for (const r of P.ap.rules) if (r.on && r.step === 'check' && (r.cond === 'all' || f[r.cond]) && !steps.some(s => s.who === r.who) && !factOk(spec.tk, r.who)) steps.push({ who:r.who, type:'check', rule:r.id, state:'pending' });
  for (const r of P.ap.rules) if (r.on && r.step === 'approve' && (r.cond === 'all' || f[r.cond]) && !steps.some(s => s.who === r.who)) steps.push({ who:r.who, type:'approve', rule:r.id, state:'pending' });
  return steps; }
const skipsOf = spec => { const f = factsOf(spec); return P.ap.rules.filter(r => r.on && r.step === 'check' && f[r.cond] && factOk(spec.tk, r.who)).map(r => ({ who:r.who, at:factOk(spec.tk, r.who).at })); };
const ruleText = r => COND[r.cond] + ' → ' + ROLES[r.who].name + (r.step === 'check' ? ' checks' : ' approves');
const stepText = steps => steps.map(s => rn(s.who)).join(', then ');
const nowStr = () => fmtD(TODAY) + ', ' + new Date().toTimeString().slice(0, 5);
const dayOff = n => new Date(TODAY.getTime() + n * 864e5);
const dueLine = d => d ? 'Needed by ' + fmtD(d.d) + ' · ' + d.why : '';
const dueSoon = d => d && (d.d - TODAY) / 864e5 <= 1;
function snapIt(it){ if (it.spec.multi){ it.multi = it.spec.multi(); it.html = it.multi[0][0]; it.w = it.multi[0][1]; } else { const [h, w] = it.spec.snap(); it.html = h; it.w = w; } }
/* A main button in a channel asks the rules first. Nothing that goes out skips the route. */
function gateBtn(key, spec, label){ GATE[key] = spec; const it = P.ap.items.find(x => x.key === key && x.state !== 'approved');
  if (!it && P.ap.done[key] && spec.done) return `<span class="pl found">${esc(spec.done)}</span>`;
  if (it) return `<a class="v-wait" href="#approvals" data-a="apopen" data-v="${it.id}">${it.state === 'changes' ? 'Change requested by ' + esc(rn(it.changes[it.changes.length - 1].by)) : 'Waiting for ' + esc(rn(it.steps[it.cur].who))} · view</a>`;
  const steps = route(spec), sk = skipsOf(spec);
  return `<button class="bb${spec.sm ? ' sm' : ''}" data-a="apsend" data-v="${esc(key)}">Send for review</button><span class="v-route">${esc(label)} after ${esc(stepText(steps))}</span>${sk.map(x => `<span class="v-route">✓ ${esc(ROLES[x.who].name)} already checked these facts</span>`).join('')}`; }
A.apsend = key => { const spec = GATE[key]; if (!spec) return; if (spec.pre) spec.val = spec.pre(); const steps = route(spec); steps[0].state = 'waiting';
  const it = { id:'a' + (++P.ap.n), key, title:spec.title, kind:spec.label, tk:spec.tk, from:'mk', at:nowStr(), steps, cur:0, state:'waiting', changes:[], hist:[{ t:'Sent by Marketing', at:nowStr() }], then:spec.then, spec, due:spec.due || null, skips:skipsOf(spec) };
  snapIt(it); P.ap.items.unshift(it); flash('Sent to ' + rn(steps[0].who) + (steps.length > 1 ? '. Then ' + steps.slice(1).map(s => rn(s.who)).join(', then ') + '.' : '.') + ' They get it by email and in Teams.'); };
const waitingFor = role => P.ap.items.filter(it => it.state === 'waiting' && it.steps[it.cur].who === role);
const myCount = () => P.role === 'mk' ? P.ap.items.filter(it => it.state === 'changes').length : waitingFor(P.role).length;
A.apopen = id => { P.ap.cur = id; P.ap.ask = null; location.hash = '#review'; };
A.role = v => { P.role = v; P.ap.cur = null; flash('Viewing as ' + rn(v)); location.hash = '#start'; };
function finish(it){ it.state = 'approved'; P.ap.done[it.key] = true; try { it.spec.fin(it.spec.val); } catch(e){}
  it.hist.push({ t:'Approved by ' + rn(it.steps[it.cur].who) + ' · ' + it.then, at:nowStr() });
  P.ap.log.unshift({ at:nowStr(), title:it.title, kind:it.kind, steps:it.skips.map(x => ROLES[x.who].name + ' checked').concat(it.steps.map(s => ROLES[s.who].name + (s.type === 'check' ? ' checked' : ' approved'))).join(' · '), changed:it.changes.length ? it.changes.length + ' change' + (it.changes.length > 1 ? 's' : '') : 'no changes', v:'v1' }); }
A.approve = () => { const it = P.ap.items.find(x => x.id === P.ap.cur); if (!it) return; const s = it.steps[it.cur]; if (it.state !== 'waiting' || s.who !== P.role) return;
  if (ownedOpen(it).length){ flash('Fill this in first: ' + OPEN[ownedOpen(it)[0]].label + '.'); return; } s.state = 'done'; s.at = nowStr();
  if (s.type === 'check' && it.tk) P.ap.facts[it.tk + ':' + s.who] = { at:fmtD(TODAY), sig:factSig(it.tk, s.who) };
  it.hist.push({ t:(s.type === 'check' ? 'Checked by ' : 'Approved by ') + rn(s.who), at:nowStr() });
  if (it.cur < it.steps.length - 1){ it.cur++; it.steps[it.cur].state = 'waiting'; flash((s.type === 'check' ? 'Checked. ' : 'Approved. ') + 'Next: ' + rn(it.steps[it.cur].who) + '.'); }
  else { finish(it); flash('Approved. ' + it.then + '.'); }
  const next = waitingFor(P.role)[0]; if (next){ P.ap.cur = next.id; P.ap.ask = null; } else { P.ap.cur = null; location.hash = '#approvals'; } };
A.apask = () => { P.ap.ask = P.ap.ask || { sel:[], text:'', err:false }; };
A.apchip = v => { const a = P.ap.ask; if (!a) return; const i = a.sel.indexOf(v); if (i < 0) a.sel.push(v); else a.sel.splice(i, 1); };
A.apreq = () => { const it = P.ap.items.find(x => x.id === P.ap.cur), a = P.ap.ask, el = document.getElementById('apin'), text = (el ? el.value : '').trim(); if (!it || !a) return;
  if (!a.sel.length && !text){ a.err = true; if (el) el.focus(); return; }
  const wish = a.sel.map(x => tr(x)).concat(text ? [text] : []).join(' · '); it.state = 'changes'; it.changes.push({ by:it.steps[it.cur].who, text:wish, sel:a.sel.slice(), done:false });
  it.hist.push({ t:'Change requested by ' + rn(it.steps[it.cur].who) + ': «' + wish + '»', at:nowStr() }); P.ap.ask = null;
  flash('Sent back to Marketing with your note.'); const next = waitingFor(P.role)[0]; if (next) P.ap.cur = next.id; else { P.ap.cur = null; location.hash = '#approvals'; } };
/* Marketing gets the note back. Eadem applies what it can (headline, length) and the piece goes back to the same step. */
A.apapply = id => { const it = P.ap.items.find(x => x.id === id); if (!it) return; const c = it.changes[it.changes.length - 1], o = it.spec.o;
  let did = [];
  if (o && c.sel.includes('Other headline')){ if ('lead' in o) o.lead = ((o.lead || 0) + 1) % 3; else o.hook = ((o.hook || 0) + 1) % 3; did.push('new headline'); }
  if (o && c.sel.includes('Shorter text') && 'shorter' in o){ o.shorter = true; did.push('shorter text'); }
  if (did.length) snapIt(it);
  c.done = true; it.state = 'waiting'; it.hist.push({ t:did.length ? 'Eadem applied: ' + did.join(', ') + '. Sent back to ' + rn(it.steps[it.cur].who) : 'Sent back unchanged to ' + rn(it.steps[it.cur].who), at:nowStr() });
  flash(did.length ? 'Eadem applied the change. Back to ' + rn(it.steps[it.cur].who) + '.' : 'Sent back to ' + rn(it.steps[it.cur].who) + '.'); };
A.apremind = id => { const it = P.ap.items.find(x => x.id === id); if (it) flash('Reminder sent to ' + rn(it.steps[it.cur].who) + ' by email and in Teams.'); };
A.apaway = k => { P.ap.away[k] = !P.ap.away[k]; flash(P.ap.away[k] ? ROLES[k].name + ' is away. ' + ROLES[k].sub + ' gets the pieces.' : ROLES[k].name + ' is back.'); };
/* The person asked fills in what only they know. Every piece with that fact changes at once. */
const ownedOpen = it => it.tk && it.state === 'waiting' ? T(it.tk).open.filter(k => !ansOf(k) && OWNER[k] === it.steps[it.cur].who) : [];
A.apfact = v => { const i = v.indexOf(':'), k = v.slice(0, i); let val = v.slice(i + 1); if (!val){ const el = document.getElementById('apf-' + k); val = el ? el.value.trim() : ''; }
  if (!val){ flash('Enter it first.'); const el = document.getElementById('apf-' + k); if (el) el.focus(); return; }
  answer(k, val); const it = P.ap.items.find(x => x.id === P.ap.cur);
  for (const x of P.ap.items) if (x.tk && T(x.tk).open.includes(k) && x.state !== 'approved') snapIt(x);
  if (it) it.hist.push({ t:rn(P.role) + ' filled in: ' + OPEN[k].label + ' ' + val, at:nowStr() });
  flash('Saved. Every piece now says ' + val + '.'); };
A.apnav = d => { const list = waitingFor(P.role), i = list.findIndex(x => x.id === P.ap.cur); if (list.length) { P.ap.cur = list[(i + (+d) + list.length) % list.length].id; P.ap.ask = null; } };
A.rule = id => { const r = P.ap.rules.find(x => x.id === id); if (!r || r.lock){ flash('This rule is always on: nothing goes out without the Operations Manager.'); return; } r.on = !r.on; flash((r.on ? 'Rule on: ' : 'Rule off: ') + ruleText(r) + (r.on ? '.' : '. They are no longer asked.')); };
A.ruleadd = () => { P.ap.add = P.ap.add || { cond:'web', who:'sales' }; };
A.rulecond = v => { if (P.ap.add) P.ap.add.cond = v; };
A.rulewho = v => { if (P.ap.add) P.ap.add.who = v; };
A.rulesave = () => { const a = P.ap.add; if (!a) return; P.ap.rules.push({ id:'r' + (P.ap.rules.length + 1) + Date.now() % 1000, cond:a.cond, who:a.who, step:'check', on:true }); P.ap.add = null; flash('Rule added: ' + COND[a.cond] + ' → ' + ROLES[a.who].name + ' checks.'); };
A.rulecancel = () => { P.ap.add = null; };
A.rulerm = id => { const r = P.ap.rules.find(x => x.id === id); if (!r || r.lock || ['r2','r3','r4'].includes(id)) { flash('The standard rules can be switched off, not removed.'); return; } P.ap.rules = P.ap.rules.filter(x => x.id !== id); flash('Rule removed.'); };
A.apfilter = v => { P.ap.filter = v; };
A.logpdf = () => flash('In the product the log exports as a PDF. It cannot be changed afterwards.');

const textCard = (h, d, ch) => `<div class="vx" style="width:600px;height:420px;background:#FCFAF7;display:flex;flex-direction:column;justify-content:center;gap:16px;padding:48px"><span class="vk" style="font-size:15px;color:#73736F">${esc(ch)}</span><b style="font:400 40px/1.15 var(--vserif);color:#121212">${esc(h)}</b><span style="font-size:20px;color:#73736F">${esc(d)}</span></div>`;
/* ---- The NYE plan as one approval: twelve pieces, the same facts, one OK for all of them ---- */
function planSpec(){ return { title:'Plan · NYE Party · ' + OCC.items.length + ' pieces', label:'Plan', tk:OCC.topic, kind:'plan', then:'All ' + OCC.items.length + ' pieces go out on their dates', done:'Approved · every piece goes out on its date',
  due:{ d:new Date(OCC.date.getTime() + OCC.items[0].off * 864e5), why:'the invitation goes out' },
  multi:() => OCC.items.map(x => (x.pv ? pieceOf(x.pv[0], OCC.topic, x.pv[1]) : [textCard(x.t, x.d, CH[x.ch].name), 600]).concat([x.short + ' · ' + occWhen(x.off)])),
  fin:() => { OCC.items.forEach((x, k) => { P.occ.done[k] = true; }); P.occ.ok = true; } }; }

/* ---- Prepared at the start: what a December morning at voco looks like ---- */
function seedApprovals(){ if (P.ap.items.length) return;
  const mk = (key, title, label, tk, o, kind, then, due) => ({ title, label, tk, o, kind, then, due, snap:() => pieceOf(kind, tk, o), fin:() => { P.ap.done[key] = true; } });
  const y = fmtD(dayOff(-1)), t0 = fmtD(TODAY), wed = dayOff((3 - TODAY.getDay() + 7) % 7 || 7);
  const plan = planSpec(), card = mk('in:lpc:table:0', 'Table cards · Le Petit Chef', 'Table card', 'lpc', { fmt:'table', hook:0 }, 'in', 'Print-ready PDF for the tables at Botanica and Ultramarijn', { d:wed, why:'the cards go on the tables' }),
    pet = mk('seed:pet', 'Offer page · Pet package', 'Offer page', 'pet', { lead:0 }, 'page', 'Draft created in WordPress', null);
  const add = (key, spec, at, done) => { const steps = route(spec); let cur = 0; const hist = [{ t:'Sent by Marketing', at }];
    for (const d of done || []){ const s = steps.find(x => x.who === d[0]); s.state = 'done'; s.at = d[1]; hist.push({ t:'Checked by ' + ROLES[d[0]].name, at:d[1] }); P.ap.facts[spec.tk + ':' + d[0]] = { at:d[1].split(',')[0], sig:factSig(spec.tk, d[0]) }; cur++; }
    steps[cur].state = 'waiting'; const it = { id:'a' + (++P.ap.n), key, title:spec.title, kind:spec.label, tk:spec.tk, from:'mk', at, steps, cur, state:'waiting', changes:[], hist, then:spec.then, spec, due:spec.due, skips:[], seed:true }; snapIt(it); P.ap.items.push(it); };
  OCC.items.forEach((x, k) => { P.occ.done[k] = true; });
  add('plan:nye', plan, y + ', 15:40', [['fb', y + ', 16:20']]);
  add('in:lpc:table:0', card, t0 + ', 09:12');
  add('seed:pet', pet, y + ', 08:40');
  P.ap.log = [{ at:fmtD(dayOff(-2)) + ', 16:05', title:'Post · Royal Christmas Fair', kind:'Post', steps:'Operations Manager approved', changed:'no changes', v:'v1', ex:true },
    { at:fmtD(dayOff(-3)) + ', 11:30', title:'Newsletter · December', kind:'Newsletter', steps:'F&B Manager checked · Revenue Manager checked · Operations Manager approved', changed:'1 change', v:'v1', ex:true },
    { at:fmtD(dayOff(-4)) + ', 14:48', title:'Lobby screen · Breakfast at Botanica', kind:'Lobby screen', steps:'F&B Manager checked · Operations Manager approved', changed:'no changes', v:'v1', ex:true }]; }

/* ---- What the reviewer should look at: the facts of the piece with their source ---- */
function lookAt(it){ const t = it.tk ? T(it.tk) : null, out = [];
  if (t) for (const r of factRows(t, { mark:true })) out.push([r[0], r[1].replace(/<[^>]+>/g, ''), t.custom ? 'From the sentence' : SITE + t.page]);
  if (it.spec.kind === 'fix'){ const f = FIXES.find(x => 'fix:' + x.id === it.key); if (f) out.push(['Before', f.b, f.ut], ['After', f.a.replace(/\{(\w+)\}/g, (m, k) => ansOf(k) || '?'), 'Eadem']); }
  return out.slice(0, 5); }
/* What Eadem checked before anyone is asked. Dutch rules included: alcohol (Reclamecode Alcoholhoudende Dranken), prices with VAT. */
function checksOf(it){ const out = ['Colours, fonts and logo', 'Only facts with a source', 'Nothing invented'], f = factsOf(it.spec);
  if (alcoholOf(it.tk)){ out.push('Alcohol: NIX18 on the piece (Dutch alcohol code, art. 32)', 'No free drinks promised (art. 19)'); if (/Post|Newsletter|Plan|Video/.test(it.kind)) out.push('Shown to 18+ only: age filter on Instagram and Facebook, adults on the newsletter list (art. 23)'); }
  if (f.price) out.push('Prices for guests include VAT');
  return out; }
function whyAsked(it){ const s = it.steps[it.cur], r = P.ap.rules.find(x => x.id === s.rule); return r ? COND[r.cond] + (s.type === 'check' ? ': you check the content.' : ': you give the final approval.') : ''; }
const rvCls = it => it.steps[it.cur].who === 'fb' ? 'rv-fb' : it.steps[it.cur].who === 'rev' ? 'rv-price' : '';
const stage = it => it.multi ? `<div class="v-multi">${it.multi.map(m => `<figure><div class="v-multith">${sc(m[0], m[1])}</div><figcaption>${esc(m[2])}</figcaption></figure>`).join('')}</div>` : sc(it.html, it.w);
const factQ = k => { const o = OPEN[k]; return `<div class="v-own"><b>${esc(o.q)}</b><small>${esc(o.why)}</small>${o.opts ? `<div class="v-sugs">${o.opts.map(x => `<button class="ch" data-a="apfact" data-v="${k}:${esc(x)}">${esc(x)}</button>`).join('')}</div>` : `<div style="display:flex;gap:6px"><input id="apf-${k}" class="zt" placeholder="${esc(o.ph || '')}" aria-label="${esc(o.label)}" data-enter="apfact:${k}:"><button class="bo sm" data-a="apfact" data-v="${k}:">Insert</button></div>`}</div>`; };
V.review = () => { const it = P.ap.items.find(x => x.id === P.ap.cur) || waitingFor(P.role)[0] || P.ap.items[0];
  if (!it) return `<div class="col" style="max-width:820px">${flashHtml()}${hello('Review', 'Nothing is waiting.', ['approvals','Approvals'])}</div>`;
  P.ap.cur = it.id; const s = it.steps[it.cur], mine = it.state === 'waiting' && s.who === P.role, list = waitingFor(P.role), i = list.findIndex(x => x.id === it.id), open = it.tk ? openOf(it.tk) : [], a = P.ap.ask, own = mine ? ownedOpen(it) : [];
  const chips = ['Other headline', 'Shorter text', 'Check the times', 'Use the confirmed price'];
  return `<div class="col" style="max-width:1240px">${flashHtml()}<div class="v-edtop"><a class="back" href="#approvals" style="text-decoration:none">${svg(BACK, 16)}Approvals</a><h1>${esc(it.title)}</h1>${list.length > 1 && i >= 0 ? `<span class="v-rvnav"><button class="bo sm" data-a="apnav" data-v="-1" aria-label="Previous">‹</button><span>Approval ${i + 1} of ${list.length}</span><button class="bo sm" data-a="apnav" data-v="1" aria-label="Next">›</button></span>` : ''}</div>
   <div class="v-ed v-rv"><div class="v-stage ${rvCls(it)} ${it.multi ? 'multi' : it.w <= 640 ? 'mid' : ''}" style="align-items:center">${stage(it)}<span class="v-note">${it.multi ? 'Every piece of the plan, as it goes out. One approval covers all of them.' : s.who === 'fb' ? 'Marked: what F&B is asked about. Times, menus, places.' : 'As it goes out. Nothing changes after approval.'}</span></div>
    <aside class="v-panel"><h3><i>e_</i>${esc(it.kind)} · from Marketing · ${esc(it.at)}</h3>
     ${it.due ? `<div class="v-due${dueSoon(it.due) ? ' soon' : ''}">${esc(dueLine(it.due))}</div>` : ''}
     <div class="v-rvsec"><span class="lbl">Why you are asked</span><b>${esc(whyAsked(it))}</b></div>
     ${own.length ? `<div class="v-rvsec v-ownsec"><span class="lbl">Only you know this</span>${own.map(factQ).join('')}<span class="v-note">Your answer goes into every piece at once.</span></div>` : ''}
     <div class="v-rvsec"><span class="lbl">Look at</span>${lookAt(it).map(r => `<div class="v-rvrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b><small>Source: ${esc(r[2])}</small></div>`).join('') || '<span class="v-note">The piece as a whole.</span>'}</div>
     <div class="v-rvsec"><span class="lbl">Eadem has checked</span>${checksOf(it).map(x => `<span class="v-ck">✓ ${esc(x)}</span>`).join('')}${open.filter(k => !own.includes(k)).map(k => `<span class="v-ck warn">! ${esc(OPEN[k].label)}: not known yet, marked yellow</span>`).join('')}</div>
     <div class="v-rvsec"><span class="lbl">The route</span>${it.skips.map(x => `<span class="v-step done">✓ ${esc(ROLES[x.who].name)} checked these facts on ${esc(x.at)}</span>`).join('')}${it.steps.map(x => `<span class="v-step ${x.state}">${x.state === 'done' ? '✓' : x.state === 'waiting' ? '●' : '○'} ${esc(rn(x.who))} ${x.type === 'check' ? 'checks' : 'approves'}</span>`).join('')}<span class="v-note">Then: ${esc(it.then)}</span></div>
     <div class="v-rvsec"><span class="lbl">History</span>${it.hist.map(h => `<span class="v-hist">${esc(h.t)} <small>${esc(h.at)}</small></span>`).join('')}</div>
     ${mine ? (a ? `<div class="v-rvsec"><span class="lbl">What should change?</span><div class="v-sugs">${chips.map(c => `<button class="ch" data-a="apchip" data-v="${c}" aria-pressed="${a.sel.includes(c)}">${c}</button>`).join('')}</div><textarea id="apin" class="zt${a.err ? ' err' : ''}" rows="2" placeholder="Or write it in your words"></textarea>${a.err ? '<span class="v-err">Pick a suggestion or write what should change.</span>' : ''}<div style="display:flex;gap:8px"><button class="bb" data-a="apreq">Send back to Marketing</button><button class="bo" data-a="apcancel">Cancel</button></div></div>`
       : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bb${own.length ? ' dim' : ''}" data-a="approve">${s.type === 'check' ? 'Content is right' : it.multi ? 'Approve all ' + it.multi.length : 'Approve'}</button><button class="bo" data-a="apask">Request a change</button></div>${own.length ? '<span class="v-note">Fill in the open fact first. Then the content is right.</span>' : ''}`)
     : `<span class="v-note">${it.state === 'approved' ? 'Approved. ' + esc(it.then) + '.' : it.state === 'changes' ? 'Back with Marketing for a change.' : 'Waiting for ' + esc(rn(s.who)) + '. You are viewing as ' + esc(rn(P.role)) + '.'}</span>`}
    </aside></div></div>`; };
A.apcancel = () => { P.ap.ask = null; };
V.approvals = () => { const items = P.ap.items, f = P.ap.filter || 'all', show = items.filter(it => it.state !== 'approved' && (f === 'all' || (f === 'me' ? (P.role === 'mk' ? it.state === 'changes' : it.state === 'waiting' && it.steps[it.cur].who === P.role) : it.steps[it.cur].who === f)));
  const row = it => { const s = it.steps[it.cur], c = it.changes[it.changes.length - 1];
    return `<div class="r v-aprow"><span class="v-apth">${sc(it.html, it.w)}</span><span class="t"><b>${esc(it.title)}</b><span>${esc(it.at)} · ${it.skips.map(x => ROLES[x.who].name + ' ✓').concat(it.steps.map(x => rn(x.who) + (x.state === 'done' ? ' ✓' : ''))).join(' → ')}</span>${it.due ? `<span class="v-due${dueSoon(it.due) ? ' soon' : ''}">${esc(dueLine(it.due))}</span>` : ''}${it.state === 'changes' ? `<span class="v-chg">Change requested by ${esc(rn(c.by))}: «${esc(c.text)}»</span>` : ''}</span>
      ${it.state === 'changes' ? '<span class="v-dot need">your turn</span>' : s.who === P.role ? '<span class="v-dot need">waiting for you</span>' : `<span class="v-dot">waiting for ${esc(rn(s.who))}</span>`}
      <span style="display:flex;gap:6px;justify-content:flex-end">${it.state === 'changes' && P.role === 'mk' ? `<button class="bb sm" data-a="apapply" data-v="${it.id}">${c.sel.some(x => x === 'Other headline' || x === 'Shorter text') ? 'Apply with Eadem' : 'Send back'}</button>` : `<button class="${s.who === P.role ? 'bb' : 'bo'} sm" data-a="apopen" data-v="${it.id}">Review</button>`}${it.state === 'waiting' && s.who !== P.role ? `<button class="bo sm" data-a="apremind" data-v="${it.id}">Remind</button>` : ''}</span></div>`; };
  const people = Object.entries(ROLES).filter(([k]) => k === 'mk' || P.ap.rules.some(r => r.on && r.who === k));
  return `<div class="col" style="max-width:1040px">${flashHtml()}${hello('Approvals', 'Marketing creates. In the house, the people who know check what they know: F&B the food and drink, Revenue the prices, Meetings & Events the groups. The Operations Manager approves for the house. A fact is checked once and then holds for every piece.')}
   <section class="sec"><div class="sech"><h2>Waiting now</h2><span class="v-tabs">${[['all','All'],['me','For you'],['fb','F&B'],['rev','Revenue'],['ops','Operations']].map(x => `<button data-a="apfilter" data-v="${x[0]}" aria-pressed="${f === x[0]}">${x[1]}</button>`).join('')}</span></div>
    ${show.length ? `<div class="v-list">${show.map(row).join('')}</div>` : `<div class="card2"><span class="lbl">Nothing waiting here.</span></div>`}</section>
   <section class="sec"><div class="sech"><h2>The route</h2><span class="lbl">If …, then … checks or approves. Checks come first, the approval last.</span></div>
    <div class="v-list">${P.ap.rules.map(r => `<div class="r v-rule${r.on ? '' : ' off'}"><span class="t"><b>${esc(COND[r.cond])}</b><span>→ ${esc(ROLES[r.who].name)} ${r.step === 'check' ? 'checks the content' : 'approves'}${r.on ? '' : ' · switched off'}</span></span>${r.lock ? '<span class="v-lock">🔒 Always on</span>' : `<button class="v-sw" role="switch" aria-checked="${r.on}" data-a="rule" data-v="${r.id}"><i></i>${r.on ? 'On' : 'Off'}</button>`}<span>${r.lock || ['r2','r3','r4'].includes(r.id) ? '' : `<button class="lk" data-a="rulerm" data-v="${r.id}">Remove</button>`}</span></div>`).join('')}
     ${P.ap.add ? `<div class="r v-rule"><span class="t" style="flex-direction:row;gap:8px;flex-wrap:wrap;align-items:center"><b>If</b><span class="v-tabs">${Object.keys(COND).filter(k => k !== 'all').map(k => `<button data-a="rulecond" data-v="${k}" aria-pressed="${P.ap.add.cond === k}">${esc(COND[k].split(':')[0])}</button>`).join('')}</span><b>then checks</b><span class="v-tabs">${['fb','rev','sales','ops'].map(k => `<button data-a="rulewho" data-v="${k}" aria-pressed="${P.ap.add.who === k}">${esc(ROLES[k].name)}</button>`).join('')}</span></span><span style="display:flex;gap:6px"><button class="bb sm" data-a="rulesave">Add</button><button class="bo sm" data-a="rulecancel">Cancel</button></span><span></span></div>` : ''}</div>
    ${P.ap.add ? '' : '<button class="bo sm" data-a="ruleadd" style="align-self:flex-start">+ Add a rule</button>'}
    <div class="card2 v-rulenote"><span class="t"><b>Checked once, valid everywhere</b><span>When F&B has checked the NYE times, the next post, table card or lobby screen with the same times goes straight to the Operations Manager. Only when a fact changes is the person who owns it asked again.</span></span></div></section>
   <section class="sec"><div class="sech"><h2>Who is involved</h2><span class="lbl">roles as in voco’s job ads · names to follow</span></div><div class="v-grid4">${people.map(([k, r]) => `<div class="v-card v-who${P.ap.away[k] ? ' away' : ''}"><span class="t"><b>${esc(r.name)}</b><span>${esc(r.does)}</span><small>${esc(r.where)}</small>${r.sub ? `<small>Stand-in: ${esc(r.sub)} · reminder after 24 h, stand-in after 48 h</small>` : '<small>email and Teams</small>'}</span>${r.sub ? `<button class="bo sm" data-a="apaway" data-v="${k}">${P.ap.away[k] ? 'Back today' : 'Away today'}</button>` : ''}</div>`).join('')}</div></section>
   <section class="sec"><div class="sech"><h2>Log</h2><span class="lbl">cannot be changed afterwards · <button class="lk" data-a="logpdf">Export as PDF</button></span></div><div class="v-list">${P.ap.log.map(l => `<div class="r"><span class="t"><b>${esc(l.title)}</b><span>${esc(l.at)} · ${esc(l.steps)} · ${esc(l.changed)} · Matrix ${l.v}${l.ex ? ' · example' : ''}</span></span><span class="v-dot on">approved</span><span></span></div>`).join('')}</div></section></div>`; };
/* Start for the people who check and approve: the waiting piece, large. No creating. */
function startReviewer(){ const list = waitingFor(P.role), it = list[0], done = P.ap.log.slice(0, 3);
  return `<div class="col" style="max-width:1160px">${flashHtml()}<div class="bento">
   <section class="tile s4 v-waitbig"><div class="th"><span>Waiting for you</span><span>${list.length || ''}</span></div>
    ${it ? `<div class="v-rvstart"><div class="v-apbig">${sc(it.html, it.w)}</div><div style="display:flex;flex-direction:column;gap:10px"><span class="lbl">${esc(it.kind)} · from Marketing · ${esc(it.at)}</span><h1 style="margin:0;font-size:30px">${esc(it.title)}</h1>${it.due ? `<span class="v-due${dueSoon(it.due) ? ' soon' : ''}">${esc(dueLine(it.due))}</span>` : ''}<p class="sub" style="margin:0">${esc(whyAsked(it))}</p>${ownedOpen(it).length ? `<span class="v-note">${esc(OPEN[ownedOpen(it)[0]].q)} Only you can fill this in.</span>` : ''}<span class="v-note">Then: ${esc(it.then)}</span><button class="bb" data-a="apopen" data-v="${it.id}" style="align-self:flex-start">Review</button>${list.length > 1 ? `<span class="v-note">And ${list.length - 1} more.</span>` : ''}</div></div>` : `<div class="wrow"><span class="t"><b>Nothing waiting.</b><span>When Marketing sends something, it lands here and in your email.</span></span></div>`}</section>
   <section class="tile s2"><div class="th"><span>Recently approved</span><span></span></div>${done.map(l => `<div class="wrow"><span class="t"><b>${esc(l.title)}</b><span>${esc(l.at)} · ${esc(l.steps)}</span></span></div>`).join('')}</section>
   <section class="tile s2 brand"><div class="th"><span>Our brand</span><span></span></div><div class="wrow"><span class="t"><b>The seven questions, to read</b><span>What voco The Hague says, how it looks and what is off limits.</span></span><a class="bo sm" href="#brand" style="text-decoration:none">Open</a></div></section>
  </div></div>`; }
