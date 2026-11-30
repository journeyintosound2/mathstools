let O = { dir:'either', form:'start', qtype:'mix', quad:false, numAxes:true };
const CTX = window.MMT_CL_CTX;

const $ = id => document.getElementById(id);
const LADDER = ['sweet','mild','medium','spicy'];
const STORE = 'mmt-cs-ws.v1';
const rnd = n => Math.floor(Math.random()*n);
const pick = a => a[rnd(a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const F = n => CL.fmt(n);
const R = n => CL.round(n);

/* rows = how many terms must stay at or above zero for Sweet/Mild */
let USED = new Set();
function storyFor(level, rows){
  for(let t=0;t<30;t++){
    const st = CTX.make(level, O.dir, rows);
    if(!st) continue;
    const r = st.rule, k = r.start+'|'+r.step+'|'+r.dir;
    if(USED.has(k)) continue;
    USED.add(k); return st;
  }
  return null;
}
/* fills q.r (and q.st for a worded problem) */
function fill(q, level, rows){
  if(q.wantStory){
    const st = storyFor(level, rows);
    if(st){ q.st = {id:st.id, name:st.name}; q.r = st.rule; return; }
  }
  delete q.st; q.r = ruleFor(level, rows);
}
function ruleFor(level, rows){
  for(let t=0;t<40;t++){
    const r = CL.makeRule(level, O.dir, rows);
    const k = r.start+'|'+r.step+'|'+r.dir;
    if(USED.has(k)) continue;
    /* the start and the count are the same number: the two are impossible to tell apart on paper */
    if(r.start === r.step) continue;
    USED.add(k); return r;
  }
  return CL.makeRule(level, O.dir, rows);
}
const term = (r, x) => CL.termOf(r, x);
const signedStep = r => r.dir === 'up' ? r.step : -r.step;

/* ---------- writing it down ---------- */
let ALPHA = false;
try{
  const c = document.createElement('canvas').getContext('2d');
  c.font = '100px "Cambria Math","STIX Two Math","Latin Modern Math",serif';
  const real = c.measureText('\u{1D465}\u{1D466}\u{1D465}\u{1D466}').width, gone = c.measureText('').width;
  ALPHA = real > 0 && gone > 0 && Math.abs(real - gone) > 1;
}catch(e){}
const X = ALPHA ? '\u{1D465}' : '<i>x</i>';
const Y = ALPHA ? '\u{1D466}' : '<i>y</i>';
function instr(r){ return `Start at ${F(r.start)}, count ${r.dir} by ${F(r.step)}s`; }
/* a question is either a counting instruction or a worded problem (q.st = {id, name}) */
const ctxOf = q => q.st ? CTX.BY[q.st.id] : null;
function promptHTML(q){
  return q.st ? `<span class="instr story">${CTX.storyHTML({id:q.st.id, name:q.st.name, rule:q.r})}</span>` : `<span class="instr">${instr(q.r)}</span>`;
}
function topHTML(q, n){ return `<div class="qTop${q.st ? ' st' : ''}">${numBadge(q,n)}${promptHTML(q)}</div>`; }
function letLine(q){ const c = ctxOf(q); return c ? `<div class="letXY">Let ${X} = ${esc(c.x)} and ${Y} = ${esc(c.y)}.</div>` : ''; }
/* how a value reads in this question: $2.50 in a money story, 2.5 otherwise */
const valOf = (q, v) => q.st ? CTX.fmtVal(ctxOf(q), v) : F(v);
const unitOne = c => c ? c.x.replace(/s$/, '') : '';
/* an example story for an equation — any context going the right way whose numbers would make sense */
function exampleStory(r){
  const ok = CTX.CONTEXTS.filter(c=>{
    if(c.dir !== r.dir) return false;
    if(c.cap != null && r.start > c.cap) return false;
    if(c.kind === 'count' && (!Number.isInteger(r.start) || !Number.isInteger(r.step))) return false;
    if(!c.neg) for(let x=0;x<10;x++) if(term(r,x) < 0) return false;
    return true;
  });
  if(!ok.length) return null;
  const c = pick(ok);
  return CTX.storyHTML({id:c.id, name:pick(CTX.NAMES), rule:r});
}
/* the equation for a rule, in the chosen order; m×x with no "1x" and no "+ −" */
function eqHTML(r, form){
  const m = signedStep(r), b = r.start;
  const mx = (Math.abs(m) === 1 ? '' : F(Math.abs(m))) + X;
  if(b === 0) return `${Y} = ${m < 0 ? '−' : ''}${mx}`;
  if(form === 'grad') return `${Y} = ${m < 0 ? '−' : ''}${mx} ${b < 0 ? '−' : '+'} ${F(Math.abs(b))}`;
  return `${Y} = ${F(b)} ${m < 0 ? '−' : '+'} ${mx}`;
}
function formFor(i){ return O.form === 'mix' ? (i % 2 ? 'grad' : 'start') : O.form; }
/* the same equation with the two numbers swapped — the classic slip */
function swappedHTML(r){
  const b = r.start, m = signedStep(r);
  return eqHTML({start:m, step:Math.abs(b), dir:b < 0 ? 'down' : 'up'}, 'start');
}

/* Which x values a question uses. FOUR QUADRANTS takes counting questions back past the start
   (x = −2, −3: counting back); a worded problem stays at x ≥ 0 — there is no −2 hours. */
const span = (a, b) => { const r = []; for(let x=a;x<=b;x++) r.push(x); return r; };
function quadFor(q){ return O.quad && !q.st; }
function xsFor(sec, q){
  const qd = sec === 'line' ? O.quad : quadFor(q);
  switch(sec){
    case 'seq':     return qd ? span(-2,3) : span(0,5);
    case 'graph':   return qd ? span(-3,3) : span(0,5);
    case 'eqTable': return qd ? span(-2,2) : span(0,4);
    case 'backEq':  return qd ? span(-2,2) : span(0,4);
    case 'backPts': return qd ? span(-2,2) : span(0,4);
    case 'backFit': return qd ? span(-2,2) : span(0,5);
    case 'oops':    return qd ? span(-2,3) : span(0,5);
    case 'line':    return qd ? span(-3,3) : span(0,5);
  }
  return span(0,5);
}
const xLabel = xs => `${X} = ${F(xs[0])} to ${F(xs[xs.length-1])}`;

/* G: a line to graph. m and b by level; with one quadrant, every y in the table stays ≥ 0 */
function lineRule(level){
  const T = { sweet:{m:[1,2,3], b:[1,6], neg:false}, mild:{m:[1,2,3,4], b:[-5,6], neg:false},
              medium:{m:[1,2,3,4], b:[-6,6], neg:true}, spicy:{m:[1,2,3,4,5,0.5,1.5], b:[-8,8], neg:true} }[level];
  const ri = (a,b)=>a + rnd(b - a + 1);
  for(let t=0;t<60;t++){
    const m = pick(T.m);
    const dir = O.dir === 'up' ? 'up' : O.dir === 'down' ? 'down' : (T.neg && Math.random() < .5 ? 'down' : 'up');
    let b = ri(T.b[0], T.b[1]);
    if(!O.quad){
      /* first quadrant only: the table x = 0 to 5 never goes below zero */
      b = dir === 'down' ? m * 5 + ri(0, 6) : Math.max(0, b);
    } else if(level === 'sweet' && b < 1) b = ri(1, 6);
    const r = { start:R(b), step:m, dir };
    const k = 'L|'+r.start+'|'+r.step+'|'+r.dir;
    if(USED.has(k)) continue;
    USED.add(k); return r;
  }
  return { start:2, step:3, dir:'up' };
}

/* =====================================================================
   GRAPHS — square cells; x is one unit a cell, y is scaled to fit its own
   numbers (the tool's auto-scale, on paper). Points land on grid crossings
   whenever a scale allows it.
   ===================================================================== */
const STEPS = [0.1,0.2,0.25,0.5,1,2,2.5,5,10,20,25,50,100,200,250,500,1000,2000,2500,5000];
const MAXSQ = 12;
const onLines = (vals, f) => vals.every(v=>Math.abs((v - f.a)/f.s - Math.round((v - f.a)/f.s)) < 1e-6);
/* a graph students must READ has every dot on a grid crossing */
function readable(r, xs, zero, maxSq){ const v = xs.map(x=>term(r,x)); return onLines(v, yScale(v, zero, maxSq)); }
/* zero: keep 0 on the y-axis (four quadrants: both axes always on the paper) */
function yScale(vals, zero, maxSq){
  const MAXSQ = maxSq || 12;
  const rv = zero ? vals.concat([0]) : vals;
  /* whole-number values never get a scale finer than 1 a square — 0.5s up the axis only clutter */
  const whole = vals.every(v=>Number.isInteger(R(v)));
  let [lo, hi] = CL.rangeFor(Math.min(...rv), Math.max(...rv));
  const fits = s => { const a = Math.floor(lo/s + 1e-9)*s, b = Math.ceil(hi/s - 1e-9)*s; return { s, a:R(a), b:R(b), n:Math.round((b-a)/s) }; };
  const ok = STEPS.filter(st=>!whole || st >= 1).map(fits).filter(f=>f.n <= MAXSQ && f.n >= 3);
  const friendly = f => { const m = Math.round(f.s / Math.pow(10, Math.floor(Math.log10(f.s) + 1e-9)) * 100) / 100; return m === 1 || m === 2 || m === 5; };
  let f = ok.find(g=>onLines(vals, g)) || ok.find(friendly) || ok[0] || fits(5000);
  /* a little head-room when the top or bottom point would sit on the frame */
  if(f.n < MAXSQ && Math.max(...rv) >= f.b - 1e-9){ f = { s:f.s, a:f.a, b:R(f.b + f.s), n:f.n + 1 }; }
  if(f.n < MAXSQ && Math.min(...rv) <= f.a + 1e-9 && f.a !== 0){ f = { s:f.s, a:R(f.a - f.s), b:f.b, n:f.n + 1 }; }
  return f;
}
/* opts: { r, cell(mm), xMin (default 0), xMax, xs (the x values the y-axis must fit), zero, numbered,
           pts:[x...] (dots to print), key:{line, green}, ctx (a worded problem names its axes) } */
function gridSVG(o){
  const c = o.cell, xMin = o.xMin || 0, xMax = o.xMax;
  const fitX = o.xs || span(0, Math.min(5, xMax));
  const vals = fitX.map(x=>term(o.r, x));
  const ys = yScale(vals, o.zero, o.maxSq);
  const ny = ys.n, W = (xMax - xMin) * c, H = ny * c;
  const zeroIn = ys.a <= 0 && ys.b >= 0;
  /* a y-axis that does not start at zero gets a short gap below the grid with a break in it,
     so the bottom grid line is never mistaken for zero */
  const gap = zeroIn ? 0 : 4;
  const uc = o.ctx || null;
  const L = 11, B = 7 + gap + (uc ? 4 : 0), T = 4, Rm = 5;  /* margins, mm */
  const vw = L + W + Rm, vh = T + H + B;
  const px = x => L + (x - xMin) * c, py = y => T + H - (y - ys.a) / ys.s * c;
  const axisY = zeroIn ? py(0) : T + H + gap;
  const four = xMin < 0;                                     /* the y-axis sits inside the grid */
  const axisX = four ? px(0) : L;
  const halo = `stroke="#fff" stroke-width=".9" paint-order="stroke" stroke-linejoin="round"`;
  let s = `<svg class="grid" viewBox="0 0 ${vw} ${vh}" width="${vw}mm" height="${vh}mm" xmlns="http://www.w3.org/2000/svg">`;
  for(let i=xMin;i<=xMax;i++) s += `<line x1="${px(i)}" y1="${T}" x2="${px(i)}" y2="${T+H}" stroke="#c7cdd6" stroke-width=".22"/>`;
  for(let j=0;j<=ny;j++){ const y = T + j * c; s += `<line x1="${L}" y1="${y}" x2="${L+W}" y2="${y}" stroke="#c7cdd6" stroke-width=".22"/>`; }
  /* axes */
  s += `<line x1="${axisX}" y1="${T-2}" x2="${axisX}" y2="${T+H+gap}" stroke="#111827" stroke-width=".55"/>`;
  s += `<line x1="${L}" y1="${axisY}" x2="${L+W+2.5}" y2="${axisY}" stroke="#111827" stroke-width=".55"/>`;
  s += `<path d="M${axisX-1.1} ${T-0.4} L${axisX} ${T-2.6} L${axisX+1.1} ${T-0.4}" fill="none" stroke="#111827" stroke-width=".5"/>`;
  s += `<path d="M${L+W+0.4} ${axisY-1.1} L${L+W+2.6} ${axisY} L${L+W+0.4} ${axisY+1.1}" fill="none" stroke="#111827" stroke-width=".5"/>`;
  s += `<text x="${L+W+3.3}" y="${axisY+1.2}" font-size="4" font-style="italic" font-family="serif">x</text>`;
  s += `<text x="${axisX+1.6}" y="${T-0.6}" font-size="4" font-style="italic" font-family="serif">y</text>`;
  if(uc){
    s += `<text x="${axisX+4.4}" y="${T-0.8}" font-size="2.7" font-weight="700" fill="#4b5563">${esc(uc.y)}</text>`;
    s += `<text x="${L+W/2}" y="${axisY+8.2}" font-size="2.7" font-weight="700" fill="#4b5563" text-anchor="middle">${esc(uc.x)}</text>`;
  }
  if(!zeroIn){
    const yb = T + H + gap / 2;
    s += `<rect x="${axisX-1.6}" y="${yb-1.4}" width="3.2" height="2.8" fill="#fff"/><path d="M${axisX-1.6} ${yb-0.5} l3.2 -1.1 M${axisX-1.6} ${yb+1} l3.2 -1.1" stroke="#111827" stroke-width=".45"/>`;
  }
  if(o.numbered){
    for(let i=xMin;i<=xMax;i++){
      if(i === 0 && zeroIn) continue;                      /* the y-axis labels carry the 0 */
      s += `<text x="${px(i) + (four && i < 0 ? -0.3 : 0)}" y="${axisY+4}" font-size="3" text-anchor="middle" fill="#374151" ${halo}>${F(i)}</text>`;
    }
    for(let j=0;j<=ny;j++){
      const v = R(ys.a + j * ys.s);
      /* in four quadrants the origin's 0 sits just ABOVE the x-axis, so the x labels read
         −2  −1    1  2 and never "−1 0" (which looks like −10) */
      const yy = four && v === 0 ? py(v) - 0.9 : py(v) + 1.05;
      s += `<text x="${axisX-1.3}" y="${yy}" font-size="3" text-anchor="end" fill="#374151" ${four ? halo : ''}>${F(v)}</text>`;
    }
  }
  if(o.key && o.key.line){
    /* the line through the dots, clipped to the grid */
    const ya = term(o.r, xMin), yb2 = term(o.r, xMax);
    const clipY = y => Math.max(ys.a, Math.min(ys.b, y));
    const m = signedStep(o.r);
    let xa = xMin, xb = xMax;
    if(ya > ys.b || ya < ys.a) xa = (clipY(ya) - o.r.start) / m;
    if(yb2 > ys.b || yb2 < ys.a) xb = (clipY(yb2) - o.r.start) / m;
    s += `<line x1="${px(xa)}" y1="${py(term(o.r, xa))}" x2="${px(xb)}" y2="${py(term(o.r, xb))}" stroke="#16a34a" stroke-width=".55" stroke-dasharray="1.6 1.2"/>`;
  }
  (o.pts || []).forEach(x=>{
    const col = o.key && o.key.green ? '#16a34a' : '#111827';
    s += `<circle cx="${px(x)}" cy="${py(term(o.r, x))}" r="1.15" fill="${col}"/>`;
  });
  s += `</svg>`;
  return { svg:s, scale:ys };
}

/* =====================================================================
   CARDS
   ===================================================================== */
function numBadge(q, n){ return `<span class="qNum ${q.level}">${n}</span>`; }
function vertTable(r, key, xs){
  let h = `<table class="tv vert"><tr><th>${X}</th><th>${Y}</th></tr>`;
  xs.forEach(x=>{ h += `<tr><td>${F(x)}</td><td class="k">${key ? F(term(r, x)) : ''}</td></tr>`; });
  return h + `</table>`;
}
/* a row of answer boxes; in four quadrants each says which x it is for */
function boxesHTML(r, xs, key, caps){
  let h = `<div class="seqBoxes" style="--n:${xs.length}">` + xs.map(x=>`<span class="seqBox">${key ? F(term(r,x)) : ''}</span>`).join('') + `</div>`;
  if(caps) h += `<div class="seqBoxes caps" style="--n:${xs.length}">` + xs.map(x=>`<span class="seqCap">${X} = ${F(x)}</span>`).join('') + `</div>`;
  return h;
}
function horizTable(r, cols, yOf, cls){
  let h = `<table class="tv horiz"><tr><th>${X}</th>${cols.map(x=>`<td>${F(x)}</td>`).join('')}</tr>`;
  h += `<tr><th>${Y}</th>${cols.map(x=>`<td class="${cls ? cls(x) : ''}">${yOf(x)}</td>`).join('')}</tr></table>`;
  return h;
}
const blank = (k, cls) => k != null ? `<span class="keyBlank">${k}</span>` : `<span class="blank ${cls||''}"></span>`;
const keyNote = (key, html) => key ? `<div class="keyText">${html}</div>` : '';

function card(sec, q, n, key){
  const d = document.createElement('div'); d.className = 'qCard';
  const r = q.r;
  let h = '';
  if(sec === 'seq'){
    h += topHTML(q, n);
    const xs = xsFor('seq', q);
    if(q.st){ const c = ctxOf(q); h += `<div class="letXY">Let ${X} = ${esc(c.x)} and ${Y} = ${esc(c.y)}. Write ${Y} for ${X} = 0 to 5.</div>`; }
    else if(quadFor(q)) h += `<div class="letXY">Count back as well as on: write ${Y} for ${xLabel(xs)}.</div>`;
    h += boxesHTML(r, xs, key, quadFor(q));
  }
  else if(sec === 'graph'){
    const c = ctxOf(q);
    const qd = quadFor(q), xs = xsFor('graph', q);
    const g = gridSVG({ r, ctx:c, cell:6.6, xMin:qd ? -4 : 0, xMax:qd ? 4 : 6, xs, zero:qd, numbered:O.numAxes || key, pts:key ? xs : [], key:key ? {line:true, green:true} : null });
    h += topHTML(q, n) + letLine(q);
    const notice = `<div class="ask"><span class="lt">c</span>What do you notice about the points? Where can you see the ${valOf(q, r.start)} and the ${valOf(q, r.step)} on your graph?</div>` +
      (key ? keyNote(key, `The points make a <b>straight line</b>. The <b>${valOf(q, r.start)}</b> is where it starts, on the ${Y}-axis (${X} = 0); every step of 1 to the right${c ? ` (one more ${esc(unitOne(c))})` : ''} goes ${r.dir} <b>${valOf(q, r.step)}</b>.${!O.numAxes ? ` One scale that works: ${F(g.scale.s)} a square up the ${Y}-axis.` : ''}`)
           : `<div class="lines"></div>`);
    h += `<div class="graphRow"><div class="side">
            <div class="ask"><span class="lt">a</span>Complete the table.</div>
            ${vertTable(r, key, xs)}
            <div class="ask"><span class="lt">b</span>Plot the points.</div>
          </div>
          <div class="gwrap">${g.svg}</div>
          <div class="notice">${notice}</div></div>`;
  }
  else if(sec === 'eq'){
    const eq = eqHTML(r, q.form);
    if(q.kind === 'words'){
      h += topHTML(q, n) + letLine(q);
      h += `<div class="ask">Write this as an equation.</div>`;
      h += `<div class="ansLine math">${key ? `<span class="keyMath">${eq}</span>` : `${Y} = <span class="blank xl"></span>`}</div>`;
    } else {
      h += `<div class="qTop">${numBadge(q,n)}<span class="ask" style="font-weight:1000;color:#111827">This table came from counting.</span></div>`;
      h += horizTable(r, xsFor('eqTable', q), x=>F(term(r,x)));
      h += `<div class="ansLine">Start at ${blank(key?F(r.start):null,'sm')}, count ${blank(key?r.dir:null,'sm')} by ${blank(key?F(r.step):null,'sm')}s</div>`;
      h += `<div class="ansLine math">${key ? `<span class="keyMath">${eq}</span>` : `${Y} = <span class="blank xl"></span>`}</div>`;
    }
    if(key && r.start !== 0) h += keyNote(key, `Also right: ${eqHTML(r, q.form === 'start' ? 'grad' : 'start')}`);
  }
  else if(sec === 'back'){
    if(q.kind === 'eq' && q.st){
      /* worded: invent a story the equation could be telling */
      h += `<div class="qTop">${numBadge(q,n)}<span class="eq" style="font-size:18px">${eqHTML(r, q.form)}</span></div>`;
      h += `<div class="ask"><span class="lt">a</span>Write a story this equation could tell. Say what ${X} and ${Y} stand for.</div>`;
      const ex = key ? exampleStory(r) : null;
      h += key ? keyNote(key, ex ? `For example: ${ex} Any story works if it starts at <b>${F(r.start)}</b> and goes ${r.dir} <b>${F(r.step)}</b> each step.` : `Any story that starts at <b>${F(r.start)}</b> and goes ${r.dir} <b>${F(r.step)}</b> each step.`)
               : `<div class="lines" style="height:20mm"></div>`;
      h += `<div class="ask"><span class="lt">b</span>Write the first five values of ${Y}.</div>`;
      h += boxesHTML(r, xsFor('backEq', q), key, false);
    } else if(q.kind === 'eq'){
      h += `<div class="qTop">${numBadge(q,n)}<span class="eq" style="font-size:18px">${eqHTML(r, q.form)}</span></div>`;
      h += `<div class="ask"><span class="lt">a</span>Write the counting instruction.</div>`;
      h += `<div class="ansLine">Start at ${blank(key?F(r.start):null,'sm')}, count ${blank(key?r.dir:null,'sm')} by ${blank(key?F(r.step):null,'sm')}s</div>`;
      const bx = xsFor('backEq', q);
      h += `<div class="ask"><span class="lt">b</span>${quadFor(q) ? `Write ${Y} for ${xLabel(bx)}.` : 'Write the first five numbers.'}</div>`;
      h += boxesHTML(r, bx, key, quadFor(q));
    } else if(q.st){
      /* worded: the axes are named; read the graph back into the equation and the story */
      const c = ctxOf(q);
      const g = gridSVG({ r, ctx:c, cell:5.4, xMax:5, xs:xsFor('backFit', q), numbered:true, pts:xsFor('backPts', q), key:key ? {line:true, green:false} : null });
      h += `<div class="qTop">${numBadge(q,n)}<span class="ask" style="font-weight:1000;color:#111827">These points show the ${esc(c.y.replace(/ \(.*\)$/, ''))} after ${X} ${esc(c.x)}.</span></div>`;
      h += `<div class="gCenter">${g.svg}</div>`;
      h += `<div class="ansLine math"><span class="lt" style="font-family:var(--uiFont);font-weight:1000;font-size:12px">a&nbsp;</span>${key ? `<span class="keyMath">${eqHTML(r, q.form)}</span>` : `${Y} = <span class="blank xl"></span>`}</div>`;
      h += `<div class="ask"><span class="lt">b</span>Write a story that fits the graph.</div>`;
      h += key ? keyNote(key, `For example: ${CTX.storyHTML({id:c.id, name:q.st.name, rule:r})}`) : `<div class="lines" style="height:13.4mm"></div>`;
    } else {
      const qd = quadFor(q);
      const g = gridSVG({ r, cell:5.4, xMin:qd ? -3 : 0, xMax:qd ? 3 : 5, xs:xsFor('backFit', q), zero:qd, numbered:true, pts:xsFor('backPts', q), key:key ? {line:true, green:false} : null });
      h += `<div class="qTop">${numBadge(q,n)}<span class="ask" style="font-weight:1000;color:#111827">These points came from counting.</span></div>`;
      h += `<div class="gCenter">${g.svg}</div>`;
      h += `<div class="ansLine">Start at ${blank(key?F(r.start):null,'sm')}, count ${blank(key?r.dir:null,'sm')} by ${blank(key?F(r.step):null,'sm')}s</div>`;
      h += `<div class="ansLine math">${key ? `<span class="keyMath">${eqHTML(r, q.form)}</span>` : `${Y} = <span class="blank xl"></span>`}</div>`;
    }
  }
  else if(sec === 'oops'){
    h += oopsCard(q, n, key);
  }
  else if(sec === 'far'){
    const t1 = term(r, q.x1), t2 = term(r, q.x2), tk = term(r, q.k);
    h += topHTML(q, n) + letLine(q);
    h += `<div class="ansLine"><span class="lt" style="font-weight:1000">a</span>&nbsp;Equation:&nbsp;<span class="eq">${key ? `<span class="keyMath">${eqHTML(r, q.form)}</span>` : `${Y} = <span class="blank lg"></span>`}</span></div>`;
    h += `<div class="ansLine"><span style="font-weight:1000">b</span>&nbsp;When ${X} = ${q.x1}, ${Y} = ${blank(key?F(t1):null)}</div>`;
    h += `<div class="ansLine"><span style="font-weight:1000">c</span>&nbsp;When ${X} = ${q.x2}, ${Y} = ${blank(key?F(t2):null)}</div>`;
    h += `<div class="ansLine"><span style="font-weight:1000">d</span>&nbsp;Which ${X} gives ${Y} = ${F(tk)}?&nbsp; ${X} = ${blank(key?String(q.k):null,'sm')}</div>`;
    h += key ? keyNote(key, `b: ${F(r.start)} ${r.dir==='up'?'+':'−'} ${F(r.step)} × ${q.x1} = ${F(t1)} &nbsp;·&nbsp; d: ${F(tk)} is ${F(Math.abs(R(tk - r.start)))} ${r.dir==='up'?'above':'below'} the start, and ${F(Math.abs(R(tk - r.start)))} ÷ ${F(r.step)} = ${q.k}`)
             : `<div class="lines" style="height:6.6mm"></div>`;
  }
  else if(sec === 'line'){
    /* G: fluency — the equation, a table of values, a grid */
    const xs = xsFor('line', q), qd = O.quad;
    /* up to 14 squares tall, so a steep line can still go up in 2s rather than 5s */
    const g = gridSVG({ r, cell:5.4, xMin:qd ? -4 : 0, xMax:qd ? 4 : 6, xs, zero:qd, maxSq:14, numbered:O.numAxes || key, pts:key ? xs : [], key:key ? {line:true, green:true} : null });
    h += `<div class="qTop">${numBadge(q,n)}<span class="eq" style="font-size:18px">${eqHTML(r, q.form)}</span></div>`;
    h += horizTable(r, xs, x=>key ? F(term(r,x)) : '', ()=>'k');
    h += `<div class="gCenter">${g.svg}</div>`;
    if(key && !O.numAxes) h += keyNote(key, `One scale that works: ${F(g.scale.s)} a square up the ${Y}-axis.`);
  }
  d.innerHTML = h;
  return d;
}

/* E: someone else's work. Every value they write is worked out here, so the key can say exactly what went wrong. */
function oopsValues(q){
  const r = q.r, cols = xsFor('oops', q);
  return cols.map(x=>{
    const t = term(r, x);
    if(q.kind === 'slip') return x === q.at ? R(t + q.off) : t;
    if(q.kind === 'carry') return x >= q.at ? R(t + q.off) : t;
    if(q.kind === 'late') return term(r, x + 1);
    return t;
  });
}
function oopsCard(q, n, key){
  const r = q.r, who = q.who;
  let h = q.st
    ? `<div class="qTop st">${numBadge(q,n)}<span class="ask" style="font-weight:850;color:#374151">${who} was given this problem:<br>${promptHTML(q)}</span></div>` + letLine(q)
    : `<div class="qTop">${numBadge(q,n)}<span class="ask" style="font-weight:850;color:#374151">${who} was told: <span class="instr" style="font-size:13px">${instr(r)}</span></span></div>`;
  if(q.kind === 'swap'){
    h += `<div class="ask">${who} wrote: &nbsp;<span class="eq" style="font-size:17px">${swappedHTML(r)}</span></div>`;
    h += `<div class="ask">Is ${who} right? Test it with ${X} = 2, then explain.</div>`;
    if(key){
      const m = signedStep(r), b = r.start;
      const theirs = R(m + Math.abs(b) * (b < 0 ? -1 : 1) * 2);
      h += keyNote(key, `<b>No.</b> When ${X} = 2 the count gives ${F(term(r,2))}, but ${who}&rsquo;s equation gives ${F(theirs)}. The start (${F(b)}) is the number on its own; the ${q.st ? 'change each step' : 'count'} (${F(r.step)}) is the one multiplied by ${X}: <b>${eqHTML(r,'start')}</b>.`);
    } else h += `<div class="lines" style="height:20mm"></div>`;
    return h;
  }
  const vals = oopsValues(q), cols = xsFor('oops', q);
  const at = x => vals[cols.indexOf(x)];
  const wrong = x => Math.abs(at(x) - term(r,x)) > 1e-9;
  h += `<div class="ask">${who}&rsquo;s table:</div>`;
  h += horizTable(r, cols, x=>F(at(x)), key ? (x=>wrong(x) ? 'wrongKey' : '') : null);
  h += `<div class="ask">Is ${who} right? Circle anything wrong, fix it, and say what you think ${who} did.</div>`;
  if(key){
    let why = '';
    if(q.kind === 'slip') why = `When ${X} = ${q.at} it should be <b>${F(term(r,q.at))}</b> (${F(term(r,q.at-1))} ${r.dir==='up'?'+':'−'} ${F(r.step)}). One slip; the numbers after it are right.`;
    if(q.kind === 'carry') why = `One slip at ${X} = ${q.at} (should be <b>${F(term(r,q.at))}</b>), then ${who} kept counting correctly from the wrong number &mdash; so from there on every number is ${F(Math.abs(q.off))} too ${q.off > 0 ? 'big' : 'small'}.`;
    if(q.kind === 'late') why = `${who} started one step late: ${X} = 0 should be the start, <b>${F(r.start)}</b>. Every ${Y} is ${F(r.step)} too ${r.dir==='up'?'big':'small'} &mdash; the right table is ${cols.map(x=>F(term(r,x))).join(', ')}.`;
    h += keyNote(key, why);
  } else h += `<div class="lines" style="height:13.4mm"></div>`;
  return h;
}

