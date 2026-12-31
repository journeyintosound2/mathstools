#!/usr/bin/env python3
"""Build two student quizzes: Visual Patterns (MA4-LIN-C-01) and Order of Operations: Say What You See (MA3-MR-02, MA4-INT-C-01).

    python3 tools/see-it-quiz/build.py                    (from the repo root, or anywhere)
    node tools/build-links.mjs --page <each page>

Both teaching tools are older pages with their own drawing code, so the quizzes take their maths and their pictures from the tools and
draw the model themselves (parts/e_vp.js, parts/e_oo.js):
  Visual Patterns       the whole of interactive-tools/stage-4/algebra/visual-patterns/patterns.js (the 57 patterns, the ways of seeing
                        them, the colours and the drawing). parts/p3_ways.js says each way of seeing in numbers.
  Order of Operations   the engine (var OO …) and the question makers (const GEN …) of
                        interactive-tools/stage-4/number/order-of-operations-in-words/index.html
A fix in either of them arrives the next time this runs. If a part has moved, the build stops and says so.

THE CARD, THE MARKING AND THE PAGE are the linear family's (tools/linear-quiz/parts) with the lines that the equations family changes
(PATCH in tools/equations-quiz/build.py) and the few in PATCH2, each checked. Answers that are made on a picture (a figure built on a
grid, pieces to click, a number sentence to write) are in parts/p4_make.js.

Each page loads its own <slug>-quiz/quiz.js and quiz.css. SIQ_ONLY=vp builds only that one.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.dont_write_bytecode = True
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ, EQQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("equations-quiz")
sys.path.insert(0, T_("indices-quiz"))
import importlib.util
_s = importlib.util.spec_from_file_location("indices_engines", os.path.join(T_("indices-quiz"), "engines.py")); IE = importlib.util.module_from_spec(_s); _s.loader.exec_module(IE)
OUT = os.environ.get("SIQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4")
rd = lambda *p: open(os.path.join(*p), encoding="utf-8").read()
def swap(name, s, L):
    for a, b in L:
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s
def cut(s, a, b, what):
    """from a up to b (b is not taken)"""
    if s.count(a) != 1: sys.exit(f"build.py: {what} has moved: {a[:60]!r} × {s.count(a)}")
    i = s.index(a); j = s.find(b, i + len(a))
    if j < 0: sys.exit(f"build.py: the end of {what} has moved: {b[:60]!r}")
    return s[i:j]

# ---------- what comes from the teaching tools ----------
def patterns():
    s = rd(ROOT, "interactive-tools", "stage-4", "algebra", "visual-patterns", "patterns.js")
    for n in ["PATTERNS", "figure", "countOf", "sizeOf", "slope", "intercept", "boxOf", "elCentre", "drawEl", "paintEl"]:
        if not re.search(r"window\.MMT_VP = \{[^}]*\b" + n + r"\b", s): sys.exit(f"build.py: patterns.js has lost {n}")
    return "const VP = (function(window){\n" + s + "\nreturn window.MMT_VP;\n})({});\n"
def orderof():
    h = rd(ROOT, "interactive-tools", "stage-4", "number", "order-of-operations-in-words", "index.html")
    e = cut(h, "var OO = (function(){", 'if(typeof module !== "undefined")', "the engine of Order of Operations")
    for n in ["parse", "build", "val", "wordsPlain", "symText", "cueFor", "otherReading", "layout", "chainItems", "HUES", "SYMF", "WF", "fmt"]:
        if not re.search(r"\b" + n + r"\b", e[e.rindex("return {"):]): sys.exit(f"build.py: the Order of Operations engine has lost {n}")
    pre = ['  const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));', '  const X = "×", D = "÷", M = "−";']
    if any(z not in h for z in pre): sys.exit("build.py: the question makers of Order of Operations use other names now")
    g = "\n".join(pre) + "\n" + cut(h, "  const GEN = {\n", "\n  function hasNeg(n){", "the question makers of Order of Operations")
    for n in ["s3mul", "s3div", "chains", "ints"]:
        if n + ": [" not in g: sys.exit(f"build.py: GEN has lost {n}")
    return e.replace("var OO =", "const OO =") + "const GENO = (() => {\n" + g + "\n  return GEN;\n})();\n"

# ---------- the equations family's changes to the linear family's card ----------
_b = rd(EQQ, "build.py")
_g = {"os": os, "re": re, "sys": sys, "HERE": EQQ, "ROOT": ROOT, "T_": T_, "LQ": LQ, "NQ": NQ}
exec(compile(_b[_b.index("PATCH = {"):_b.index("COMMON = [")], "tools/equations-quiz/build.py", "exec"), _g)
MQ2 = [("  const S = E.S; S.set.tab = it.mq.tab;", "  const mq = it.settled && it.mq2 || it.mq, S = E.S; S.set.tab = mq.tab;"), ("  S.q = it.mq; S.R = E.derive(it.mq);", "  S.q = mq; S.R = E.derive(mq);")]
PATCH2 = {
  "c2_engine.js": [('const NB = t => NB0(String(t))', 'const NB = t => NB0(String(t)).replace(/\\b([Ff]igures?) (?=\\d)/g, "$1\\u00a0")'), ("const IT = ENG.it, KL = ENG.kl, WE = ENG.we, TWB = ENG.tw;", ""), ("window.__EQQ_DEBUG__", "window.__SIQ_DEBUG__")],
  # the model of another one of the same kind, then this question's own once it is checked
  "c4_items.js": [("mq:o.mq || null, stop:", 'mq:o.mq || null, mq2:o.mq2 || null, view2:o.view2 || "", stop:')],
  "c6_paper.js": [("window.__EQQ_DEBUG__", "window.__SIQ_DEBUG__"), ("function buildPaper(level){\n", "function buildPaper(level){\n  if(typeof usedP !== \"undefined\") usedP = new Set(); if(typeof usedO !== \"undefined\") usedO = new Set();\n")],
  "c7_model.js": MQ2 + [('it && it.mq ? (it.view || "The model") : "The model"', 'it && it.mq ? (it.after && !it.settled ? "The model" : it.settled && it.view2 || it.view || "The model") : "The model"')],
  "p2_answers.js": [('if(s.mode === "bar") return brHTML(it, s); return s.mode === "ord"', 'if(s.mode === "gr") return grHTML(it, s); if(s.mode === "pk") return pkHTML(it, s); return s.mode === "ord"'),
    ('if(s.mode === "scale") return scHTML(it, s); ', ""), ('  if(s.mode === "scale") return bindSc(it, s); if(s.mode === "bar") return bindBr(it, s);\n', '  if(s.mode === "gr") return bindGr(it, s); if(s.mode === "pk") return bindPk(it, s);\n'),
    (' if(s.mode === "scale") return markSc(it, s); if(s.mode === "bar") return markBr(it, s);\n', ' if(s.mode === "gr") return markGr(it, s); if(s.mode === "pk") return markPk(it, s);\n'),
    ('<div class="mnR" role="group"', '<div class="mnR${s.pics ? " pics" : ""}" role="group"')],
  "c8_marking.js": [('  if(s.t === "bd") return markBd(it, s);\n', '  if(s.t === "bd") return markBd(it, s);\n  if(s.t === "sen") return markSen(it, s);\n'), ('"Choose a graph first."', '"Choose a picture first."')],
  "c9_card.js": [('if(s.t === "bd") bindBd(it, s); }', 'if(s.t === "bd") bindBd(it, s); if(s.t === "sen") bindSen(it, s); }'), ('aria-label="Graph ${L}', 'aria-label="Picture ${L}'), ('  if(s.t === "bd") return bdHTML(it, s);\n', '  if(s.t === "bd") return bdHTML(it, s);\n  if(s.t === "sen") return senHTML(it, s);\n')],
  "c10_end.js": [("mmt.equationsQuiz.calc", "mmt.seeItQuiz.calc"), ("window.__EQQ__ = {", "window.__SIQ__ = { run:window.__SIQ_DEBUG__ ? c => eval(c) : null,"), ('topic:"algebra"', 'topic:CFG.scope === "oo" ? "number" : "algebra"'),
    # another one's picture would only be in the way at Spicy: that model waits for the check
    ("Q.items = buildPaper(k);", 'Q.items = buildPaper(k); if(k === "spicy") Q.items.forEach(z => { if(z.view2) z.after = true; });')],
  "p1_base.js": [("const FX = KL || IT || WE || ENG.eq,", "const FX = ENG.eq,"), ('const VIEW = { it:"Is It True?", kl:"Keep It Level", we:"What’s the Equation?", tw:"Two Ways Back" };', "const VIEW = {};"),
    ('{ ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };', '{ ok:false, marks:one.map((r, i) => !!(c && c.marks && c.marks[i])), fix:`${c ? (c.say || c) + " " : ""}${s.why()}` };')],
}
AREA_HEAD = None
def part(name):
    if name == "p0_tail": # the small helpers after the first lines of the head, from the area family's
        s = rd(T_("area-4-quiz"), "parts", "p0_head.js"); a = "const QUIZ_N = 10;"
        if s.count(a) != 1: sys.exit("build.py: the head of the area family has changed")
        return s[s.index(a):]
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    return swap(name, _g["part"](name), PATCH2.get(name, []))

COMMON = ["p0_head.js", "p0_tail", "x_mathbox.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
MIDDLE = {"vp": ["p3_ways.js", "e_vp.js", "p4_make.js", "q_vp.js"], "oo": ["p3_ways.js", "e_vp.js", "e_oo.js", "p4_make.js", "q_oo.js"]}
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]

def bundle(scope):
    src = "".join(part(p) for p in COMMON + MIDDLE[scope] + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + IE.engines(["eq"]) + patterns() + orderof())

nx = rd(NQ, "extra.css"); nx = nx[:nx.index("/* the rules of three towns")]
# the row that is written, and its keypad, come from the integers family
iq = [l for l in rd(T_("integers-quiz"), "extra.css").split("\n") if l.startswith((".rowQ{", ".wkP{", ".rwS{"))]
if len(iq) != 3: sys.exit("build.py: the keypad in tools/integers-quiz/extra.css has moved")
css = "\n".join([rd(DQA, "base.css"), rd(DQA, "quiz-extra.css"), rd(PYQ, "extra.css"), rd(LQ, "extra.css"), nx, rd(FQ, "extra.css"), rd(FRQ, "extra.css"), rd(T_("quiz-frame"), "mathbox", "mathbox.css"), rd(EQQ, "extra.css")] + iq + [rd(HERE, "extra.css")])
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("algebra", "visual-patterns", "vp", "visual-patterns", "Visual Patterns", "Visual Patterns",
   "Ten questions, Sweet to Spicy: build the next figure, find what is new, match a sum with a way of seeing it, describe figure 30, and write an expression for any figure. Any way of seeing it that works is right.",
   '<rect x="6" y="28" width="12" height="12" rx="2" fill="#c4b5fd" stroke="#5b21b6" stroke-width="2"/><rect x="20" y="28" width="12" height="12" rx="2" fill="#fdba74" stroke="#c2410c" stroke-width="2"/><rect x="6" y="14" width="12" height="12" rx="2" fill="#86efac" stroke="#15803d" stroke-width="2"/><rect x="34" y="28" width="12" height="12" rx="2" fill="#fdba74" stroke="#c2410c" stroke-width="2"/><rect x="6" y="1" width="12" height="11" rx="2" fill="#86efac" stroke="#15803d" stroke-width="2"/>'),
  ("number", "order-of-operations-in-words", "oo", "order-of-operations-in-words", "Order of Operations: Say What You See", "Order of Operations",
   "Ten questions, Sweet to Spicy: match pictures, words and number sentences, find the amounts first, stories, missing numbers, and who is right. Whole numbers first, then positive and negative numbers at Spicy.",
   ''.join(f'<rect x="{x}" y="{y}" width="10" height="10" rx="2" fill="#4ade80" stroke="#15803d" stroke-width="2"/>' for x, y in [(3, 8), (3, 20), (24, 2), (36, 2), (48, 2), (24, 14), (36, 14), (48, 14), (24, 26), (36, 26), (48, 26)])),
]
only = [s for s in os.environ.get("SIQ_ONLY", "").split(",") if s]
for folder, slug, scope, tool, title, short, desc, ico in PAGES:
    if only and scope not in only: continue
    js = bundle(scope); d = os.path.join(OUT, folder, slug + "-quiz"); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "quiz.js"), "w", encoding="utf-8").write(js); open(os.path.join(d, "quiz.css"), "w", encoding="utf-8").write(css)
    sh = rd(LQ, "shell.html")
    for a, b in [("lrq/quiz.css", f"{slug}-quiz/quiz.css"), ("lrq/quiz-@SCOPE@.js", f"{slug}-quiz/quiz.js"), ("window.LRQ", "window.SIQ"), ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ""), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ico)]:
        if sh.count(a) != 1: sys.exit(f"build.py: the page shell has changed: {a[:60]!r} × {sh.count(a)}")
        sh = sh.replace(a, b)
    h = sh.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@TOOL@", tool).replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h); assert not left, left
    p = os.path.join(OUT, folder, slug + ".html"); old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
    print("built", scope, len(js), "css", len(css))
