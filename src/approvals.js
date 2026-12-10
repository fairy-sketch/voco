/* ================= Approvals: Marketing creates, F&B checks the content, the Operations Manager approves.
   Same model as the output concept (section 9): roles and rules. A bigger house only adds rules. ================= */
const ROLES = {
  mk:{ name:'Marketing', does:'Creates and sends for review', person:'Name to follow' },
  fb:{ name:'F&B Manager', does:'Checks content on food and drinks', person:'Name to follow' },
  rev:{ name:'Revenue Manager', does:'Checks prices and rates', person:'Name to follow' },
  sales:{ name:'Sales & Events', does:'Checks meetings and events', person:'Name to follow' },
  ops:{ name:'Operations Manager', does:'Approves before anything goes out', person:'Name to follow' } };
const COND = { all:'Every piece', fb:'Food and drinks: Botanica, Ultramarijn, Le Petit Chef, menus', price:'A price, a rate or a fee', events:'Meetings and events: De Grutto, the vault, groups', web:'A change to the website' };
P.role = 'mk';
P.ap = { items:[], log:[], done:{}, rules:[
  { id:'r1', cond:'all', who:'ops', step:'approve', on:true, lock:true },
  { id:'r2', cond:'fb', who:'fb', step:'check', on:true },
  { id:'r3', cond:'price', who:'rev', step:'check', on:false },
  { id:'r4', cond:'events', who:'sales', step:'check', on:false } ], cur:null, ask:null, n:0, add:null };
const GATE = {};
const FB_TOPICS = ['nye','lpc','sleepdine','breakfast'];
function factsOf(spec){ const t = spec.tk ? T(spec.tk) : null, f = { fb:false, price:false, events:false, web:spec.kind === 'fix' || spec.kind === 'page' };
  if (spec.kind === 'fix') f.fb = /dining|hours|menu|Botanica|Ultramarijn|Petit Chef|Sleep and Dine/i.test(spec.title + ' ' + (spec.ut || ''));
  if (t){ f.fb = FB_TOPICS.includes(spec.tk) || (t.custom && /Botanica|Ultramarijn/.test((P.ans[spec.tk + 'p'] || '') + t.line)) || /dinner|brunch|menu|wine|cocktail|breakfast|lunch|diner|ontbijt/i.test(t.name);
    f.price = t.facts.some(x => /€|\{pet\}/.test(x[1])) || t.open.some(k => /price/.test(k) && ansOf(k)); f.events = spec.tk === 'grutto' || t.kind === 'House' && spec.tk !== 'breakfast'; }
  if (spec.kind === 'fix') f.price = /fee|price|€/i.test(spec.title);
  return f; }
function route(spec){ const f = factsOf(spec), steps = [];
  for (const r of P.ap.rules) if (r.on && r.step === 'check' && (r.cond === 'all' || f[r.cond]) && !steps.some(s => s.who === r.who)) steps.push({ who:r.who, type:'check', rule:r.id, state:'pending' });
  for (const r of P.ap.rules) if (r.on && r.step === 'approve' && (r.cond === 'all' || f[r.cond]) && !steps.some(s => s.who === r.who)) steps.push({ who:r.who, type:'approve', rule:r.id, state:'pending' });
  return steps; }
const ruleText = r => COND[r.cond] + ' → ' + ROLES[r.who].name + (r.step === 'check' ? ' checks' : ' approves');
const stepText = steps => steps.map(s => ROLES[s.who].name).join(', then ');
const nowStr = () => fmtD(TODAY) + ', ' + new Date().toTimeString().slice(0, 5);
/* A main button in a channel asks the rules first. Nothing that goes out skips the route. */
function gateBtn(key, spec, label){ GATE[key] = spec; const it = P.ap.items.find(x => x.key === key && x.state !== 'approved');
  if (!it && P.ap.done[key] && spec.done) return `<span class="pl found">${esc(spec.done)}</span>`;
  if (it) return `<a class="v-wait" href="#approvals" data-a="apopen" data-v="${it.id}">${it.state === 'changes' ? 'Change requested by ' + esc(ROLES[it.changes[it.changes.length - 1].by].name) : 'Waiting for ' + esc(ROLES[it.steps[it.cur].who].name)} · view</a>`;
  const steps = route(spec);
  return `<button class="bb${spec.sm ? ' sm' : ''}" data-a="apsend" data-v="${esc(key)}">Send for review</button><span class="v-route">${esc(label)} after ${esc(stepText(steps))}</span>`; }
