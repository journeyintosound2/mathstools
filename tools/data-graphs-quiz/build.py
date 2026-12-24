#!/usr/bin/env python3
"""Build the four Stage 4 data quizzes (MA4-DAT-C-01) and the banks of the two worksheet creators.

    python3 tools/data-graphs-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . classifying-and-drawing-data reading-and-questioning-graphs     (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

Three teaching tools give the data, the pictures, the reasons and the model: What Kind of Data? (ENG.kd), Build the Graph (ENG.bg)
and What Does the Graph Say? (ENG.gs). Each engine is cut from its tool-shell source, from the first helper after `"use strict";`
to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT", and wrapped in a factory. The saved settings and the page address
are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks the quiz instead (HOOK.hide), and the picture goes
through HOOK.scene, so a question can leave a part off until it is checked. A fix in a tool reaches the quizzes and the worksheets
the next time this runs.

Each page loads dgq/quiz-<scope>.js (kd, bg, gs, mix) and the shared dgq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_dgc_core.js and _dgr_core.js; their page sources come from the Data page template
(tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("DGQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "statistics-probability", "data-and-graphs")
ENGD = os.path.join(OUT, "dgq")
BAR = "  /* =====================================================================\n"
SHARED = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "tipOf", "derive", "makeQ", "okQ", "vs", "G", "S"]
WIDE = "    G.wide = W >= 540 && W > H * 1.15;\n"
RES = "    const o = ovFor(k), r = { top:0, right:0, bot:0 };\n"
UL = "    G.wide = false; G.u = clamp(Math.min(W / 41, H / 21), 11.5, 25);\n"
FILES = {
  "kd": dict(file="what-kind-of-data.html", need=["CARDS", "CARDI", "TOPICS", "TOPI", "DATA", "DATI", "KIND", "KORD", "GN", "BEC", "why1", "why2", "numsOf", "meanT", "valT", "pathGeo", "graphS", "ST", "IDX"],
    patches=[(WIDE, UL), (RES, "    return { top:0, right:0, bot:0 }; const o = [], r = {};\n"),
      ("    const r = resFor(S.step), dh = clamp(Math.max(u * 10.5, r.bot), 0, H * .5);", "    const dh = 0;"),
      ("    return S.q ? ({ 1:sc1, 2:sc2, 3:sc3 })[S.q.tab](k) : [];\n", "    return S.q ? HOOK.scene(({ 1:sc1, 2:sc2, 3:sc3 })[S.q.tab](k), k) : [];\n")]),
  "bg": dict(file="build-the-graph.html", need=["CAT", "PIC", "WHOLE", "DOT", "STEM", "CLS", "TIM", "STORY", "niceScale", "ticks", "scaleOpts", "pictKeys", "keyWorks", "classesOf", "barCm", "makeCounts", "rawOf", "tallyN", "yOf", "SYM", "SYC", "KC", "KD", "ST", "IDX"],
    patches=[(WIDE, UL), (RES, "    return { top:0, right:0, bot:0 }; const o = [], r = {};\n"),
      ("    if(G.card) return { plot:{ x:0, y:0, w:W, h:H }, data:null, top:u * 2.2 };\n", "    if(G.card || !HOOK.data()) return { plot:{ x:0, y:0, w:W, h:H }, data:null, top:u * 2.4 };\n"),
      ("    return declutter(f(k));\n", "    return declutter(HOOK.scene(f(k), k));\n")]),
  "gs": dict(file="what-does-the-graph-say.html", need=["graphOf", "readItems", "tapItems", "statements", "sens", "judge", "looks", "PAT", "PATI", "FAIR", "FAIRI", "TRICK", "TK", "CT", "SHOWN", "GN", "GK", "makeG", "rng", "amt", "val3", "span3", "sh3", "lab3", "gx", "plotA", "patOpts", "trickOpts", "ST", "IDX"],
    patches=[(WIDE, UL), (RES, "    return { top:0, right:0, bot:0 }; const o = [], r = {};\n"),
      ("    const r = resFor(S.step), dh = clamp(Math.max(u * 15, r.bot), 0, H * .5); return { x:u * .3, y:u * .3, w:W - u * .6, h:H - dh - u * .5 };", "    return { x:u * .3, y:u * .2, w:W - u * .6, h:H - u * .4 };"),
      ("    return ({ 1:sc1, 2:sc2, 3:sc3, 4:sc4 })[S.q.tab](k);\n", "    return HOOK.scene(({ 1:sc1, 2:sc2, 3:sc3, 4:sc4 })[S.q.tab](k), k);\n")]),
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
if os.environ.get("DGQ_ENGINES"):
    open(os.environ["DGQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values())); sys.exit(0)
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: the maths in HTML and the text on the board
def tool_css():
    t = open(os.path.join(SRC, FILES["gs"]["file"]), encoding="utf-8").read()
    a = t.index("/* ================= Squares on the Sides"); out = t[a:t.index("/* the calculator, docked beside the board */", a)]
    a = t.index("/* ================= Same Shape, Any Size"); return out + t[a:t.index("/* ================= What Does the Graph Say?", a)]
TOOLCSS = tool_css()

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "c5_dz.js"]
TAIL = ["c6_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_names.js", "c10_end.js"]
MAKERS = {"kd": ["m_kd.js"], "bg": ["m_bg.js"], "gs": ["m_gs.js"], "mix": ["m_kd.js", "m_bg.js", "m_gs.js"]}
EN = {"kd": ["kd"], "bg": ["bg"], "gs": ["gs"], "mix": ["kd", "bg", "gs"]}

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
for scope in ["kd", "bg", "gs", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("what-kind-of-data", "kd", "Data: What Kind of Data?", "What Kind of Data?",
   "Ten questions on kinds of data, Sweet to Spicy: name the variable, sort cards into discrete, continuous, ordinal and nominal, choose the kind and the reason for it, find where an average would mean something, choose the question that gives the data you want, decide who is right, and choose a graph and say why."),
  ("build-the-graph", "bg", "Data: Build the Graph", "Build the Graph",
   "Ten questions where you draw on the screen, Sweet to Spicy: drag columns to their heights, fill a pictogram, place the dots of a dot plot, write the leaves of a stem-and-leaf plot, draw a histogram and its polygon, plot a line graph, share out a divided bar and a sector graph, work out angles and lengths, choose a scale or a key, and find the part that is drawn wrongly."),
  ("what-does-the-graph-say", "gs", "Data: What Does the Graph Say?", "What Does the Graph Say?",
   "Ten questions on reading and questioning graphs, Sweet to Spicy: read eight kinds of graph, tap the part that answers the question, decide whether a statement is true, false or impossible to tell and show the evidence, name a pattern, predict the next reading with a sensible range, and find out why an unfair graph misleads."),
  ("mixed", "mix", "Data and Graphs: Mixed", "Data and Graphs, Mixed",
   "Ten questions mixing kinds of data, graphs to draw on the screen, and graphs to read and question, Sweet to Spicy."),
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
