/* Builds the Suggested Teaching Order pages (2026-12-30).
     node tools/teaching-orders/build.mjs            writes teaching-orders/stage-4|5/<slug>.html and teaching-orders/index.html
     node tools/teaching-orders/build.mjs --check    writes nothing; stops if a page on disk isn't what the data says
   The words are in data/*.mjs, one entry per outcome. The names of tools, tabs, quizzes and worksheets are NOT typed there:
   they come from resources/toolLinks.js and names.json (what the pages themselves show), so a renamed page can't leave an old
   name here. A tool, tab, quiz or worksheet section that doesn't exist stops the build. See README.md. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'), CHECK = process.argv.includes('--check');
const load = f => { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'resources', f), 'utf8'))(w); return w; };
const M = load('resourcesManifest.js'), T = load('toolLinks.js'), S = load('contentStatements.js'), F = load('toolFamilies.js');
const links = T.MMT_TOOL_LINKS || Object.values(T)[0], statements = S.MMT_CONTENT.statements, ORDERS = F.MMT_WHOLE_TOPIC_ORDERS;
const names = JSON.parse(fs.readFileSync(path.join(HERE, 'names.json'), 'utf8'));
const fixed = JSON.parse(fs.readFileSync(path.join(HERE, 'fixed.json'), 'utf8')); names.titles = fixed.titles; names.outcomes = fixed.outcomes; Object.entries(fixed.tabs_fixed).forEach(([u, v]) => { names.tabs[u] = { ...names.tabs[u], ...v }; }); Object.values(names.tabs).forEach(t => { t.tabs = t.tabs.map(x => x.replace(/(\w)'(\w)/g, '$1’$2')); });
const DATA = []; for (const f of fs.readdirSync(path.join(HERE, 'data')).sort()) if (f.endsWith('.mjs')) DATA.push(...(await import('./data/' + f)).default);
const fail = m => { console.error('STOP: ' + m); process.exitCode = 1; bad++; }; let bad = 0;
const curl = t => t.replace(/(\w)'(\w)/g, '$1’$2');
const esc = s => String(s).replace(/&(?!(#\d+|#x[\da-f]+|\w+);)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* every outcome of Stages 4 and 5: code, path, topic */
const OUT = {};
for (const st of ['stage4', 'stage5']) for (const t of M.MMT_RESOURCES[st]) for (const o of t.outcomes) OUT[o.code] = { ...o, path: o.path === "Path", stage: +st.slice(-1), topic: t.name, strand: t.strand, slug: t.slug };

