#!/usr/bin/env python3
"""Build the five Polynomials student quizzes and the banks of the two worksheet creators (Stage 5 Path, MA5-POL-P-01).

    python3 tools/polynomials-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . polynomials-operations-and-division polynomials-factors-and-graphs     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tools Any Number for Ten, What's Left Over? and Cross, Touch, Bend give the pictures, many of the questions and wrong answers,
and the model beside the question: engines.py cuts them from their tool-shell sources (and tools/relate, and the grapher's maths). A fix in
a tool reaches the quizzes and the worksheets the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), and the form (a choice and its reason) is the
non-linear family's: this file reads them and changes the few lines in PATCH, each checked. What is new here is in parts/: polynomials and
their graphs on a card (p1), five kinds of answer (p2: a polynomial to type, a list of zeroes, a grid or a long division to fill in, a row
of signs, a sketch made by choosing), the questions (q_*), the papers and the words (z_*). A sketch is worth three marks, one for each
feature: `it.worth` and `it.got`, added up in scores().

Each page loads plq/quiz-<scope>.js (po, dv, fz, gr, mix) and the shared plq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_pod_core.js and _pfg_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from engines import engines
LQ = os.path.join(ROOT, "tools", "linear-quiz")
NQ = os.path.join(ROOT, "tools", "nonlinear-quiz")
FQ = os.path.join(ROOT, "tools", "functions-quiz")
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
OUT = os.environ.get("PLQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "polynomials")
ENGD = os.path.join(OUT, "plq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const AN = ENG.an, WL = ENG.wl, CB = ENG.cb;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__PLQ_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation."')],
  "c4_items.js": [("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});"), ("start:o.start || null,", "start:o.start || null, land:o.land || null,")],
  "c6_paper.js": [("shuffle(PLANS_Q[k][level])", 'shuffle(PLANS_Q[k][level].filter(f => typeof fzCount !== "function" || f !== fzCount))'),   # the mixed paper counts zeroes with b² − 4ac instead
    ("window.__LRQ_DEBUG__", "window.__PLQ_DEBUG__")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', 'const DROPS = new Set(["live"]);'),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */\n  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
    ("  if(it.settled) E.ST.forEach(s => { if(s.ask", '  if(it.settled || it.stop === "last") E.ST.forEach(s => { if(s.ask'),
    ('replace(/^(Yes|Right)[:.]\\s*(.)/', 'replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/'),
    ("const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;", "const atIx = id => E && Number.isInteger(E.IDX[id]) ? E.IDX[id] : null;      // a step that was left out has no whole number\nconst startIdx = it => it && it.start && atIx(it.start) || 1;"),
    ("const i = E.IDX[MQ.stop]; return i == null", "const i = atIx(MQ.stop); return i == null"),
    # another one (stop:"last") plays to its end: every step of it is there before the check
    ("const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };", 'const hasHelp = it => { if(E && it.stop === "last") return lastStepM() > startIdx(it); const i = atIx(it.stop); return i != null && i > startIdx(it); };'),
    ("i >= lim && !MQ.settled && lastStepM() > 1", 'i >= lim && !MQ.settled && MQ.stop !== "last" && lastStepM() > 1'),
    ("const locked = k >= lim && !MQ.settled && !MS.tw;", 'const locked = k >= lim && !MQ.settled && !MS.tw && MQ.stop !== "last";'),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "poly") return markPoly(it, s);\n  if(s.t === "list") return markList(it, s);\n  if(s.t === "grid") return markGrid(it, s);\n  if(s.t === "strip") return markStrip(it, s);\n  if(s.t === "sk") return markSk(it, s);\n  if(false){\n'),
  ],
  "c9_card.js": [
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .8 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n  if(s.t === "grid") return gridHTML(it, s);\n  if(s.t === "strip") return stripHTML(it, s);\n  if(s.t === "sk") return skHTML(it, s);\n'),
    ('return `<div class="plotQ${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, {', 'return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, {'),
    ('Use the arrow keys and Enter to place a point." }), `<g id="plotG">', 'Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">'),
    ('  if(s.t === "eqn") return `<div class="eqLine eqnL">${s.lab ? `<span class="ansW">${s.lab}</span>` : ""}${box(0)}</div>` + (lock ? "" : `<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`);\n', '  if(isTyped(s)) return typedHTML(s, box);\n'),
    ('  const box = i => { const f = s.t === "eqn" ? { w:"eqnI" }', '  const box = i => { const f = isTyped(s) ? { w:"eqnI" }'),
    ('${s.t === "eqn" ? \'inputmode="text" autocapitalize="none"\'', '${isTyped(s) ? \'inputmode="text" autocapitalize="none"\''),
    ('aria-label="${s.t === "eqn" ? "Your equation" : esc(f.al || "Your answer")}"', 'aria-label="${s.t === "list" ? "Your numbers" : s.t === "poly" ? "Your polynomial" : esc(f.al || "Your answer")}"'),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(isTyped(s) && !isDone(s)) bindKeys(s);\n  if(s.t === "grid") bindGrid(s);\n  if(s.t === "strip" && !isDone(s)) bindStrip(s);\n  if(s.t === "sk" && !isDone(s)) bindSk(s);\n'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "sk" ? " isPlot" : ""}${s.t === "sk" ? " isSk" : ""}${s.t === "form" ? " isForm" : ""}${s.t === "grid" || s.t === "strip" ? " isGrid" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    ('inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });', 'inp.addEventListener("input", () => { if(isTyped(s) || s.t === "grid") tidyIn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });'),
    # after a wrong answer the model stops on the step that has the answer, not on the extra ones after it
    ("function settle(it, ok){\n", '/* a message that the explanation says again is said once */\nfunction once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\\.$/, ""); return m && w.includes(m) ? w : t; }\nconst EXTRA = new Set(["chk", "chkk", "swap", "carry", "drop", "ends", "zero", "uno", "gen", "why", "deg", "max"]);\nfunction landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }\nfunction settle(it, ok){\n'),
    ("  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }", "  if(it.after){ MS.step = landM(it); MS.pr = 1; }"),
    ("  else { MS.step = lastStepM(); MS.pr = reduceMotion", "  else { MS.step = landM(it); MS.pr = reduceMotion"),
    ('  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");', '  setPrompt(`<b>${it.worth > 1 && it.got ? `${it.got} of ${it.worth} marks.` : "Not quite."}</b> ${NB(once(s.fixText, s.why()))}`, "bad");'),
    ('if(s.first === null){ s.first = res.ok; settle(it, res.ok); if(res.ok) confetti(1); }', 'if(s.first === null){ s.first = res.ok; it.got = res.got != null ? res.got : res.ok ? it.worth || 1 : 0; it.by = res.by || null; settle(it, res.ok); if(res.ok) confetti(1); }'),
  ],
  "c10_end.js": [
    ("mmt.linearQuiz.calc", "mmt.polynomialsQuiz.calc"), ("window.__LRQ__ = {", "window.__PLQ__ = {"), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "GRM, PG, readPolyQ, readList, markPolyF, worthOf, "),
    ("score = counted.filter(x => x.correct).length;", "score = counted.reduce((n, x) => n + (x.settled && x.got || 0), 0);"),
    ("window.MMTSubmit.total() : Q.items.length, cats = {};", "window.MMTSubmit.total() : worthOf(Q.items), cats = {};"),
    ("counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));", "/* a sketch counts under each of its features */\n  const addC = (c, ok) => { cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(ok) cats[c][0]++; };\n  counted.forEach(it => it.steps.forEach(s => { if(s.t === \"sk\") (it.by || (s.giveZ ? [] : [[\"gr-skz\"]]).concat([[\"gr-skk\"], [\"gr-ske\"]])).forEach(z => addC(z[0], z[1])); else addC(s.cat, s.first === true); }));"),
    ("progress: () => ({ attempted:Q.items.filter(x => x.settled).length, correct:Q.items.filter(x => x.correct).length, quizLength:QUIZ_N }),", "unit:\"mark\",\n    progress: () => ({ attempted:worthOf(Q.items.filter(x => x.settled)), correct:Q.items.reduce((n, x) => n + (x.settled && x.got || 0), 0), quizLength:Q.items.length ? worthOf(Q.items) : QUIZ_N }),"),
  ],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        if name == "p2_answers.js":             # the form comes from the non-linear family
            f = open(os.path.join(NQ, "parts", "f2_answers.js"), encoding="utf-8").read()
            a, b = "/* a form. rows:", "/* ---------- a graph to make ----------"
            if f.count(a) != 1 or f.count(b) != 1: sys.exit("build.py: the form in tools/nonlinear-quiz/parts/f2_answers.js has moved")
            f = f[f.index(a):f.index(b)]; w = '" long" : ""'
            if f.count(w) != 1: sys.exit("build.py: the form's long rows have changed")
            s += "\n" + f.replace(w, '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""')     # long choices side by side: a little smaller on a narrow card
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"po": (["an"], ["q_po.js"]), "dv": (["wl"], ["q_dv.js"]), "fz": (["wl"], ["q_fz.js"]), "gr": (["cb"], ["q_gr.js"]), "mix": (["an", "wl", "cb"], ["q_po.js", "q_dv.js", "q_fz.js", "q_gr.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("PLQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("parts-and-operations", "po", "polynomials-parts-and-operations", "Polynomials: Parts and Operations", "Parts and Operations",
   "Ten questions on polynomials, Sweet to Spicy: is it a polynomial, degree, leading term, coefficients, constant term and monic, find P(3), add, take away and multiply."),
  ("division", "dv", "polynomials-division", "Polynomials: Division", "Division",
   "Ten questions on dividing polynomials, Sweet to Spicy: dividend, divisor, quotient and remainder, fill in the grid or set out long division, and write P(x) = D(x)Q(x) + R(x)."),
  ("factors-and-zeroes", "fz", "polynomials-factors-and-zeroes", "Polynomials: Factors and Zeroes", "Factors and Zeroes",
   "Ten questions on the remainder and factor theorems, Sweet to Spicy: find a remainder without dividing, test for factors, find an unknown coefficient, factorise a cubic, solve P(x) = 0 and count the zeroes."),
  ("polynomial-graphs", "gr", "polynomials-graphs", "Polynomials: Graphs", "Polynomial Graphs",
   "Ten questions on graphs of polynomials, Sweet to Spicy: zeroes and signs from the factors, crosses, touches or bends, the two ends, make a sketch, and which zeroes move in -P(x), P(-x), P(x) + c and kP(x)."),
  ("mixed", "mix", "polynomials-mixed", "Polynomials: Mixed", "Polynomials, Mixed",
   "Ten questions mixing operations, division, factors, zeroes and graphs of polynomials, with earlier topics joined in: area, volume, powers of 11 and where two graphs meet, Sweet to Spicy."),
]
only = [s for s in os.environ.get("PLQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "plq/quiz.css"), ("lrq/quiz-", "plq/quiz-"), ("window.LRQ", "window.PLQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M8 40C14 -6 22 2 28 20S44 44 56 6" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/><path d="M6 24H60" fill="none" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="24" r="3.4" fill="#6d28d9"/><circle cx="29.500" cy="24" r="3.4" fill="#6d28d9"/><circle cx="50" cy="24" r="3.4" fill="#6d28d9"/>')]:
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
