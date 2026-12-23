#!/usr/bin/env python3
"""Build the four Angle Chase student quizzes and the bank of the worksheet creator (Stage 4, MA4-ANG-C-01).

    python3 tools/angle-chase-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . angles-and-parallel-lines        (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

The teaching tool Angle Chase gives the figures, the chains of reasoning, the reasons and the model. Its engine is cut from its
tool-shell source, from the first helper after `"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT", and
wrapped in a factory: ENG.ach. The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE
(identity in the tool) asks the quiz instead (HOOK.hide), so a value reads "?" until the question is checked. The picture also goes
through HOOK.scene, so a question can leave an angle off or take a size away. A fix in the tool reaches the quizzes and the
worksheet the next time this runs.

Each page loads acq/quiz-<scope>.js (na, pl, rs, mix) and the shared acq/quiz.css. The worksheet bank is
tools/worksheet-frame/src/_apl_core.js; its page source comes from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("ACQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space", "angle-chase")
ENGD = os.path.join(OUT, "acq")
BAR = "  /* =====================================================================\n"
FNAME = "angle-chase.html"
NEED = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "tipOf", "declutter", "derive", "makeQ", "okQ", "make1", "make2", "make3", "make4", "make5", "makeFam", "pose", "RS", "CONF", "reasonText", "FAMS", "FIG",
        "PAIRS", "PNM", "PORD", "RAYS", "TWO", "transGeo", "transPts", "secOf", "sizeAt", "steep", "sameAngle", "nameOf", "raysAt", "fig1", "at", "dirS", "dist", "vs", "NUM", "LV", "PT", "ANG", "DG", "NAMEH", "ALG", "WHY", "chainLine", "lin", "linA", "sub1", "solveLin", "secS", "ptLab", "figBase", "fitTo", "TNAME", "TOTAL"]
HOOKS = ['tip:HIDE("tip:" + id, tip)', 'HIDE("v:x"', 'HIDE("v:" + nm', 'HIDE("v:" + key']
# what the quiz changes in the tool's drawing: (the tool's own line, the quiz's)
PATCHES = [
  # nothing is said on top of the board in the quiz (the words are under it), so the figure has the whole board
  ("    G.u = clamp(Math.min(W / 46, H / 22), 13, 25) * fz;\n", "", None),
  ("    G.wide = W >= 680;\n", "    G.wide = false; G.u = clamp(Math.min(W / 37, H / 18), 12.5, 27);\n", 1),
  ("    if(!q || !id || G.card) return out;\n", "    return out;\n", 1),
  ("    const o = ovFor(k), r = { top:0, right:0, bot:0 };\n", "    return { top:0, right:0, bot:0 }; const o = [], r = {};\n", 1),
  # the picture, as this question shows it
  ("    return declutter(f(k));\n", "    return declutter(HOOK.scene(f(k), k));\n", 1),
  # find the angle: the numbered angles stay on the figure until the question is checked
  ("    const early = k <= (IDX.pick || 0);\n    if(early && R.kind === \"find\"){\n", "    const early = k <= (IDX.fig || IDX.pick || 0);\n    if(R.kind === \"find\" && (early || HOOK.open())){\n      if(atS(k, \"corner\")) sp.push(dotS(\"cor\", V, COL.unk, u * .42), { t:\"raw\", k:\"ring\", svg:`<circle cx=\"${V[0].toFixed(1)}\" cy=\"${V[1].toFixed(1)}\" r=\"${(u * 1.0).toFixed(1)}\" fill=\"none\" stroke=\"${COL.unk}\" stroke-width=\"2.4\"/>`, z:2, o:1 });\n", 1),
  # the angles a, b, c and d of the tracing page are pronumerals too
  ("esc(txt).replace(/[xyz]/g,", "esc(txt).replace(/[a-dxyz]/g,", 1),
  # a line drawn through a bend is part of the figure from the start
  ("    const auxOn = (fig.aux || []).some(", "    const auxOn = (S.aux && (fig.aux || []).length > 0) || (fig.aux || []).some(", 1),
]

def engine():
    t = open(os.path.join(SRC, FNAME), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){"))
    a = t.index("\n", a) + 1
    end = BAR + "     THE WORKING, THE QUESTION CARD, THE STEP TEXT"
    if t.count(end) != 1: sys.exit(f"build.py: {FNAME} should have one THE WORKING section")
    e = t[a:t.index(end)]
    if not e.startswith("  const $ = id => document.getElementById(id);\n"): sys.exit(f"build.py: {FNAME}: the first helper should be $")
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n  const draw = () => HOOK.redraw();\n", 1)
    i = e.index("  const STORE = "); j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S); tabs = re.search(r"  const TABS = \[[^\]]*\];\n", e[i:j])
    if not m or not tabs: sys.exit(f"build.py: {FNAME}: the state section changed shape")
    e = e[:i] + tabs.group(0) + m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    if "localStorage" in e or "location." in e: sys.exit(f"build.py: {FNAME}: the engine still reads the address or saved settings")
    if "addEventListener" in e: sys.exit(f"build.py: {FNAME}: the engine still listens to the page")
    for n in NEED:
        if not re.search(r"^  (?:function|const|let)\s+" + n + r"\b", e, re.M) and not re.search(r"^  (?:const|let) .*\b" + n + r"\s*=", e, re.M): sys.exit(f"build.py: {FNAME} has lost {n!r}")
    for bad in ["function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {FNAME}: the cut went past the engine ({bad})")
    for hk in HOOKS:
        if hk not in e: sys.exit(f"build.py: {FNAME} has lost the hook {hk}")
    for a0, b0, n in PATCHES:
        if n is None: continue
        if e.count(a0) != n: sys.exit(f"build.py: {FNAME}: expected {n} of {a0.strip()[:90]!r}, found {e.count(a0)}")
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
    names = sorted(names - {"draw"})
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    return ("ENG.ach = (function(HOOK){\n  \"use strict\";\n  let qKey = 0;\n" + e.rstrip() + "\n  return {\n      reset(){ lastSvg = \"\"; },\n" + api + "\n  };\n})(HOOK);\n")

ENGS = engine()
if os.environ.get("ACQ_ENGINES"):
    open(os.environ["ACQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + ENGS); sys.exit(0)
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tool's own CSS: the maths in HTML and the text on the board
def tool_css():
    t = open(os.path.join(SRC, FNAME), encoding="utf-8").read()
    a = t.index("/* ================= Squares on the Sides"); out = t[a:t.index("/* the calculator, docked beside the board */", a)]
    a = t.index("/* ================= Same Shape, Any Size"); return out + t[a:t.index("</style>", a)]
TOOLCSS = tool_css()

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "m_base.js"]
TAIL = ["c6_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_names.js", "c10_end.js"]
MAKERS = {"na": ["m_na.js"], "pl": ["m_na.js", "m_pl.js"], "rs": ["m_na.js", "m_pl.js", "m_rs.js"], "mix": ["m_na.js", "m_pl.js", "m_rs.js"]}

def bundle(scope):
    src = "".join(rd("parts", p) for p in COMMON + MAKERS[scope] + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^function ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: two functions called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + ENGS)

# ---------- the worksheet: its bank, then its page ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read() + "\n" + TOOLCSS + "\n" + rd("extra.css"))
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
JS = {}
for scope in ["na", "pl", "rs", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("naming-and-angles-at-a-point", "na", "Angles: Naming and Angles at a Point", "Naming and Angles at a Point",
   "Ten questions on naming angles and on angles at a point, Sweet to Spicy: find an angle from its three letters, write an angle's name, read the marks for parallel and perpendicular lines, angles in a right angle, on a straight line and at a point, complementary and supplementary angles, vertically opposite angles, lines that only look straight, angles in context, and spot the mistake. The angle and its reason are marked separately."),
  ("parallel-lines", "pl", "Angles: Parallel Lines", "Parallel Lines",
   "Ten questions on angles and parallel lines, Sweet to Spicy: name corresponding, alternate and co-interior angles, click the partner of an angle, find x with a reason or say that it can't be found, several angles from one, are the lines parallel, make them parallel, which two of three lines are parallel, and spot the mistake. The angle and its reason are marked separately."),
  ("reason-it-out", "rs", "Angles: Reason It Out", "Reason It Out",
   "Ten questions where one angle leads to the next, Sweet to Spicy: two and three steps with a reason for every step, two transversals, a bend between parallel lines, a parallelogram, a trapezium, choose the reasons for someone's working, which line has the mistake, and at Spicy angles written with x. The angles and the reasons are marked separately."),
  ("mixed", "mix", "Angles: Mixed", "Angles, Mixed",
   "Ten questions mixing names, angles at a point, parallel lines, and chains of reasoning with a reason for every step, Sweet to Spicy. The angles and the reasons are marked separately."),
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
