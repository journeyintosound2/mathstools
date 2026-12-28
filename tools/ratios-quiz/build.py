#!/usr/bin/env python3
"""Build the Ratios and Rates student quizzes and the two worksheet banks (Stage 4, MA4-RAT-C-01).

    python3 tools/ratios-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . stacked-bar-ratio rates-and-distance-time-graphs     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tools How Many Times as Much?, What Is One Box Worth?, Can You Stack Them? and Is It Worth It? give the model beside the
question: engines.py cuts them from their sources. A fix in a tool reaches the quizzes and the worksheet the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), and the form (several answers to one question) is the
non-linear family's: this file reads them and changes the few lines in PATCH, each checked. What is new here is in parts/: ratios, bars and
counters on a card (p1), boxes to colour, an amount to drag to its boxes, cards to choose or put in order (p2), rates, packs and
distance–time graphs, and a trip drawn by dragging its points (p3, on the functions family's drag grid), the questions (q_*), the papers
and the words (z_*).

THE CALCULATOR is the site's MMT-100AU (calculator/index.html?embed=1), docked, from Medium, on the few questions that need it.

Each page loads rrq/quiz-<scope>.js (cs, rp, ru, br, dt, mix) and the shared rrq/quiz.css. Ratio Problems is the page stacked-bar-ratio.html, with the tool
name and the registry id it always had, so past results stay with it. The worksheet banks are
tools/worksheet-frame/src/_sbr_core.js and _rdt_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from engines import engines
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz")
OUT = os.environ.get("RRQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "ratios-rates")
ENGD = os.path.join(OUT, "rrq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const HM = ENG.hm, WB = ENG.wb, CY = ENG.cy, IW = ENG.iw;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__RRQ_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation."'), ('num:"Type a number, like 12, −3, 2/3 or 0.5."', 'num:"Type a number, like 12, 2/3 or 0.5."'), ("°\\s*[CF]|%", "°\\s*[CF]?|degrees?|cups?|buckets?|boxes|box|beads?|animals?|members?|%")],
  "c4_items.js": [("(m, a, c) => c.toUpperCase()).replace(", "(m, a, c) => upX(c)).replace("), ("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});"), ("start:o.start || null,", "start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, keys:o.keys || null, sig:o.sig || \"\","), ("Object.assign({}, o), stepOf(o.cat, \"cf\"", "Object.assign({ sig:rows.map(z => z[0]).join() }, o), stepOf(o.cat, \"cf\"")],
  "c6_paper.js": [('+ "|" + (it.key || "");', '+ "|" + (it.key || "") + "|" + (it.sig || "") + "|" + (it.pic || "").length;'), ("window.__LRQ_DEBUG__", "window.__RRQ_DEBUG__"),
    # Mixed: not two of a kind, and not the same sort of question from two papers
    ("const used = new Set(items.map(x => x.cat)); let got = null;", "const cats = new Set(items.map(x => x.cat)), dup = x => cats.has(x.cat) || !!x.key && items.some(y => y.key === x.key); let got = null;"),
    ("if(!got || (used.has(got.cat) && !used.has(it.cat))) got", "if(!got || (dup(got) && !dup(it))) got"), ("if(!used.has(it.cat)) break;", "if(!dup(it)) break;"),
    ('k === "mx" ? PLANS_Q.mx[level].slice() : ', "")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', '/* what only makes sense with a class in front of the board: something to put in place by hand, a guess that is held until later */\nconst DROPS = new Set(["live", "tem"]), heldS = s => !!(s.ask && s.ask.hold) || !!s.hands;'),
    ("st.filter(s => !DROPS.has(s.id) || s.id === it.start || s.id === it.stop)", "st.filter(s => !(DROPS.has(s.id) || heldS(s)) || s.id === it.start || s.id === it.stop)"),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), all = E.ST.slice(), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it (and what it says about itself, such as how far something slides) */\n  let at = 0, n = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else { const j = at + .5 + ++n * .001; E.IDX[id] = j; E.ST[j] = all.find(s => s.id === id); } });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
    ("  if(it.settled) E.ST.forEach(s => { if(s.ask", '  if(!it.settled && it.help) it.help.forEach(id => { const s = E.ST.find(z => z.id === id); if(s && s.ask) S.votes[id] = s.ask.ok; });\n  if(it.settled || it.stop === "last") E.ST.forEach(s => { if(s.ask'),
    ('replace(/^(Yes|Right)[:.]\\s*(.)/', 'replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/'),
    ("const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;", "const atIx = id => E && Number.isInteger(E.IDX[id]) ? E.IDX[id] : null;      // a step that was left out has no whole number\nconst startIdx = it => it && it.start && atIx(it.start) || 1;"),
    ("const i = E.IDX[MQ.stop]; return i == null", "const i = atIx(MQ.stop); return i == null"),
    ("const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };", 'const hasHelp = it => { if(E && it.stop === "last") return lastStepM() > startIdx(it); const i = atIx(it.stop); return i != null && i > startIdx(it); };'),
    ("(m, a, c) => c.toUpperCase())", "(m, a, c) => upX(c))"),
    ('return [s.t, tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, "")];', 'return [s.t, gapN(tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, ""))];'),
    ("i >= lim && !MQ.settled && lastStepM() > 1", 'i >= lim && !MQ.settled && MQ.stop !== "last" && lastStepM() > 1'),
    ("const locked = k >= lim && !MQ.settled && !MS.tw;", 'const locked = k >= lim && !MQ.settled && !MS.tw && MQ.stop !== "last";'),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "bd") return markBd(it, s);\n  if(s.t === "pad") return markPad(it, s);\n  if(false){\n'),
    ('  if(s.t === "num"){\n    const n = s.fields.length;', '  if(s.t === "num" && s.chk) return markMake(it, s);\n  if(s.t === "num"){\n    const n = s.fields.length;'),
  ],
  "c9_card.js": [('or ${NW("−3/4")}', 'or ${NW("3/4")}'), 
    ("  const it = cur(); if(!it) return;\n  loadModel(it);\n", "  const it = cur(); if(!it) return;\n  Calc.sync(it); loadModel(it);\n"),
    ('(it.calc && !isDone(s) && Calc.allowed ? `<button class="calcInline"', '(it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline"'),
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .8 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n  if(s.t === "bd") return bdHTML(it, s);\n  if(s.t === "pad") return padHTML(s);\n'),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(!isDone(s)){ if(s.t === "bd") bindBd(s); if(s.t === "pad") bindPad(s); }\n  card.querySelectorAll("[data-keys]").forEach(b => b.addEventListener("click", () => Calc.play(b.dataset.keys.split(","))));\n'),
    # once it is settled, the picture may show the answer on it
    ('<div class="qPic">${it.pic}</div>', '<div class="qPic">${it.settled && it.pic2 || it.pic}</div>'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${["plot", "bd", "pad"].includes(s.t) ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}${s.t === "form" ? " isForm" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); /* the first choice of some forms decides what the other lines ask for */ if(s.alt && i === "0" && s.rows[0].ans !== v){ swapAlt(cur(), s, v); paint(); const n = $("qCard").querySelector(`[data-cf="0|${v}"]`); if(n) n.focus({ preventScroll:true }); return; } if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    # once it is checked: the keys of this question, pressed on the MMT-100AU
    ('<span>Calculator</span></button>` : "") + `</div>`;', '<span>Calculator</span></button>` : "") + (it.keys && it.calc && isDone(s) && Calc.atLevel() ? `<button class="calcInline keysB" type="button" data-keys="${keyList(it.keys)}" title="Watch the MMT-100AU press these keys">${CALC_ICO}<span>Press <b>${keyShow(it.keys)}</b></span></button>` : "") + `</div>`;'),
    # after a wrong answer the model stops on the step that has the answer, not on the extra ones after it
    ('f.innerHTML = msg; }', "f.innerHTML = gapN(msg); }\n/* a sentence that ends in a number, then one that starts with a number, would read as a decimal: 5. 2 is */\nfunction gapN(h){ return String(h).replace(/(\\d[°Cm%]*(?:<\\/[a-z]+>|<!--e-->)*(?:<b class=\"pu\">)?\\.(?:<\\/[a-z]+>)*) (?=(?:<\\/?[a-z][^>]*>|<!--e-->|[−(\\[])*\\d)/g, (m, a) => /^\\d[^\\d]*<b>/.test(a) ? m : a + '<br>'); }"),
    ("function settle(it, ok){\n", '/* a message that the explanation says again is said once */\nfunction once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\\.$/, ""); return m && w.includes(m) ? w : t; }\nconst EXTRA = new Set(["oth", "rule", "live", "same", "batch", "rest", "who", "chk", "again", "free", "read", "back", "small", "what"]);\nfunction landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }\nfunction settle(it, ok){\n  { const z = it.steps[0]; if(z.alt && z.rows.length === 1) swapAlt(it, z, z.def); }\n'),
    ("  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }", "  if(it.after){ MS.step = landM(it); MS.pr = 1; }"),
    ("  else { MS.step = lastStepM(); MS.pr = reduceMotion", "  else { MS.step = landM(it); MS.pr = reduceMotion"),
    ('  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");', '  setPrompt(`<b>Not quite.</b> ${NB(once(s.fixText, s.why()))}`, "bad");'),
  ],
  "c10_end.js": [
    ("mmt.linearQuiz.calc", "mmt.ratiosQuiz.calc"), ("window.__LRQ__ = {", "window.__RRQ__ = {"), ('topic:"algebra"', 'topic:"ratios-rates"'), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "barG, plG, plP, RATQ, planeGeo, "),
    ("const CALC_KEY =", 'const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq", "~":"neg" };\nconst keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/~/g, "(−)").replace(/\\*/g, " × ").replace(/\\//g, " ÷ ").replace(/([\\d)])-/g, "$1 − ").replace(/\\+/g, " + ").replace(/=/g, " =");\nconst CALC_KEY ='),
    ("  function putInAnswer(){\n", "  /* a question's keys, pressed on this calculator */\n  function play(keys){ if(!allowed || !may) return; if(!open) toggle(true); let n = 0; const go = () => { const c = api(); if(c){ c.play(keys, { clear:true, gap:380, deg:false }); return; } if(++n < 60) setTimeout(go, 100); }; go(); }\n  function putInAnswer(){\n"),
    # the calculator: from Medium, and only on the questions that allow it
    ("  let open = false, pos = null;\n", "  let open = false, pos = null, may = false;\n"),
    ("  function toggle(on, quiet){\n    if(!allowed) return;\n", "  /* is there a calculator at this level, and on this question? */\n  const atLevel = () => allowed && !!Q.levelKey && !lowL(Q.levelKey);\n  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $(\"calcBtn\"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle(\"off\", !may); b.setAttribute(\"aria-disabled\", String(!may)); b.title = may ? \"Calculator on or off (C)\" : \"No calculator for this one\"; if(open && !may) toggle(false, true); }\n  function toggle(on, quiet){\n    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt(\"No calculator for this one. The numbers are chosen so that you can do it without.\", \"warn\"); return; }\n"),
    ('    if(saved === "1") toggle(true, true);\n', '    void saved; $("calcBtn").hidden = true;\n'),
    ("  return { build, toggle, paint, allowed,", "  return { build, toggle, paint, play, allowed, sync, atLevel,"),
    ('"calc:" + (!Calc.allowed ? "off"', '"calc:" + (!Calc.allowed || lowL(Q.levelKey) ? "off"'),
  ],
}
def part(name):
    if name == "g_pad.js":                      # a grid with points to drag: the functions family's
        s = open(os.path.join(FQ, "parts", "g2_answers.js"), encoding="utf-8").read(); a, b = "/* ---------- pad ----------", "/* ---------- a graph to slide:"
        if s.count(a) != 1 or s.count(b) != 1: sys.exit("build.py: the pad in tools/functions-quiz/parts/g2_answers.js has moved")
        return "const f1q = v => v.toFixed(1), gridF = (plane, layers, inner) => { const g = planeGeo(plane); return planeSVG(plane, (layers || []).map(f => f(g)).join(\"\") + (inner || \"\")); }, PTH = p => `(${vs(p[0])}, ${vs(p[1])})`;\n" + s[s.index(a):s.index(b)]
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        if name == "p2_answers.js":             # the form comes from the non-linear family
            f = open(os.path.join(NQ, "parts", "f2_answers.js"), encoding="utf-8").read()
            a, b = "/* a form. rows:", "/* ---------- a graph to make ----------"
            if f.count(a) != 1 or f.count(b) != 1: sys.exit("build.py: the form in tools/nonlinear-quiz/parts/f2_answers.js has moved")
            f = f[f.index(a):f.index(b)]; w = '" long" : ""'
            if f.count(w) != 1: sys.exit("build.py: the form's long rows have changed")
            t = "? 18 : 26);"
            if f.count(t) != 1: sys.exit("build.py: where the form's choices go under each other has changed")
            f = f.replace(t, "? 15 : 26);")
            t = "!!(r && r.field) &&"
            if f.count(t) != 1: sys.exit("build.py: the form's short names have changed")
            f = f.replace(t, "!!(r && r.field) && !r.full &&")      # a row of numbers keeps a line of its own
            s += "\n" + f.replace(w, '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""')     # long choices side by side: a little smaller on a narrow card
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
R3 = ["g_pad.js", "p3_rates.js"]              # what the rates papers share; g_pad.js is the functions family's grid to drag on
SCOPES = {"cs": (["hm"], ["q_cs.js"]), "rp": (["wb"], ["q_rp.js"]), "ru": (["cy"], R3 + ["q_ru.js"]), "br": (["iw"], R3 + ["q_br.js"]), "dt": (["iw"], R3 + ["q_dt.js"]),
          "mix": (["hm", "wb", "cy", "iw"], R3 + ["q_cs.js", "q_rp.js", "q_ru.js", "q_br.js", "q_dt.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("RRQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(FRQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("comparing-and-simplifying-ratios", "cs", "comparing-and-simplifying-ratios", "Comparing and Simplifying Ratios", "Comparing and Simplifying",
   "Ten questions, Sweet to Spicy: write a ratio in the order of the words, how many times as much, colour boxes to make a ratio, ratios that are the same, simplest form with whole numbers, decimals and fractions, different units, a part of what, and which mix is stronger."),
  ("stacked-bar-ratio", "rp", "stacked-bar-ratio", "Ratio Problems", "Ratio Problems",
   "Ten questions, Sweet to Spicy: drag an amount to the boxes it goes with, find what one box is worth, share an amount in a ratio, start from one part or from the difference, mixes and what runs out first, a ratio that changes, and scales on plans and maps."),
  ("rates-and-their-units", "ru", "rates-and-their-units", "Rates and Their Units", "Rates and Units",
   "Ten questions, Sweet to Spicy: is it a ratio or a rate, what goes with 1, how a rate is written, using a rate along a double number line and across it, a pair that doesn’t belong, and the same rate in different units, with km/h and m/s from Medium."),
  ("best-buys-speed-and-other-rates", "br", "best-buys-speed-and-other-rates", "Best Buys, Speed and Other Rates", "Best Buys and Speed",
   "Ten questions, Sweet to Spicy: the better buy by the cost of 100 g or by what $1 buys, a distance, a time or a speed, who is faster, hours and minutes, rates people use such as fuel and heartbeats, average speed there and back, and stories that aren’t rates at all."),
  ("distance-time-graphs", "dt", "distance-time-graphs", "Distance–Time Graphs", "Distance–Time Graphs",
   "Ten questions, Sweet to Spicy: read a distance–time graph, find the stop and the speed of each part, match graphs with stories, two people on one graph, average speed for the whole trip, and from Medium draw a graph by dragging its points."),
  ("ratios-and-rates-mixed", "mix", "ratios-and-rates-mixed", "Ratios and Rates Mixed", "Ratios and Rates",
   "Ten questions from the whole topic, Sweet to Spicy: four on ratios (comparing, simplifying and sharing) and six on rates (units, best buys, speed and distance–time graphs)."),
]
only = [s for s in os.environ.get("RRQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "rrq/quiz.css"), ("lrq/quiz-", "rrq/quiz-"), ("window.LRQ", "window.RRQ"), ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ''), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<rect x="6" y="9" width="12" height="14" rx="2.500" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/><rect x="20" y="9" width="12" height="14" rx="2.500" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2"/><rect x="6" y="29" width="12" height="14" rx="2.500" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/><rect x="20" y="29" width="12" height="14" rx="2.500" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/><rect x="34" y="29" width="12" height="14" rx="2.500" fill="#fca5a5" stroke="#b91c1c" stroke-width="2"/>')]:
    if shell.count(a) != 1: sys.exit(f"build.py: the page shell has changed: {a[:60]!r} × {shell.count(a)}")
    shell = shell.replace(a, b)
for slug, scope, tool, title, short, desc in PAGES:
    if only and scope not in only: continue
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@TOOL@", tool).replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h); assert not left, left
    p = os.path.join(OUT, slug + ".html"); old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built", ", ".join(f"quiz-{s}.js {len(j)}" for s, j in JS.items()), "quiz.css", len(css))
