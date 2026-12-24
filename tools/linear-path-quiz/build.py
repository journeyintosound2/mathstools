#!/usr/bin/env python3
"""Build the five Linear Path student quizzes and the banks of the three worksheet creators (Stage 5 Path, MA5-LIN-P-01).

    python3 tools/linear-path-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . equations-of-lines
    python3 tools/worksheet-frame/rebuild.py . shapes-on-the-plane
    python3 tools/worksheet-frame/rebuild.py . moves-and-symmetry        (FROM THE REPO ROOT, one at a time)
    node tools/build-links.mjs --page <each page>

The teaching tools One Triangle, Three Questions, Any Point, Any Form, Is It Really? and Slide, Flip, Turn give the pictures, many of the
numbers and the model beside the question: engines.py cuts them from their tool-shell sources (and tools/relate). A fix in a tool reaches
the quizzes and the worksheets the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), the form (a choice and its reason) is the non-linear
family's, and the grid with something to move on it is the functions family's: this file reads them and changes the few lines in PATCH,
each checked. What is new here is in parts/: points, formulas and pictures (p1), the new kinds of answer (p2: an equation in any form, an
exact root, a flag to put where it lands, a mirror to drag, the fewest checks), the questions (q_*), the papers and the words (z_*).

Each page loads lpq/quiz-<scope>.js (fp, fm, sp, ms, mix) and the shared lpq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_eol_core.js, _sop_core.js and _mas_core.js.
Environment: LPQ_OUT (another folder), LPQ_ONLY (fp,fm …), LPQ_NOWS (leave the worksheets alone).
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
OUT = os.environ.get("LPQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "linear-path")
ENGD = os.path.join(OUT, "lpq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const OTE = ENG.ot, AF = ENG.af, IR = ENG.ir, SF = ENG.sf;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__LPQ_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation, like y = 2x + 1.", pad:"Move something on the grid first."')],
  "c4_items.js": [('pic:o.pic || "", steps:[step],', 'pic:o.pic || "", pic2:o.pic2 || null, steps:[step],'), ("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});")],
  "c6_paper.js": [("window.__LRQ_DEBUG__", "window.__LPQ_DEBUG__")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', 'const DROPS = new Set(["pred", "live", "look", "guess", "eye", "choose", "swap", "try", "which"]);'),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */\n  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "pad") return markPad(it, s);\n  if(s.t === "ev") return markEv(it, s);\n  if(s.t === "eqn") return markEqn(it, s);\n  if(false){\n'),
    ("  if(empty(raw)) return { invalid:PARSE_MSG.empty };\n  const r = readNum(raw);", "  if(empty(raw)) return { invalid:PARSE_MSG.empty };\n  if(f.root) return markRoot(f, raw);\n  const r = readNum(raw);"),
    ("    /* two answers in either order */\n", "    /* another full set of answers: the two points taken the other way round */\n    (s.alts || []).forEach(FS => { const r = FS.map((f, i) => markNum(f, s.vals[i])); if(r.filter(z => z.ok).length > res.filter(z => z.ok).length) res = r; });\n    /* two answers in either order */\n"),
    ("    const why = (res.find(r => r.why) || {}).why, half", "    const why = !ok && s.say && s.say(s.vals.map(v => { const z = readNum(v); return z.err ? NaN : z.x; })) || (res.find(r => r.why) || {}).why, half"),
  ],
  "c9_card.js": [
    # a picture can have a second state: what it looks like once the question is settled
    ('${it.pic ? " withPic" : ""}', '${picNow(it) ? " withPic" : ""}'),
    ('  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;', '  if(picNow(it)) h += `<div class="qPic">${picNow(it)}</div>`;'),
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .845 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "pad") return padHTML(s);\n  if(s.t === "ev") return evHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n'),
    ('return `<div class="plotQ${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, {', 'return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, {'),
    ('Use the arrow keys and Enter to place a point." }), `<g id="plotG">', 'Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">'),
    ('<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>', '${eqnKeys(s)}'),
    ('const nf = s.fields.some(f => f.frac) && !lock;', 'const nf = s.fields.some(f => f.frac) && !lock, rk = lock ? "" : numKeys(s);'),
    ('like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");', 'like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "") + rk;'),
    ("f.frac || f.ans < 0 || f.neg ? 'inputmode=\"text\"'", "f.frac || f.root || f.ans < 0 || f.neg ? 'inputmode=\"text\"'"),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(s.t === "pad" && !isDone(s)) bindPad(s);\n  if(s.t === "ev" && !isDone(s)) bindEv(s);\n  if((s.t === "eqn" || s.t === "num") && !isDone(s)) bindKeys(s);\n'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "pad" ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    ('inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });', 'inp.addEventListener("input", () => { if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });'),
  ],
  "c10_end.js": [("mmt.linearQuiz.calc", "mmt.linearPathQuiz.calc"), ("window.__LRQ__ = {", "window.__LPQ__ = {"), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "formsOfT, readRoot, ")],
}
def cut(path, a, b, n=1):
    f = open(path, encoding="utf-8").read()
    if f.count(a) != 1 or f.count(b) != 1: sys.exit(f"build.py: {os.path.relpath(path, ROOT)} has moved: {a[:40]!r} or {b[:40]!r}")
    return f[f.index(a):f.index(b)]
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        if name == "p2_answers.js":
            f = cut(os.path.join(NQ, "parts", "f2_answers.js"), "/* a form. rows:", "/* ---------- a graph to make ----------"); w = '" long" : ""'      # the form: the non-linear family's
            if f.count(w) != 1: sys.exit("build.py: the form's long rows have changed")
            g = cut(os.path.join(FQ, "parts", "g2_answers.js"), "/* ---------- pad ----------", "/* ---------- a graph to slide:"); b = "s.btns(s.st)"                 # the grid with something to move: the functions family's
            if g.count(b) != 1: sys.exit("build.py: the moving grid's buttons have changed")
            s = f.replace(w, '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""') + "\n" + g.replace(b, "s.btns(s.st, s)") + "\n" + s
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"fp": (["ot"], ["q_fp.js"]), "fm": (["af"], ["q_fm.js"]), "sp": (["ir", "af"], ["q_sp.js"]), "ms": (["sf"], ["q_ms.js"]), "mix": (["ot", "af", "ir", "sf"], ["q_fp.js", "q_fm.js", "q_sp.js", "q_ms.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("LPQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]; fx = open(os.path.join(FQ, "extra.css"), encoding="utf-8").read()
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, fx, rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("formulas-on-the-plane", "fp", "linear-path-formulas", "Formulas on the Plane", "Formulas",
   "Ten questions on the gradient, midpoint and distance formulas, Sweet to Spicy: put the numbers in, keep the points in order, work with negative coordinates, give exact lengths with a square root, and see where each formula comes from."),
  ("any-form", "fm", "linear-path-any-form", "Equations of Lines: Any Form", "Any Form",
   "Ten questions on the equation of a line, Sweet to Spicy: from any point and a gradient, from two points, in point-gradient form and general form, both intercepts, and drawing the line from whichever form you are given. Any right equation is accepted."),
  ("shapes-and-proofs", "sp", "linear-path-shapes-and-proofs", "Shapes and Proofs on the Plane", "Shapes and Proofs",
   "Ten questions on proving things with coordinates, Sweet to Spicy: parallel or perpendicular and why, what a shape really is, the fewest checks that prove it, a missing corner, three points in line, and places that are equally far from two others."),
  ("moves-and-symmetry", "ms", "linear-path-moves-and-symmetry", "Moves and Symmetry", "Moves and Symmetry",
   "Ten questions on slides, flips, turns and symmetry, Sweet to Spicy: put the image where it lands, find P' from its rule, name the move, work backwards, and find the symmetry of shapes and graphs."),
  ("mixed", "mix", "linear-path-mixed", "Linear Path: Mixed", "Linear Path, Mixed",
   "Ten questions mixing formulas, equations of lines, proofs and moves, Sweet to Spicy, with some that need two ideas at once: a line that is moved, a circle on its diameter, an area from exact lengths, find the mirror."),
]
only = [s for s in os.environ.get("LPQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "lpq/quiz.css"), ("lrq/quiz-", "lpq/quiz-"), ("window.LRQ", "window.LPQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M10 42L56 14" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/><path d="M21 6L45 46" fill="none" stroke="#6d28d9" stroke-width="3" stroke-linecap="round"/><path d="M38 24.700l3.400 5.800-5.700 3.400" fill="none" stroke="#c2410c" stroke-width="2.200"/>')]:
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