/* pages by short name */
const rows = {}; for (const [code, l] of Object.entries(links)) for (const r of l) (rows[r.url] ||= { ...r, codes: [] }).codes.push(code);
const base = u => u.split(/[?#]/)[0];
const find = (kindDir, key, code) => {
  if (key.startsWith('/')) return key;
  if (key === 'grapher') return '/grapher/';
  const hits = [...new Set(Object.keys(rows).map(base))].filter(u => u.startsWith(kindDir) && (u.endsWith('/' + key) || u.endsWith('/' + key + '/') || u.endsWith('/' + key + '.html')));
  const pick = hits.length > 1 ? hits.filter(u => (links[code] || []).some(r => base(r.url) === u)) : hits;
  if (pick.length !== 1) { fail(`${code}: "${key}" is ${pick.length} pages under ${kindDir} ${hits.join(' ')}`); return null; }
  return pick[0];
};
/* names */
const NAME = names.titles;
const tidy = t => curl(t).replace(/\s+—\s+(Student Quiz|Worksheet Creator|Worksheet Generator|Printable Booklet)$/i, '').replace(/\s*\((Student Quiz|Worksheet maker|Worksheet Creator)\)/i, '').replace(/\s+/g, ' ').trim();
const toolName = u => { if (NAME[u]) return NAME[u]; const r = rows[u] || Object.values(rows).find(x => base(x.url) === u); let t = tidy(r ? r.title : ''); const q = t.match(/^(.+?[?!]) /); if (q) return q[1]; return t.split(/: | — | – /)[0]; };
const quizName = u => { if (NAME[u]) return NAME[u]; const r = rows[u] || Object.values(rows).find(x => base(x.url) === u); const t = tidy(r ? r.title : ''); const p = t.split(': '); return p.length > 1 && !/^mixed$/i.test(p[p.length - 1]) ? p.slice(1).join(': ') : t; };
const wsName = u => { if (NAME[u]) return NAME[u]; const r = Object.values(rows).filter(x => base(x.url) === u).sort((a, b) => a.url.length - b.url.length)[0]; return tidy(r ? r.title : '').replace(/ — Whole Topic Worksheet$/, ''); };
const A = (href, text, cls) => `<a${cls ? ` class="${cls}"` : ''} href="${REL}${esc(href.replace(/^\//, ''))}">${text}</a>`;
const nb = s => s.replace(/ /g, '&nbsp;'); let REL = '../../';
const split = s => String(s || '').split(';').map(x => x.trim()).filter(Boolean);
/* "angle-chase 1* 2"  "real-numbers?stage=4 3"  "coin-flip" */
function toolHTML(s, code, used) {
  return split(s).map(part => {
    if (part.startsWith('@')) return text(part.slice(1), code).replace('<a ', '<a class="tool" ');
    const [k, ...tabs] = part.split(/\s+/), [key, qs] = k.split('?'), u = find('/interactive-tools/', key, code); if (!u) return '';
    used.add(u); const n = names.tabs[u] || { tabs: [] };
    let h = A(u + (qs ? '?' + qs : ''), esc(NAME[u + '?' + qs] || toolName(u)), 'tool');
    if (tabs.length) h += '<span class="tabs">' + tabs.map((t, i) => {
      const keyTab = t.endsWith('*'), j = parseInt(t, 10), name = n.tabs[j - 1];
      if (!name) { fail(`${code}: ${key} has no tab ${t}`); return ''; }
      const txt = esc(name), b = i < tabs.length - 1 ? ' ·' : '';
      return `<span class="nb">` + (n.link ? A(u + '?' + (qs ? qs + '&' : '') + 'tab=' + j, txt, keyTab ? 'k' : '') : `<span class="${keyTab ? 'k' : 'p'}">${txt}</span>`) + b + '</span>';
    }).join(' ') + '</span>';
    return h;
  }).join('<span class="then"></span>');
}
/* A,B,C,D,F -> "A to D, F" */
const runs = list => { const out = []; for (let i = 0; i < list.length;) { let j = i; while (j + 1 < list.length && list[j + 1].charCodeAt(0) === list[j].charCodeAt(0) + 1) j++; if (j - i > 1) { out.push(nb(`${list[i]} to ${list[j]}`)); i = j + 1; } else out.push(list[i++]); } return out.join(', '); };
let lastWs = null; /* the worksheet named last on this page: said again as "Same worksheet" */
const practise = (q, w, code, used) => {
  const out = [];
  for (const k of split(q)) { const cards = k.startsWith('/'), u = cards ? k : find('/online-quizzes/', k, code); if (!u) continue; used.add(u); out.push((cards ? 'Cards: ' : 'Quiz: ') + A(u, esc(quizName(u)))); }
  for (const s of split(w)) {
    const [k, letters] = s.split(/\s+/), [key, qs] = k.split('?'), u = find('/worksheet-creators/', key, code); if (!u) continue; used.add(u);
    const sec = names.sections[u] || { letters: {}, link: true }, list = letters ? letters.split(',') : [];
    for (const x of list) if (!sec.letters[x]) fail(`${code}: ${key} has no section ${x}`);
    const seq = list.length > 2 && list.every((x, i) => !i || x.charCodeAt(0) === list[i - 1].charCodeAt(0) + 1);
    const say = list.length ? ' ' + (list.length < 4 ? nb(runs(list)) : runs(list)) : '', pick = list.length && sec.link;
    const href = u + (qs || pick ? '?' : '') + [qs, pick ? 'types=' + list.join(',') : ''].filter(Boolean).join('&'), id = u + '?' + (qs || '');
    out.push(lastWs === id && list.length ? A(href, 'Same&nbsp;worksheet') + ': ' + (sec.link ? A(href, say.trim()) : say.trim()) : 'Worksheet: ' + A(href, esc(wsName(u)) + (sec.link ? say : '')) + (sec.link ? '' : say));
    lastWs = id;
  }
  return out.map(x => `<span>${x}</span>`).join('');
};
/* [words](page) in a box: page = a path from the site's root, or a tool's short name */
/* keep a sum, a unit and a Stage number on one line */
const glue = s => s.replace(/(\S) ([=+−×÷<>~≈∥]) (?=\S)/g, '$1&nbsp;$2&nbsp;').replace(/(\d) (km|cm|mm|m|mL|L|kg|lessons)\b/g, '$1&nbsp;$2').replace(/Stage (\d)/g, 'Stage&nbsp;$1');
const text = (s, code) => glue(esc(s)).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/_(.+?)_/g, '<i>$1</i>').replace(/\[(.+?)\]\((.+?)\)/g, (m, t, u) => A(u.replace(/&amp;/g, '&').startsWith('/') ? u.replace(/&amp;/g, '&') : (find('/interactive-tools/', u, code) || '/'), t));
const orderURL = code => { const d = DATA.find(x => x.code === code); if (d) return `/teaching-orders/stage-${OUT[code].stage}/${d.slug}.html`; const r = (links[code] || []).find(r => ORDERS[r.url]); return r ? r.url : null; };
const shortName = code => { const d = DATA.find(x => x.code === code); return d ? d.name : (names.outcomes[code] || code); };
const orderLink = c => { const u = orderURL(c); if (!u) { fail('no teaching order for ' + c); return ''; } return A(u, glue(esc(`Stage ${OUT[c].stage} ${shortName(c)}`))); };

const CSS = fs.readFileSync(path.join(HERE, 'order.css'), 'utf8').trim(), SHELL = fs.readFileSync(path.join(HERE, 'shell.html'), 'utf8');
const files = {}, report = [];
const COLOURS = ['core', 'path', 'sol', 'amb', 'vio'];
for (const d of DATA) {
  const o = OUT[d.code]; if (!o) { fail('unknown outcome ' + d.code); continue; }
  const used = new Set(), ids = new Set(); let n = 0; lastWs = null; REL = '../../';
  const bodies = d.groups.map((g, gi) => {
    (g.ids || []).forEach(i => { if (!statements[d.code].some(s => s.id === i)) fail(`${d.code}: no statement ${i}`); ids.add(i); });
    return `          <tbody class="${COLOURS[gi % COLOURS.length]}"><tr class="grp"><td colspan="5"><b>${esc(g.t)}</b> <span class="nesa">${esc((g.ids || []).map(i => (statements[d.code].find(s => s.id === i) || {}).text).join(' · '))}</span></td></tr>\n` + g.steps.map(([ask, open, q, w, say]) => {
      n++; if (!say) fail(`${d.code} step ${n}: nothing to listen for`);
      return `            <tr><td class="n"><span>${n}</span></td><th scope="row">${text(ask, d.code)}</th><td>${toolHTML(open, d.code, used)}</td><td class="pr">${practise(q, w, d.code, used)}</td><td class="say">“${glue(esc(say)).replace(/“/g, '‘').replace(/”/g, '’')}”</td></tr>\n`;
    }).join('') + '          </tbody>\n';
  });
  const table = list => `<table>
          <colgroup><col class="c0" /><col class="c1" /><col class="c2" /><col class="c3" /><col /></colgroup>
          <thead><tr><th></th><th scope="col">Ask the class</th><th scope="col">Open together</th><th scope="col">Then practise</th><th scope="col">Listen for</th></tr></thead>
${list.join('')}        </table>`;
  for (const s of statements[d.code]) if (!ids.has(s.id)) fail(`${d.code}: statement "${s.id}" is in no group`);
  const wq = (links[d.code] || []).find(r => F.MMT_WHOLE_TOPIC_QUIZZES[r.url]), ww = (links[d.code] || []).find(r => F.MMT_WHOLE_TOPIC_WORKSHEETS[r.url]);
  if (!wq || !ww) fail(`${d.code}: whole-topic pages not found`);
  const mixed = [...new Set((links[d.code] || []).filter(r => r.kind === 'Student quiz' && /mixed/i.test(base(r.url)) && !used.has(base(r.url))).map(r => base(r.url)))];
  mixed.forEach(u => used.add(u));
  const box = (h, s) => s ? `<div><h2>${h}</h2>${text(s, d.code)}</div>` : '';
  const more = [box('Why this order?', d.why), box('What can move', d.move), box('Short of time?', d.short)], more2 = [box('Before the screen', d.hand), box('Support and stretch', d.levels), box('Say it the same way', d.words)];
  if ([...more, ...more2].some(x => !x)) fail(d.code + ': a box is empty');
  const nav = [d.after && d.after.length ? 'Comes after ' + d.after.map(orderLink).join(' and ') : '', d.next && d.next.length ? 'Leads to ' + d.next.map(orderLink).join(', ') : ''].filter(Boolean).join('. ');
  const title = `Stage ${o.stage} ${d.name}`;
  /* the notes go under the table if they fit on the A4 page, and on the back if they don't: back: true in the data (split: 3 sends every group after the third to the back as well). check.py measures */
  const notes = `<section class="more" aria-label="About this order">
          ${more.join('\n          ')}
        </section>
        <section class="more b" aria-label="Teaching it">
          ${more2.join('\n          ')}
        </section>
        <p class="end"><b>To finish:</b> ${mixed.length ? 'the quiz' + (mixed.length > 1 ? 'zes ' : ' ') + mixed.map(u => A(u, esc(quizName(u)))).join(' and ') + ', then ' : ''}the whole-topic ${A(wq.url, 'quiz')} and ${A(ww.url, 'worksheet')}.${nav ? ' <span class="nav">' + nav + '.</span>' : ''}</p>`;
  const suggested = 'One suggested order. You know your class: change it.', foot = mid => `<footer class="foot"><span>millsmathstools.au</span><span>${mid}</span><span>${d.code}</span></footer>`;
  const planner = `<section class="own"><h2>Your order</h2><p>Number the steps the way you want them, and cross out any you don’t need.</p>
          <table><colgroup><col style="width:15mm" /><col style="width:72mm" /><col style="width:26mm" /><col /></colgroup><thead><tr><th scope="col">Yours</th><th scope="col">Ours</th><th scope="col">When</th><th scope="col">What to remember next time</th></tr></thead><tbody>${d.groups.flatMap(g => g.steps).map((x, i) => `<tr><td><i></i></td><th scope="row">${i + 1}. ${text(x[0], d.code)}</th><td></td><td></td></tr>`).join('')}</tbody></table></section>`;
  const html = `<article class="page${n > 8 ? ' tight' : ''}" id="plan">
      <header class="hero">
        <div class="kicker">Stage ${o.stage} · ${d.code}${o.path ? ' (Path)' : ''} · Suggested teaching order</div>
        <h1>${esc(d.name[0].toUpperCase() + d.name.slice(1))}</h1>
        <p>${text(d.idea, d.code)} <b>Don’t skip the tabs in bold</b>. Allow about ${d.lessons.replace(/ /g, '&nbsp;')}&nbsp;lessons.</p>
      </header>
      <div class="body">
        ${table(d.split ? bodies.slice(0, d.split) : bodies)}
        ${d.back ? '' : notes}
      </div>
      ${foot(d.back ? (d.split ? 'The last steps, why this order, and what can move: <b>on the back</b>.' : 'Why this order, and what can move: <b>on the back</b>.') : suggested)}
    </article>${d.back ? `
    <article class="page back">
      <div class="body">
        <h2 class="bh">${esc(d.name[0].toUpperCase() + d.name.slice(1))}${d.split ? ', continued' : ': about this order'}</h2>
        ${d.split ? table(bodies.slice(d.split)) : ''}
        ${notes}
        ${d.split ? '' : planner}
      </div>
      ${foot(suggested)}
    </article>` : ''}`;
  files[orderURL(d.code).slice(1)] = SHELL.replaceAll('{{REL}}', REL).replaceAll('{{TITLE}}', esc(title)).replaceAll('{{CODE}}', d.code).replace('{{DESC}}', esc(`A suggested one-page teaching order for ${title} (${d.code}): which tool to open together, what to practise, what to listen for, and why in this order.`)).replace('{{CSS}}', () => CSS).replace('{{BODY}}', () => html);
  const tools = (links[d.code] || []).filter(r => r.kind === 'Teacher tool').map(r => base(r.url)), left = [...new Set(tools)].filter(u => !used.has(u));
  const own = (links[d.code] || []).filter(r => (r.kind === 'Student quiz' || /^Worksheet/.test(r.kind)) && r.url !== wq.url && r.url !== ww.url).map(r => base(r.url)), leftP = [...new Set(own)].filter(u => !used.has(u));
  report.push({ code: d.code, steps: n, left, leftP, tools: [...used].filter(u => u.startsWith('/interactive-tools/')) });
}
export { report, DATA, OUT, orderURL, shortName };

/* the index page */
REL = '../';
const cap = t => t[0].toUpperCase() + t.slice(1), plain = t => esc(t).replace(/\*\*(.+?)\*\*/g, '$1').replace(/_(.+?)_/g, '$1');
const li = c => { const u = orderURL(c), o = OUT[c], d = DATA.find(x => x.code === c); if (!u) { fail('no teaching order for ' + c); return ''; } const idea = d ? d.idea : fixed.ideas[c]; if (!idea) fail('no idea for ' + c);
  return `        <li><a href="../${u.slice(1)}"><b>${esc(cap(shortName(c)))}</b> <span class="code${o.path ? ' path' : ''}">${c}${o.path ? ' · Path' : ''}</span><span class="idea">${plain(idea)}</span></a></li>`; };
const STRANDS = { 'number-algebra': 'Number and algebra', 'measurement-space': 'Measurement and space', 'statistics-probability': 'Statistics and probability' };
Object.values(OUT).forEach(o => { if (!STRANDS[o.strand]) fail('unknown strand ' + o.strand); });
const idx = [4, 5].map(st => `    <section class="stage" id="stage-${st}"><h2>Stage ${st}</h2>\n` + Object.entries(STRANDS).map(([k, name]) => `      <h3>${name}</h3><ul>\n` + Object.keys(OUT).filter(c => OUT[c].stage === st && OUT[c].strand === k).map(li).join('\n') + '\n      </ul>').join('\n') + '\n    </section>').join('\n');
files['teaching-orders/index.html'] = fs.readFileSync(path.join(HERE, 'index-shell.html'), 'utf8').replace('{{COUNT}}', Object.keys(OUT).length).replace('{{LIST}}', () => idx);

if (bad) { console.error(bad + ' problem' + (bad > 1 ? 's' : '') + ': nothing written'); process.exit(1); }
let changed = 0;
for (const [f, h] of Object.entries(files)) { const p = path.join(ROOT, f), old = fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; if (old === h) continue; changed++; if (!CHECK) { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, h); } else console.log('differs: ' + f); }
console.log(`${DATA.length} orders, ${Object.keys(files).length} pages, ${changed} ${CHECK ? 'differ' : 'written'}`);
if (CHECK && changed) process.exit(1);
if (process.argv.includes('--report')) for (const r of report) { if (r.left.length || r.leftP.length) console.log(r.code, r.steps, 'not used:', [...r.left, ...r.leftP].map(u => u.split('/').filter(Boolean).pop().replace('.html', '')).join(', ')); }