A.apsend = key => { const spec = GATE[key]; if (!spec) return; if (spec.pre) spec.val = spec.pre(); const [html, w] = spec.snap(), steps = route(spec); steps[0].state = 'waiting';
  const it = { id:'a' + (++P.ap.n), key, title:spec.title, kind:spec.label, tk:spec.tk, html, w, from:'mk', at:nowStr(), steps, cur:0, state:'waiting', changes:[], hist:[{ t:'Sent by Marketing', at:nowStr() }], then:spec.then, spec };
  P.ap.items.unshift(it); flash('Sent to ' + ROLES[steps[0].who].name + (steps.length > 1 ? '. Then ' + steps.slice(1).map(s => ROLES[s.who].name).join(', then ') + '.' : '.') + ' They get it by email and in Teams.'); };
const waitingFor = role => P.ap.items.filter(it => it.state === 'waiting' && it.steps[it.cur].who === role);
const myCount = () => P.role === 'mk' ? P.ap.items.filter(it => it.state === 'changes').length : waitingFor(P.role).length;
A.apopen = id => { P.ap.cur = id; P.ap.ask = null; location.hash = '#review'; };
A.role = v => { P.role = v; P.ap.cur = null; flash('Viewing as ' + ROLES[v].name); location.hash = '#start'; };
function finish(it){ it.state = 'approved'; P.ap.done[it.key] = true; try { it.spec.fin(it.spec.val); } catch(e){}
  it.hist.push({ t:'Approved by ' + ROLES[it.steps[it.cur].who].name + ' · ' + it.then, at:nowStr() });
  P.ap.log.unshift({ at:nowStr(), title:it.title, kind:it.kind, steps:it.steps.map(s => ROLES[s.who].name + (s.type === 'check' ? ' checked' : ' approved')).join(' · '), changed:it.changes.length ? it.changes.length + ' change' + (it.changes.length > 1 ? 's' : '') : 'no changes', v:'v1' }); }
A.approve = () => { const it = P.ap.items.find(x => x.id === P.ap.cur); if (!it) return; const s = it.steps[it.cur]; s.state = 'done'; s.at = nowStr();
  it.hist.push({ t:(s.type === 'check' ? 'Checked by ' : 'Approved by ') + ROLES[s.who].name, at:nowStr() });
  if (it.cur < it.steps.length - 1){ it.cur++; it.steps[it.cur].state = 'waiting'; flash((s.type === 'check' ? 'Checked. ' : 'Approved. ') + 'Next: ' + ROLES[it.steps[it.cur].who].name + '.'); }
  else { finish(it); flash('Approved. ' + it.then + '.'); }
  const next = waitingFor(P.role)[0]; if (next){ P.ap.cur = next.id; P.ap.ask = null; } else { P.ap.cur = null; location.hash = '#approvals'; } };
A.apask = () => { P.ap.ask = P.ap.ask || { sel:[], text:'', err:false }; };
A.apchip = v => { const a = P.ap.ask; if (!a) return; const i = a.sel.indexOf(v); if (i < 0) a.sel.push(v); else a.sel.splice(i, 1); };
A.apreq = () => { const it = P.ap.items.find(x => x.id === P.ap.cur), a = P.ap.ask, el = document.getElementById('apin'), text = (el ? el.value : '').trim(); if (!it || !a) return;
  if (!a.sel.length && !text){ a.err = true; if (el) el.focus(); return; }
  const wish = a.sel.map(x => tr(x)).concat(text ? [text] : []).join(' · '); it.state = 'changes'; it.changes.push({ by:it.steps[it.cur].who, text:wish, sel:a.sel.slice(), done:false });
  it.hist.push({ t:'Change requested by ' + ROLES[it.steps[it.cur].who].name + ': «' + wish + '»', at:nowStr() }); P.ap.ask = null;
  flash('Sent back to Marketing with your note.'); const next = waitingFor(P.role)[0]; if (next) P.ap.cur = next.id; else { P.ap.cur = null; location.hash = '#approvals'; } };
