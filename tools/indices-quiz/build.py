#!/usr/bin/env python3
"""Build the Stage 4 Indices student quizzes and the worksheet bank (MA4-IND-C-01).

    python3 tools/indices-quiz/build.py                    (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . powers-and-prime-factors roots-and-index-laws        (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

Five teaching tools give the model beside the question: What Is the Little Number Doing?, What Is It Made Of?, How Long Is the Edge?,
Index Laws with Numbers and The Powers Ladder with Numbers. engines.py cuts them from their sources. A fix in a tool reaches the quizzes and the worksheet the next time this runs.

THE CARD, THE MARKING AND THE PAGE are the linear family's (tools/linear-quiz/parts) with the lines that the equations family changes
(PATCH in tools/equations-quiz/build.py), and what the papers share (p1, p2) is the equations family's too: this file reads them and
changes the few lines in PATCH2, each checked. What is new here is in parts/: powers as they are written and read, factor trees to build
on the screen (p4), a times table chart to mark (p5), the questions (q_*), the papers and the words (z_*).

THE MATHS BOX is shared: tools/quiz-frame/mathbox (README there). The calculator is the site's MMT-100AU (calculator/index.html?embed=1),
docked, from Medium, on the few questions that need it.

Each page loads ixq/quiz-<scope>.js (pw, pf, rt, il, mix) and the shared ixq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_ppf_core.js and _ril_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from engines import engines
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ, EQQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("equations-quiz")
OUT = os.environ.get("IXQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "number", "powers-and-roots")
ENGD = os.path.join(OUT, "ixq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
def swap(name, s, L):
    for a, b in L:
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

# the equations family's changes to the linear family's card, and its way of putting the parts together
_b = open(os.path.join(EQQ, "build.py"), encoding="utf-8").read()
_g = {"os": os, "re": re, "sys": sys, "HERE": EQQ, "ROOT": ROOT, "T_": T_, "LQ": LQ, "NQ": NQ}
exec(compile(_b[_b.index("PATCH = {"):_b.index("COMMON = [")], "tools/equations-quiz/build.py", "exec"), _g)
PATCH2 = {
  "c1_hook.js": [], "c2_engine.js": [("const IT = ENG.it, KL = ENG.kl, WE = ENG.we, TWB = ENG.tw;", "const LND = ENG.ln, MOF = ENG.mo, HLD = ENG.hl, ILD = ENG.il, PLD = ENG.pl;"), ("window.__EQQ_DEBUG__", "window.__IXQ_DEBUG__")],
  "c6_paper.js": [("window.__EQQ_DEBUG__", "window.__IXQ_DEBUG__")],
  # the picture's own words end without a full stop: join the answer's reason on properly
  "c7_model.js": [("s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/, (m, a, c) => upX(c))}`;",
    "s.ask.why[s.ask.ok]) tip = joinTip(tip, E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right|That’s right)(?:, that is right)?[:.]\\s*(.)/, (m, a, c) => upX(c)));"),
    ("function wordsOf(s){", "function joinTip(a, b){ const t = plainT(a).trim(); const u = plainT(b).trim(); return !t ? b : /\\d\\.$/.test(t) && /^\\d/.test(u) ? `${String(a).trim().replace(/\\.(<\\/\\w+>)*$/, '$1;')} ${b}` : /[.?!…]$/.test(t) ? `${a} ${b}` : /^\\d+\\.\\s/.test(u) ? `${a}, which is ${b}` : /^\\d/.test(u) ? `${a}, then ${b}` : `${a}. ${b}`; }\nfunction wordsOf(s){"),
    ("function renderHint(){", "if(window.__IXQ_DEBUG__) window.__IXQ_WORDS__ = () => E ? E.ST.map((s, i) => i ? plainT(stepHTML(i, limitStep(), true)) : \"\").filter(Boolean) : [];\nfunction renderHint(){")],
  "c10_end.js": [('"²":"sq" };', '"²":"sq", "^":"pow" };'), ('replace(/=/g, " =");', 'replace(/\\^/g, " xʸ ").replace(/=/g, " =");'), ("mmt.equationsQuiz.calc", "mmt.indicesQuiz.calc"), ("window.__EQQ__ = {", "window.__IXQ__ = {"), ('typeof bestW === "undefined" ? null :', "true ? null :")],
  "p1_base.js": [('{ ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };', '{ ok:false, marks:one.map((r, i) => !!(c && c.marks && c.marks[i])), fix:`${c ? (c.say || c) + " " : ""}${s.why()}` };'),
    ("const FX = KL || IT || WE || ENG.eq,", "const FX = ENG.eq,"),
    ('const VIEW = { it:"Is It True?", kl:"Keep It Level", we:"What’s the Equation?", tw:"Two Ways Back" };', 'const VIEW = { ln:"What Is the Little Number Doing?", mo:"What Is It Made Of?", hl:"How Long Is the Edge?", il:"Index Laws with Numbers", pl:"The Powers Ladder" };')],
  "p2_answers.js": [('if(s.mode === "bar") return brHTML(it, s); return s.mode === "ord"', 'if(s.mode === "tree") return trHTML(it, s); if(s.mode === "chart") return chHTML(it, s); return s.mode === "ord"'), ('if(s.mode === "bar") return bindBr(it, s);\n', 'if(s.mode === "tree") return bindTr(it, s); if(s.mode === "chart") return bindCh(it, s);\n'), ('if(s.mode === "bar") return markBr(it, s);\n', 'if(s.mode === "tree") return markTr(it, s); if(s.mode === "chart") return markCh(it, s);\n')],
  # × is a sign here, not a letter: x types it
  "x_mathbox.js": [('      if(c !== " or " && /[a-zA-Z]/.test(c)){ if(!L.includes(c)){', '      if(/^x$/i.test(c) && (E.o.also || "").includes("×")) c = "×";\n      if(c !== " or " && /[a-zA-Z]/.test(c)){ if(!L.includes(c)){')],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    return swap(name, _g["part"](name), PATCH2.get(name, []))

COMMON = ["p0_head.js", "x_mathbox.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_powers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"pw": (["eq", "ln"], ["q_pw.js"]), "pf": (["eq", "mo"], ["p4_tree.js", "q_pf.js"]), "rt": (["eq", "hl"], ["p5_chart.js", "q_rt.js"]), "il": (["eq", "il", "pl"], ["q_il.js"]),
  "mix": (["eq", "ln", "mo", "hl", "il", "pl"], ["q_pw.js", "p4_tree.js", "q_pf.js", "p5_chart.js", "q_rt.js", "q_il.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("IXQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(FRQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(T_("quiz-frame"), "mathbox", "mathbox.css"), encoding="utf-8").read(), open(os.path.join(EQQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("powers-and-index-notation", "pw", "powers-and-index-notation", "Powers and Index Notation", "Powers",
   "Ten questions, Sweet to Spicy: what the little number counts, base and index, writing a product as a power and back again, squares and cubes, powers of 10, which power is larger, missing numbers, and powers in the order of operations."),
  ("divisibility-and-prime-factors", "pf", "divisibility-and-prime-factors", "Divisibility and Prime Factors", "Prime Factors",
   "Ten questions, Sweet to Spicy: does it go in, and how do you know without dividing, prime or composite, factor trees built on the screen, prime factors in index form, reading a number from its prime factors, and square and cube numbers."),
  ("square-roots-and-cube-roots", "rt", "square-roots-and-cube-roots", "Square Roots and Cube Roots", "Roots",
   "Ten questions, Sweet to Spicy: what a square root and a cube root ask, which two whole numbers a root is between, marking it on a times table chart, exact or about, a square cut into parts, and how far the root sign goes."),
  ("index-laws-with-numbers", "il", "index-laws-with-numbers", "Index Laws with Numbers", "Index Laws",
   "Ten questions, Sweet to Spicy, with numbers and no letters: multiply, divide and raise powers with the same base, why an index of 0 makes 1, missing indices, and which powers can’t be joined."),
  ("indices-mixed", "mix", "indices-mixed", "Indices: Mixed", "Indices: Mixed",
   "Ten questions from the whole Stage 4 topic, Sweet to Spicy: three on powers, two on prime factors, three on roots and two on the index laws."),
]
only = [s for s in os.environ.get("IXQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<g fill="none" stroke-width="2.400"><circle cx="14" cy="25" r="11.500" stroke="#c2410c"/><circle cx="37" cy="25" r="11.500" stroke="#c2410c"/></g><g fill="#6d28d9"><circle cx="10" cy="25" r="2.700"/><circle cx="18" cy="25" r="2.700"/><circle cx="33" cy="25" r="2.700"/><circle cx="41" cy="25" r="2.700"/></g><path d="M54 13V25M48 19H60" stroke="#0f766e" stroke-width="3" stroke-linecap="round" transform="rotate(45 54 19)"/>'
for a, b in [("lrq/quiz.css", "ixq/quiz.css"), ("lrq/quiz-", "ixq/quiz-"), ("window.LRQ", "window.IXQ"), ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ""), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICON)]:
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
