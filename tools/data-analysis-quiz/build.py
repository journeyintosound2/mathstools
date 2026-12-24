#!/usr/bin/env python3
"""Build the four Stage 4 data analysis quizzes (MA4-DAT-C-02) and the banks of the two worksheet creators.

    python3 tools/data-analysis-quiz/build.py                (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . mean-median-mode-and-range outliers-shape-and-conclusions     (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

Three teaching tools give the data, the pictures, the reasons and the model: What's Typical? (ENG.wt), What Moves? (ENG.wm)
and What Can We Conclude? (ENG.wc). Each engine is cut from its tool-shell source, from the first helper after `"use strict";`
to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT", and wrapped in a factory. The saved settings and the page address
are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks the quiz instead (HOOK.hide), and the picture goes
through HOOK.scene, so a question can leave a part off until it is checked. A fix in a tool reaches the quizzes and the worksheets
the next time this runs.

Each page loads adq/quiz-<scope>.js (wt, wm, wc, mix) and the shared adq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_mmr_core.js and _osc_core.js; their page sources come from the Data page template
(tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("ADQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "statistics-probability", "analysing-data")
ENGD = os.path.join(OUT, "adq")
BAR = "  /* =====================================================================\n"
SHARED = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "tipOf", "derive", "makeQ", "okQ", "vs", "G", "S"]
WIDE = "    G.wide = W >= 540 && W > H * 1.15;\n"
RES = "    const o = ovFor(k), r = { top:0, right:0, bot:0 };\n"
UL = "    G.wide = false; G.u = clamp(Math.min(W / 41, H / 21), 11.5, 25);\n"
DH = "dh = S.drag && G.dh0 ? G.dh0 : clamp(Math.max(u * 13, r.bot), 0, H * .5); G.dh0 = dh;"
ALLP = [(WIDE, UL), (RES, "    return { top:0, right:0, bot:0 }; const o = [], r = {};\n"), (DH, "dh = 0;")]
FILES = {
  "wt": dict(file="whats-typical.html", need=["TOW", "LIN", "MAKER", "statsOf", "medOf", "modesOf", "meanOf", "ns", "andJ", "solutions", "fits", "optsOf", "itemsOf", "MN", "WORDS", "towGeo", "barGeo", "stackGeo", "plotA0", "ST", "IDX"],
    patches=ALLP + [("const solutions = cl => all5().filter(v => fits(v, cl));", "let ST5 = null;\n  const solutions = cl => { ST5 = ST5 || all5().map(statsOf); return all5().filter((v, i) => cl.every(([k, x]) => { const y = clueVal(ST5[i], k); return y != null && Math.abs(y - x) < 1e-9; })); };"),
      ("sp = t === 1 ? sc1(k) : t === 2 ? sc2(k) : t === 3 ? sc3(k) : t === 4 ? sc4(k) : S.R.kind === \"miss\" ? sc5m(k) : sc5f(k); return declutter(sp);", "sp = t === 1 ? sc1(k) : t === 2 ? sc2(k) : t === 3 ? sc3(k) : t === 4 ? sc4(k) : S.R.kind === \"miss\" ? sc5m(k) : sc5f(k); return declutter(HOOK.scene(sp, k));")]),
  "wm": dict(file="what-moves.html", need=["OUT", "TWO", "PLAIN", "GRP", "FAR", "USE", "MAKER", "statsOf", "moves", "ns", "uv", "argsOf", "GOALS", "solveGoal", "sayT", "MOREO", "ANYO", "beamGeo", "levels", "plotA0", "ST", "IDX"],
    patches=ALLP + [("sp = t === 1 ? sc1(k) : t === 4 ? sc4(k) : sc23(k); return declutter(sp);", "sp = t === 1 ? sc1(k) : t === 4 ? sc4(k) : sc23(k); return declutter(HOOK.scene(sp, k));")]),
  "wc": dict(file="what-can-we-conclude.html", need=["SHP", "SHS", "PAIR", "PAIRS", "POP", "CS", "CSI", "REP", "SN", "makeShape", "makePair", "makeSchool", "makeReport", "statsOf", "ns", "uv", "sampleOf", "smMean", "smStats", "statesOf", "decideOf", "decT", "centreT", "spreadT", "pickArgs", "plotA0", "ST", "IDX"],
    patches=ALLP + [("sp = t === 1 ? sc1(k) : t === 2 ? sc2(k) : t === 3 ? sc3(k) : sc4(k); return declutter(sp);", "sp = t === 1 ? sc1(k) : t === 2 ? sc2(k) : t === 3 ? sc3(k) : sc4(k); return declutter(HOOK.scene(sp, k));")]),
}

def engine(key):
    F = FILES[key]; name = F["file"]
    t = open(os.path.join(SRC, name), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){")); a = t.index("\n", a) + 1
    end = BAR + "     THE WORKING, THE QUESTION CARD, THE STEP TEXT"
    if t.count(end) != 1: sys.exit(f"build.py: {name} should have one THE WORKING section")
    e = t[a:t.index(end)]
    first = "  const $ = id => document.getElementById(id);\n"
    if not e.startswith(first): sys.exit(f"build.py: {name}: the first helper should be $")
    e = e.replace(first, "  const $ = HOOK.$;\n  const draw = () => HOOK.redraw();\n", 1)
    i = e.index("  const STORE = "); j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S); tabs = re.search(r"  const TABS = \[[^\]]*\];\n", e[i:j])
    if not m or not tabs: sys.exit(f"build.py: {name}: the state section changed shape")
    e = e[:i] + tabs.group(0) + m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    for bad in ["localStorage", "location.", "addEventListener", "function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {name}: the engine still has {bad}")
    for a0, b0 in F["patches"]:
        if e.count(a0) != 1: sys.exit(f"build.py: {name}: expected 1 of {a0.strip()[:90]!r}, found {e.count(a0)}")
        e = e.replace(a0, b0)
    names = set(re.findall(r"^  (?:function|const|let)\s+([A-Za-z_$][\w$]*)", e, re.M))
    for m in re.finditer(r"^  (?:const|let) (.*);$", e, re.M):
        s, depth, start, parts, q = m.group(1), 0, 0, [], None
        for k, ch in enumerate(s):
            if q:
                if ch == q and s[k - 1] != "\\": q = None
                continue
            if ch in "\"'`": q = ch
            elif ch in "([{": depth += 1
            elif ch in ")]}": depth -= 1
            elif ch == "," and depth == 0: parts.append(s[start:k]); start = k + 1
        parts.append(s[start:])
        for part in parts[1:]:
            mm = re.match(r"\s*([A-Za-z_$][\w$]*)\s*=(?!=)", part)
            if mm: names.add(mm.group(1))
    for n in SHARED + F["need"]:
        if n not in names: sys.exit(f"build.py: {name} has lost {n!r}")
    names = sorted(names - {"draw"})
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    return (f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n  let qKey = 0;\n" + e.rstrip() + "\n  return {\n      reset(){ lastSvg = null; },\n" + api + "\n  };\n})(HOOK);\n")

ENGS = {k: engine(k) for k in FILES}
if os.environ.get("ADQ_ENGINES"):
    open(os.environ["ADQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values())); sys.exit(0)
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: the maths in HTML and the text on the board
def tool_css():
    t = open(os.path.join(SRC, FILES["wc"]["file"]), encoding="utf-8").read()
    a = t.index("/* ================= Squares on the Sides"); out = t[a:t.index("/* the calculator, docked beside the board */", a)]
    a = t.index("/* ================= Same Shape, Any Size"); return out + t[a:t.index("/* ================= What Can We Conclude?", a)]
TOOLCSS = tool_css()

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "c5_pics.js"]
TAIL = ["c6_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_names.js", "c10_end.js"]
MAKERS = {"wt": ["m_wt.js"], "wm": ["m_wm.js"], "wc": ["m_wc.js"], "mix": ["m_wt.js", "m_wm.js", "m_wc.js"]}
EN = {"wt": ["wt"], "wm": ["wm"], "wc": ["wc"], "mix": ["wt", "wm", "wc"]}

def bundle(scope):
    src = "".join(rd("parts", p) for p in COMMON + MAKERS[scope] + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^function ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: two functions called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + "".join(ENGS[k] for k in EN[scope]))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read() + "\n" + TOOLCSS + "\n" + rd("extra.css"))
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
JS = {}
for scope in ["wt", "wm", "wc", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("whats-typical", "wt", "Data: What’s Typical?", "What’s Typical?",
   "Ten questions on the mean, median, mode and range, Sweet to Spicy: share out, line up, stack and find the ends; drag the point where the data balance; find a missing value; put dots on a number line to build data that fit the clues; read a calculator and a spreadsheet; find the mistake in someone's working; and say what a measure tells us."),
  ("what-moves", "wm", "Data: What Moves?", "What Moves?",
   "Ten questions on outliers, clusters and gaps, Sweet to Spicy: tap what stands out, choose the reason that fits, decide whether to keep it, fix it or take it out, choose up, down or the same for each measure when values join or leave, work out the new measures, add a dot to move one measure and not another, and choose the best measure of centre with a reason."),
  ("what-can-we-conclude", "wc", "Data: What Can We Conclude?", "What Can We Conclude?",
   "Ten questions on shape, comparing and samples, Sweet to Spicy: name a shape by its tail, compare the centre and the spread of two sets of data, choose between them with a reason, tell a census from a sample, estimate from a sample, decide whether a statement is true, false or impossible to tell and give the evidence, and build a decision from the data."),
  ("mixed", "mix", "Analysing Data: Mixed", "Analysing Data, Mixed",
   "Ten questions mixing the mean, median, mode and range, outliers and what moves the measures, and conclusions from censuses and samples, Sweet to Spicy."),
]
shell = rd("shell.html")
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built", ", ".join(f"quiz-{s}.js {len(j)}" for s, j in JS.items()), "quiz.css", len(css), "+", len(PAGES), "pages")