/* Marketing gets the note back. Eadem applies what it can (headline, length) and the piece goes back to the same step. */
A.apapply = id => { const it = P.ap.items.find(x => x.id === id); if (!it) return; const c = it.changes[it.changes.length - 1], o = it.spec.o;
  let did = [];
  if (o && c.sel.includes('Other headline')){ if ('lead' in o) o.lead = ((o.lead || 0) + 1) % 3; else o.hook = ((o.hook || 0) + 1) % 3; did.push('new headline'); }
  if (o && c.sel.includes('Shorter text') && 'shorter' in o){ o.shorter = true; did.push('shorter text'); }
  if (did.length){ const [html, w] = it.spec.snap(); it.html = html; it.w = w; }
  c.done = true; it.state = 'waiting'; it.hist.push({ t:did.length ? 'Eadem applied: ' + did.join(', ') + '. Sent back to ' + ROLES[it.steps[it.cur].who].name : 'Sent back unchanged to ' + ROLES[it.steps[it.cur].who].name, at:nowStr() });
  flash(did.length ? 'Eadem applied the change. Back to ' + ROLES[it.steps[it.cur].who].name + '.' : 'Sent back to ' + ROLES[it.steps[it.cur].who].name + '.'); };
A.apremind = id => { const it = P.ap.items.find(x => x.id === id); if (it) flash('Reminder sent to ' + ROLES[it.steps[it.cur].who].name + ' by email and in Teams.'); };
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

/* ---- Prepared at the start: two pieces already on their way ---- */
function seedApprovals(){ if (P.ap.items.length) return;
  const mk = (key, title, label, tk, o, kind, then) => ({ title, label, tk, o, kind, then, snap:() => pieceOf(kind, tk, o), fin:() => { P.ap.done[key] = true; } });
  const a = mk('seed:lpc', 'Table card · Le Petit Chef', 'Table card', 'lpc', { fmt:'table', hook:0 }, 'in', 'Print-ready PDF for the tables at Botanica and Ultramarijn');
  const b = mk('seed:pet', 'Offer page · Pet package', 'Offer page', 'pet', { lead:0 }, 'page', 'Draft created in WordPress');
  for (const [key, spec, at] of [['seed:lpc', a, 'Thu 10 Dec, 09:12'], ['seed:pet', b, 'Thu 10 Dec, 08:40']]){ const steps = route(spec); steps[0].state = 'waiting'; const [html, w] = spec.snap();
    P.ap.items.push({ id:'a' + (++P.ap.n), key, title:spec.title, kind:spec.label, tk:spec.tk, html, w, from:'mk', at, steps, cur:0, state:'waiting', changes:[], hist:[{ t:'Sent by Marketing', at }], then:spec.then, spec, seed:true }); }
  P.ap.log = [{ at:'Wed 9 Dec, 16:05', title:'Post · Royal Christmas Fair', kind:'Post', steps:'Operations Manager approved', changed:'no changes', v:'v1', ex:true },
    { at:'Tue 8 Dec, 11:30', title:'Newsletter · November', kind:'Newsletter', steps:'F&B Manager checked · Operations Manager approved', changed:'1 change', v:'v1', ex:true },
    { at:'Mon 7 Dec, 14:48', title:'Lobby screen · Breakfast at Botanica', kind:'Lobby screen', steps:'F&B Manager checked · Operations Manager approved', changed:'no changes', v:'v1', ex:true }]; }

/* ---- What the reviewer should look at: the facts of the piece with their source ---- */
function lookAt(it){ const t = it.tk ? T(it.tk) : null, out = [];
  if (t) for (const r of factRows(t, { mark:true })) out.push([r[0], r[1].replace(/<[^>]+>/g, ''), t.custom ? 'From the sentence' : SITE + t.page]);
  if (it.spec.kind === 'fix'){ const f = FIXES.find(x => 'fix:' + x.id === it.key); if (f) out.push(['Before', f.b, f.ut], ['After', f.a.replace(/\{(\w+)\}/g, (m, k) => ansOf(k) || '?'), 'Eadem']); }
  return out.slice(0, 5); }
