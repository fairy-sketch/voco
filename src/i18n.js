/* ================= Language: EN | NL. Everything is written in English in the code; the Dutch comes from nl.json.
   Interface and pieces are translated, typed input never. Numbers, weekdays and months are kept as placeholders,
   so «Thu 31 Dec · 18:00» and «do 31 dec · 18:00» share one entry. ================= */
const NL = JSON.parse(document.getElementById('nl-data').textContent);
const I18N_DAYS = { Mon:'ma', Tue:'di', Wed:'wo', Thu:'do', Fri:'vr', Sat:'za', Sun:'zo' };
const I18N_MONS = { Jan:'jan', Feb:'feb', Mar:'mrt', Apr:'apr', May:'mei', Jun:'jun', Jul:'jul', Aug:'aug', Sep:'sep', Oct:'okt', Nov:'nov', Dec:'dec' };
const I18N_RX = /\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b|\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b|\d+(?:[.,:]\d+)*/g;
function i18nKey(s){ const v = []; const k = s.replace(I18N_RX, (m, d, mo) => { v.push(d ? I18N_DAYS[d] : mo ? I18N_MONS[mo] : m); return d ? '§D' : mo ? '§M' : '#'; }); return [k, v]; }
function tr(s){ if (P.lang !== 'nl' || s == null) return s; const raw = String(s), core = raw.replace(/\s+/g, ' ').trim(); if (!core || !/[A-Za-z]/.test(core)) return raw;
  let v = NL[core];
  if (v == null){ const [k, vals] = i18nKey(core); const t = NL[k]; if (t != null){ const q = { '#':vals.filter((x, i) => /^\d/.test(x)), D:[], M:[] }; let n = 0, d = 0, m = 0;
      const days = []; const mons = []; core.replace(I18N_RX, (x, dd, mo) => { if (dd) days.push(I18N_DAYS[dd]); else if (mo) mons.push(I18N_MONS[mo]); return x; });
      v = t.replace(/§D|§M|#/g, x => x === '#' ? (q['#'][n++] ?? '#') : x === '§D' ? (days[d++] ?? '') : (mons[m++] ?? '')); } }
  if (v == null && !tr.inner) v = i18nAp(core);
  if (v == null && !tr.inner){ for (const [pe, pn] of [['Source: ', 'Bron: '], ['Affects: ', 'Betreft: ']]) if (core.startsWith(pe)){ tr.inner = true; const r = tr(core.slice(pe.length)); tr.inner = false; v = pn + r; break; } }
  if (v == null && !tr.inner){ for (const k of Object.keys(TOPICS).sort((a, b) => TOPICS[b].name.length - TOPICS[a].name.length)){ const t = TOPICS[k]; if (!core.includes(t.name) || core === t.name) continue; tr.inner = true; const x = tr(core.split(t.name).join('‹N›')); tr.inner = false; if (x !== core.split(t.name).join('‹N›')){ tr.inner = true; const nm = t.custom ? t.name : tr(t.name); tr.inner = false; v = x.split('‹N›').join(nm); break; } } }
  if (v == null){ for (const [pe, pn] of [['Change prepared as a draft in WordPress: ', 'Wijziging als concept in WordPress klaargezet: '], ['One answer first: ', 'Eerst één antwoord: '], ['Preview line: ', 'Voorvertoning: '], ['+ ', '+ '], ['Remove ', '']]) if (core.startsWith(pe) && core.length > pe.length){ const r = tr(core.slice(pe.length)); if (r !== core.slice(pe.length) || pe !== '+ '){ v = pe === 'Remove ' ? r + ' verwijderen' : pn + r; break; } } }
  if (v == null){ for (const [se, sn] of [[' · bring back', ' · terughalen'], [' · found on your site, not read yet', ' · op je site gevonden, nog niet gelezen'], [': same facts, other formats', ': dezelfde feiten, andere formaten']]) if (core.endsWith(se)){ v = tr(core.slice(0, -se.length)) + sn; break; } }
  if (v == null && core.includes(' · ')){ const parts = core.split(' · '), t2 = parts.map(x => tr(x)); if (t2.some((x, i) => x !== parts[i])) v = t2.join(' · '); }
  if (v == null){ const m = core.match(/^Add to «(.+)»$/); if (m) v = 'Toevoegen aan «' + tr(m[1]) + '»'; }
  if (v == null) return raw; return raw.match(/^\s*/)[0] + v + raw.match(/\s*$/)[0]; }
const I18N_SKIP = 'textarea, script, style, [data-noi18n]';
function i18nTree(root){ if (P.lang !== 'nl' || !root) return; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())){ const p = n.parentElement; if (p && p.closest(I18N_SKIP)) continue; const v = tr(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
  for (const el of root.querySelectorAll('[placeholder], [title], [aria-label]')) for (const a of ['placeholder', 'title', 'aria-label']){ const v0 = el.getAttribute(a); if (v0){ const v = tr(v0); if (v !== v0) el.setAttribute(a, v); } } }
P.lang = stored('eadem_voco_lang') === 'nl' ? 'nl' : 'en';
A.lang = l => { P.lang = l === 'nl' ? 'nl' : 'en'; store('eadem_voco_lang', P.lang === 'nl' ? 'nl' : null); document.documentElement.lang = P.lang; for (const b of document.querySelectorAll('[data-lang]')) b.setAttribute('aria-pressed', String(b.dataset.lang === P.lang)); i18nShell(); setHTML(document.getElementById('nav'), ''); setHTML(document.getElementById('app'), ''); flash(P.lang === 'nl' ? 'Nederlands: interface en alle stukken' : 'English: interface and all pieces'); };
/* What a Dutch speaker types: the same topics and channels in Dutch */
const NL_KW = { nye:['oudjaar','oud en nieuw','oud & nieuw','nieuwjaar','oudejaars'], fair:['kerstmarkt'], sleepdine:['slapen en dineren','slapen & dineren'], pet:['huisdier','huisdieren','hond','honden','kat','katten'], drop:['elke druppel','schoon water'], royal:['koninklijke suite','delfts blauw'], breakfast:['ontbijt','openingstijden'], grutto:['evenementenruimte','vergaderzaal'] };
for (const k in NL_KW) if (TOPICS[k]) TOPICS[k].kw = TOPICS[k].kw.concat(NL_KW[k]);
Object.assign(CH_KW, { social:CH_KW.social.concat(['bericht']), newsletter:CH_KW.newsletter.concat(['nieuwsbrief']), inhouse:CH_KW.inhouse.concat(['tafelkaart','scherm','affiche','lift','kamerkaart','menukaart']), motion:CH_KW.motion.concat(['filmpje']), website:CH_KW.website.concat(['pagina','artikel']), offers:CH_KW.offers.concat(['aanbieding','arrangement','pakket','alles voor']) });
/* The sidebar is static HTML: it keeps its English in data-en and switches with the language. */
function i18nShell(){ for (const el of document.querySelectorAll('#newbtn, .v-side-note, a.ztech')){ if (el.dataset.en == null) el.dataset.en = el.textContent; el.textContent = tr(el.dataset.en); } }

/* Approvals: sentences built from role names. Role names stay as they are, the rest is translated. */
const AP_N = 'Marketing|F&B Manager|Operations Manager|Revenue Manager|Meetings & Events|F&B Service Manager|Cluster Commercial Director|Cluster Senior Sales Manager|General Manager';
const AP_R = '((?:' + AP_N + ')(?: \\(for (?:' + AP_N + ')\\))?)';
const apThen = x => x.split(', then ').join(', daarna ');
const AP_NL = [
  [new RegExp('^(.+) after ' + AP_R + '((?:, then ' + AP_R + ')*)$'), m => tr(m[1]) + ' na ' + m[2] + apThen(m[3])],
  [new RegExp('^Waiting for ' + AP_R + ' · view$'), m => 'Wacht op ' + m[1] + ' · bekijken'],
  [new RegExp('^Waiting for ' + AP_R + '\\. You are viewing as ' + AP_R + '\\.$'), m => 'Wacht op ' + m[1] + '. Je kijkt als ' + m[2] + '.'],
  [new RegExp('^waiting for ' + AP_R + '$'), m => 'wacht op ' + m[1]],
  [new RegExp('^Change requested by ' + AP_R + '(?:: «(.*)»)?$'), m => 'Wijziging gevraagd door ' + m[1] + (m[2] != null ? ': «' + m[2] + '»' : '')],
  [new RegExp('^Sent to ' + AP_R + '\\.(?: Then (.+)\\.)? They get it by email and in Teams\\.$'), m => 'Verstuurd naar ' + m[1] + '.' + (m[2] ? ' Daarna ' + apThen(m[2]) + '.' : '') + ' Ze krijgen het per e-mail en in Teams.'],
  [new RegExp('^Viewing as ' + AP_R + '$'), m => 'Je kijkt als ' + m[1]],
  [new RegExp('^(Approved|Checked) by ' + AP_R + '(?: · (.*))?$'), m => (m[1] === 'Approved' ? 'Goedgekeurd door ' : 'Gecontroleerd door ') + m[2] + (m[3] ? ' · ' + tr(m[3]) : '')],
  [new RegExp('^(Checked|Approved)\\. Next: ' + AP_R + '\\.$'), m => (m[1] === 'Approved' ? 'Goedgekeurd' : 'Gecontroleerd') + '. Volgende: ' + m[2] + '.'],
  [/^Approved\. (.+)\.$/, m => 'Goedgekeurd. ' + tr(m[1]) + '.'],
  [new RegExp('^Eadem applied: (.+)\\. Sent back to ' + AP_R + '$'), m => 'Eadem heeft toegepast: ' + m[1].split(', ').map(x => tr(x)).join(', ') + '. Teruggestuurd naar ' + m[2]],
  [new RegExp('^Sent back unchanged to ' + AP_R + '$'), m => 'Ongewijzigd teruggestuurd naar ' + m[1]],
  [new RegExp('^Eadem applied the change\\. Back to ' + AP_R + '\\.$'), m => 'Eadem heeft de wijziging toegepast. Terug naar ' + m[1] + '.'],
  [new RegExp('^Sent back to ' + AP_R + '\\.$'), m => 'Teruggestuurd naar ' + m[1] + '.'],
  [new RegExp('^Reminder sent to ' + AP_R + ' by email and in Teams\\.$'), m => 'Herinnering verstuurd naar ' + m[1] + ' per e-mail en in Teams.'],
  [new RegExp('^Rule (on|off|added): (.+) → ' + AP_R + ' (checks|approves)\\.( They are no longer asked\\.)?$'), m => ({ on:'Regel aan: ', off:'Regel uit: ', added:'Regel toegevoegd: ' })[m[1]] + tr(m[2]) + ' → ' + m[3] + (m[4] === 'checks' ? ' controleert.' : ' keurt goed.') + (m[5] ? ' Die krijgt het niet meer.' : '')],
  [new RegExp('^→ ' + AP_R + ' (checks the content|approves)( · switched off)?$'), m => '→ ' + m[1] + (m[2] === 'approves' ? ' keurt goed' : ' controleert de inhoud') + (m[3] ? ' · uitgezet' : '')],
  [new RegExp('^([✓●○]) ' + AP_R + ' (checks|approves)$'), m => m[1] + ' ' + m[2] + (m[3] === 'checks' ? ' controleert' : ' keurt goed')],
  [new RegExp('^' + AP_R + ' (checked|approved)$'), m => m[1] + (m[2] === 'checked' ? ' gecontroleerd' : ' goedgekeurd')],
  [/^Then: (.+)$/, m => 'Daarna: ' + tr(m[1])],
  [/^Approved · (.+)$/, m => 'Goedgekeurd · ' + tr(m[1])],
  [/^Scheduled for (.+)$/, m => 'Ingepland voor ' + tr(m[1])],
  [/^! (.+): not known yet, marked yellow$/, m => '! ' + tr(m[1]) + ': nog niet bekend, geel gemarkeerd'],
  [/^(.+): you check the content\.$/, m => tr(m[1]) + ': jij controleert de inhoud.'],
  [/^(.+): you give the final approval\.$/, m => tr(m[1]) + ': jij geeft de laatste goedkeuring.'],
  [/^Stand-in: (.+) · reminder after 24 h, stand-in after 48 h$/, m => 'Vervanger: ' + m[1] + ' · herinnering na 24 uur, vervanger na 48 uur'],
  [new RegExp('^' + AP_R + ' is away\\. ' + AP_R + ' gets the pieces\\.$'), m => m[1] + ' is afwezig. ' + m[2] + ' krijgt de stukken.'],
  [new RegExp('^' + AP_R + ' is back\\.$'), m => m[1] + ' is weer terug.'],
  [/^Needed by (.+?) · (.+)$/, m => 'Nodig op ' + tr(m[1]) + ' · ' + tr(m[2])],
  [/^Fill this in first: (.+)\.$/, m => 'Vul dit eerst in: ' + tr(m[1]) + '.'],
  [new RegExp('^' + AP_R + ' filled in: (.+)$'), m => { const l = Object.values(OPEN).map(o => o.label).find(x => m[2].startsWith(x + ' ')); return m[1] + ' heeft ingevuld: ' + (l ? tr(l) + m[2].slice(l.length) : m[2]); }],
  [/^(.+\?) Only you can fill this in\.$/, m => tr(m[1]) + ' Alleen jij kunt dit invullen.'],
  [new RegExp('^✓ ' + AP_R + ' checked these facts on (.+)$'), m => '✓ ' + m[1] + ' heeft deze feiten gecontroleerd op ' + tr(m[2])],
  [new RegExp('^✓ ' + AP_R + ' already checked these facts$'), m => '✓ ' + m[1] + ' heeft deze feiten al gecontroleerd'] ];
function i18nAp(core){ for (const [rx, f] of AP_NL){ const m = core.match(rx); if (m){ tr.inner = true; try { return f(m).replace(/ \(for /g, ' (voor '); } finally { tr.inner = false; } } } return null; }
