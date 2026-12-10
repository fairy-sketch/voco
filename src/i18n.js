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