function whyAsked(it){ const s = it.steps[it.cur], r = P.ap.rules.find(x => x.id === s.rule); return r ? COND[r.cond] + (s.type === 'check' ? ': you check the content.' : ': you give the final approval.') : ''; }
const rvCls = it => it.steps[it.cur].who === 'fb' ? 'rv-fb' : it.steps[it.cur].who === 'rev' ? 'rv-price' : '';
V.review = () => { const it = P.ap.items.find(x => x.id === P.ap.cur) || waitingFor(P.role)[0] || P.ap.items[0];
  if (!it) return `<div class="col" style="max-width:820px">${flashHtml()}${hello('Review', 'Nothing is waiting.', ['approvals','Approvals'])}</div>`;
  P.ap.cur = it.id; const s = it.steps[it.cur], mine = it.state === 'waiting' && s.who === P.role, list = waitingFor(P.role), i = list.findIndex(x => x.id === it.id), open = it.tk ? openOf(it.tk) : [], a = P.ap.ask;
  const chips = ['Other headline', 'Shorter text', 'Check the times', 'Use the confirmed price'];
  return `<div class="col" style="max-width:1240px">${flashHtml()}<div class="v-edtop"><a class="back" href="#approvals" style="text-decoration:none">${svg(BACK, 16)}Approvals</a><h1>${esc(it.title)}</h1>${list.length > 1 && i >= 0 ? `<span class="v-rvnav"><button class="bo sm" data-a="apnav" data-v="-1" aria-label="Previous">‹</button><span>Approval ${i + 1} of ${list.length}</span><button class="bo sm" data-a="apnav" data-v="1" aria-label="Next">›</button></span>` : ''}</div>
   <div class="v-ed v-rv"><div class="v-stage ${rvCls(it)} ${it.w <= 640 ? 'mid' : ''}" style="align-items:center">${sc(it.html, it.w)}<span class="v-note">${s.who === 'fb' ? 'Marked: what F&B is asked about. Times, menus, places.' : 'As it goes out. Nothing changes after approval.'}</span></div>
    <aside class="v-panel"><h3><i>e_</i>${esc(it.kind)} · from Marketing · ${esc(it.at)}</h3>
     <div class="v-rvsec"><span class="lbl">Why you are asked</span><b>${esc(whyAsked(it))}</b></div>
     <div class="v-rvsec"><span class="lbl">Look at</span>${lookAt(it).map(r => `<div class="v-rvrow"><span>${esc(r[0])}</span><b>${esc(r[1])}</b><small>Source: ${esc(r[2])}</small></div>`).join('') || '<span class="v-note">The piece as a whole.</span>'}</div>
     <div class="v-rvsec"><span class="lbl">Eadem has checked</span>${['Colours, fonts and logo','Only facts with a source','Nothing invented'].map(x => `<span class="v-ck">✓ ${x}</span>`).join('')}${open.map(k => `<span class="v-ck warn">! ${esc(OPEN[k].label)}: not known yet, marked yellow</span>`).join('')}</div>
     <div class="v-rvsec"><span class="lbl">The route</span>${it.steps.map((x, k) => `<span class="v-step ${x.state}">${x.state === 'done' ? '✓' : x.state === 'waiting' ? '●' : '○'} ${esc(ROLES[x.who].name)} ${x.type === 'check' ? 'checks' : 'approves'}</span>`).join('')}<span class="v-note">Then: ${esc(it.then)}</span></div>
     <div class="v-rvsec"><span class="lbl">History</span>${it.hist.map(h => `<span class="v-hist">${esc(h.t)} <small>${esc(h.at)}</small></span>`).join('')}</div>
     ${mine ? (a ? `<div class="v-rvsec"><span class="lbl">What should change?</span><div class="v-sugs">${chips.map(c => `<button class="ch" data-a="apchip" data-v="${c}" aria-pressed="${a.sel.includes(c)}">${c}</button>`).join('')}</div><textarea id="apin" class="zt${a.err ? ' err' : ''}" rows="2" placeholder="Or write it in your words"></textarea>${a.err ? '<span class="v-err">Pick a suggestion or write what should change.</span>' : ''}<div style="display:flex;gap:8px"><button class="bb" data-a="apreq">Send back to Marketing</button><button class="bo" data-a="apcancel">Cancel</button></div></div>`
       : `<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="bb" data-a="approve">${s.type === 'check' ? 'Content is right' : 'Approve'}</button><button class="bo" data-a="apask">Request a change</button></div>`)
     : `<span class="v-note">${it.state === 'approved' ? 'Approved. ' + esc(it.then) + '.' : it.state === 'changes' ? 'Back with Marketing for a change.' : 'Waiting for ' + esc(ROLES[s.who].name) + '. You are viewing as ' + esc(ROLES[P.role].name) + '.'}</span>`}
    </aside></div></div>`; };
A.apcancel = () => { P.ap.ask = null; };
V.approvals = () => { const items = P.ap.items, f = P.ap.filter || 'all', show = items.filter(it => it.state !== 'approved' && (f === 'all' || (f === 'me' ? (P.role === 'mk' ? it.state === 'changes' : it.state === 'waiting' && it.steps[it.cur].who === P.role) : it.steps[it.cur].who === f)));
  const row = it => { const s = it.steps[it.cur], c = it.changes[it.changes.length - 1];
    return `<div class="r v-aprow"><span class="v-apth">${sc(it.html, it.w)}</span><span class="t"><b>${esc(it.title)}</b><span>${esc(it.at)} · ${it.steps.map(x => ROLES[x.who].name + (x.state === 'done' ? ' ✓' : '')).join(' → ')}</span>${it.state === 'changes' ? `<span class="v-chg">Change requested by ${esc(ROLES[c.by].name)}: «${esc(c.text)}»</span>` : ''}</span>
      ${it.state === 'changes' ? '<span class="v-dot need">your turn</span>' : s.who === P.role ? '<span class="v-dot need">waiting for you</span>' : `<span class="v-dot">waiting for ${esc(ROLES[s.who].name)}</span>`}
      <span style="display:flex;gap:6px;justify-content:flex-end">${it.state === 'changes' && P.role === 'mk' ? `<button class="bb sm" data-a="apapply" data-v="${it.id}">${c.sel.some(x => x === 'Other headline' || x === 'Shorter text') ? 'Apply with Eadem' : 'Send back'}</button>` : `<button class="${s.who === P.role ? 'bb' : 'bo'} sm" data-a="apopen" data-v="${it.id}">Review</button>`}${it.state === 'waiting' && s.who !== P.role ? `<button class="bo sm" data-a="apremind" data-v="${it.id}">Remind</button>` : ''}</span></div>`; };
  const people = Object.entries(ROLES).filter(([k]) => k === 'mk' || P.ap.rules.some(r => r.on && r.who === k));
  return `<div class="col" style="max-width:1040px">${flashHtml()}${hello('Approvals', 'Marketing creates, F&B checks the content, the Operations Manager approves. Eadem sends every piece along the route and only lets it out after the last OK.')}
   <section class="sec"><div class="sech"><h2>Waiting now</h2><span class="v-tabs">${[['all','All'],['me','For you'],['fb','F&B Manager'],['ops','Operations Manager']].map(x => `<button data-a="apfilter" data-v="${x[0]}" aria-pressed="${f === x[0]}">${x[1]}</button>`).join('')}</span></div>
    ${show.length ? `<div class="v-list">${show.map(row).join('')}</div>` : `<div class="card2"><span class="lbl">Nothing waiting here.</span></div>`}</section>
   <section class="sec"><div class="sech"><h2>The route</h2><span class="lbl">If …, then … checks or approves. Checks come first, the approval last.</span></div>
    <div class="v-list">${P.ap.rules.map(r => `<div class="r v-rule${r.on ? '' : ' off'}"><span class="t"><b>${esc(COND[r.cond])}</b><span>→ ${esc(ROLES[r.who].name)} ${r.step === 'check' ? 'checks the content' : 'approves'}${r.on ? '' : ' · switched off'}</span></span>${r.lock ? '<span class="v-lock">🔒 Always on</span>' : `<button class="v-sw" role="switch" aria-checked="${r.on}" data-a="rule" data-v="${r.id}"><i></i>${r.on ? 'On' : 'Off'}</button>`}<span>${r.lock || ['r2','r3','r4'].includes(r.id) ? '' : `<button class="lk" data-a="rulerm" data-v="${r.id}">Remove</button>`}</span></div>`).join('')}
     ${P.ap.add ? `<div class="r v-rule"><span class="t" style="flex-direction:row;gap:8px;flex-wrap:wrap;align-items:center"><b>If</b><span class="v-tabs">${Object.keys(COND).filter(k => k !== 'all').map(k => `<button data-a="rulecond" data-v="${k}" aria-pressed="${P.ap.add.cond === k}">${esc(COND[k].split(':')[0])}</button>`).join('')}</span><b>then checks</b><span class="v-tabs">${['fb','rev','sales','ops'].map(k => `<button data-a="rulewho" data-v="${k}" aria-pressed="${P.ap.add.who === k}">${esc(ROLES[k].name)}</button>`).join('')}</span></span><span style="display:flex;gap:6px"><button class="bb sm" data-a="rulesave">Add</button><button class="bo sm" data-a="rulecancel">Cancel</button></span><span></span></div>` : ''}</div>
    ${P.ap.add ? '' : '<button class="bo sm" data-a="ruleadd" style="align-self:flex-start">+ Add a rule</button>'}</section>
   <section class="sec"><div class="sech"><h2>Who is involved</h2><span class="lbl">from the rules that are on</span></div><div class="v-grid4">${people.map(([k, r]) => `<div class="v-card"><span class="t"><b>${esc(r.name)}</b><span>${esc(r.does)}</span><span>${esc(r.person)} · email and Teams</span></span></div>`).join('')}</div></section>
   <section class="sec"><div class="sech"><h2>Log</h2><span class="lbl">cannot be changed afterwards · <button class="lk" data-a="logpdf">Export as PDF</button></span></div><div class="v-list">${P.ap.log.map(l => `<div class="r"><span class="t"><b>${esc(l.title)}</b><span>${esc(l.at)} · ${esc(l.steps)} · ${esc(l.changed)} · Matrix ${l.v}${l.ex ? ' · example' : ''}</span></span><span class="v-dot on">approved</span><span></span></div>`).join('')}</div></section></div>`; };
/* Start for the people who check and approve: the waiting piece, large. No creating. */
function startReviewer(){ const list = waitingFor(P.role), it = list[0], done = P.ap.log.slice(0, 3);
  return `<div class="col" style="max-width:1160px">${flashHtml()}<div class="bento">
   <section class="tile s4 v-waitbig"><div class="th"><span>Waiting for you</span><span>${list.length || ''}</span></div>
    ${it ? `<div class="v-rvstart"><div class="v-apbig">${sc(it.html, it.w)}</div><div style="display:flex;flex-direction:column;gap:10px"><span class="lbl">${esc(it.kind)} · from Marketing · ${esc(it.at)}</span><h1 style="margin:0;font-size:30px">${esc(it.title)}</h1><p class="sub" style="margin:0">${esc(whyAsked(it))}</p><span class="v-note">Then: ${esc(it.then)}</span><button class="bb" data-a="apopen" data-v="${it.id}" style="align-self:flex-start">Review</button>${list.length > 1 ? `<span class="v-note">And ${list.length - 1} more.</span>` : ''}</div></div>` : `<div class="wrow"><span class="t"><b>Nothing waiting.</b><span>When Marketing sends something, it lands here and in your email.</span></span></div>`}</section>
   <section class="tile s2"><div class="th"><span>Recently approved</span><span></span></div>${done.map(l => `<div class="wrow"><span class="t"><b>${esc(l.title)}</b><span>${esc(l.at)} · ${esc(l.steps)}</span></span></div>`).join('')}</section>
   <section class="tile s2 brand"><div class="th"><span>Our brand</span><span></span></div><div class="wrow"><span class="t"><b>The seven questions, to read</b><span>What voco The Hague says, how it looks and what is off limits.</span></span><a class="bo sm" href="#brand" style="text-decoration:none">Open</a></div></section>
  </div></div>`; }
