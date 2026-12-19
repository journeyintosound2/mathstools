#!/usr/bin/env python3
"""Build the four Properties of Geometrical Figures A student quizzes and the Similar Figures and Scale Drawings
worksheet creator's bank (Stage 5, MA5-GEO-C-01).

    python3 tools/geo-a-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . same-shape-any-size     (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

The teaching tool Same Shape, Any Size is cut from its tool-shell source, from the first helper after `"use strict";`
to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT" (the geometry core, the questions and their contexts,
the plans, the state, the steps, the board and the cards on top of the board), and wrapped in a factory of its own,
as the Pythagoras and Trigonometry builds do:
    ENG.ss = (function(HOOK){ …the tool's engine…; return { get makeQ(){…}, … }; })(HOOK);
The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the tool)
asks the quiz instead (HOOK.hide). A fix in the tool reaches the quizzes and the worksheet the next time this runs.

sfq/quiz.js  = parts/c1 … c8, with the engine put in at /*@ENGINES@*/ and pics.js (the grids for enlargements, the
               plans with their ruler, and the tool's own pictures drawn small; shared with the worksheet) at /*@PICS@*/.
sfq/quiz.css = the Data quizzes' look (tools/data-quiz/base.css + quiz-extra.css) + the Pythagoras quizzes' additions
               (tools/pythagoras-quiz/extra.css: the docked calculator, pictures on the card) + the tool's own CSS
               (its board and cards, copied from its source) + extra.css.
The worksheet bank (tools/worksheet-frame/src/_ssa_core.js) = the same engine, pics.js, the quizzes' question makers
(parts/c4*), then ws/common.js and ws/ss.js. The page source (tools/worksheet-frame/src/same-shape-any-size.html)
comes from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("SFQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "same-shape-any-size")
ENGD = os.path.join(OUT, "sfq")
TOOL = "same-shape-any-size.html"
BAR = "  /* =====================================================================\n"
NEED = ["makeQ", "makeQ1", "makeQ2", "makeQ3", "makeQ4", "makeQ5", "ctxQ", "derive", "derive4", "okQ", "DEFQ", "ORIG", "RAT", "KSETS", "K4",
        "LAT", "LATI", "latShape", "placeOnGrid", "enlarge", "anglesOf", "sidesOf", "triFromAngles", "triFromSides", "quadFromAngles",
        "orient", "randOri", "FAMS", "FAMI", "famShape", "famPair", "picture", "PLANS", "realText", "ratioText", "CTX4", "CTXN",
        "termin", "kText", "lenText", "vs", "fx", "isInt", "gcd", "r1", "r2", "rx", "clash", "mulText", "stepsText", "qSig"]
NEED_BOARD = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "renderOverlay", "tipOf", "declutter"]
HOOKS = ['HIDE("tip:" + id, tip)', 'HIDE("v:ans", R.ansT)', 'HIDE("v:k", kt)']

def engine(key, fname, need, upto="THE WORKING, THE QUESTION CARD, THE STEP TEXT"):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){"))
    a = t.index("\n", a) + 1
    end = BAR + "     " + upto
    if t.count(end) != 1: sys.exit(f"build.py: {fname} should have one {upto} section")
    e = t[a:t.index(end)]
    if not e.startswith("  const $ = id => document.getElementById(id);\n"): sys.exit(f"build.py: {fname}: the first helper should be $")
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n  const draw = () => HOOK.redraw();\n", 1)
    i = e.index("  const STORE = ")
    j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S)
    if not m: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = "  const TABS = [1, 2, 3, 4, 5, 6];\n" + m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
    e = e[:i] + stand + "  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    if "localStorage" in e or "location." in e: sys.exit(f"build.py: {fname}: the engine still reads the address or saved settings")
    for n in need:
        if not re.search(r"^  (?:function|const|let)\s+" + n + r"\b", e, re.M) and not re.search(r"^  (?:const|let) .*\b" + n + r"\s*=", e, re.M):
            sys.exit(f"build.py: {fname} has lost {n!r}")
    for bad in ["function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {fname}: the cut went past the engine ({bad})")
    for hk in HOOKS:
        if hk not in e: sys.exit(f"build.py: {fname} has lost the hook {hk}")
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
            mm = re.match(r"\s*([A-Za-z_$][\w$]*)\s*=", part)
            if mm: names.add(mm.group(1))
    names = sorted(names - {"draw"})
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    extra = "      reset(){ lastSvg = \"\"; },\n" if "let lastSvg" in e else ""
    return (f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n" + e.rstrip() +
            f"\n  return {{\n{extra}{api}\n  }};\n}})(HOOK);\n")

engines = "const ENG = {};\n" + engine("ss", TOOL, NEED + NEED_BOARD)
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()
MAKERS = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in ["c4_items.js", "c4a_sim.js", "c4b_side.js", "c4c_scale.js"])
TSRC = open(os.path.join(SRC, TOOL), encoding="utf-8").read()
a = TSRC.index("/* ================= Squares on the Sides")
TOOLCSS = TSRC[a:TSRC.index("/* the calculator, docked beside the board */", a)]
a = TSRC.index("/* ================= Same Shape, Any Size")
TOOLCSS += TSRC[a:TSRC.index("</style>", a)]

# ---------- the worksheet creator's bank: the tool's engine, the pictures, the quiz's makers, the paper
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
  let MQ = null;
"""
C2 = open(os.path.join(HERE, "parts", "c2_engine.js"), encoding="utf-8").read()
C2 = C2[C2.index("const SS = ENG.ss"):]
C3 = open(os.path.join(HERE, "parts", "c3_inputs.js"), encoding="utf-8").read()
WSD = os.path.join(HERE, "ws")
body = ("  /* =====================================================================\n"
        "     SIMILAR FIGURES AND SCALE DRAWINGS — THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/geo-a-quiz/build.py: the teaching tool's engine (Same Shape, Any Size), cut from its\n"
        "     tool-shell source and wrapped as ENG.ss; pics.js; the quizzes' question makers (parts/c4*); then\n"
        "     ws/common.js and ws/ss.js (the paper's own makers). Change the tool's maths or these files, then re-run\n"
        "     build.py and tools/worksheet-frame/rebuild.py . same-shape-any-size\n"
        "     ===================================================================== */\n"
        "  const HOOK = { $:() => null, hide:(k, s) => s, redraw:() => {} };\n" + engines + PICS + WSPRE + C2 + C3 + MAKERS +
        open(os.path.join(WSD, "common.js"), encoding="utf-8").read() + open(os.path.join(WSD, "ss.js"), encoding="utf-8").read())
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "_ssa_core.js"), "w", encoding="utf-8").write(body)

TOOLURL = "/interactive-tools/stage-5/measurement-space/same-shape-any-size/"
QUIZURL = "/online-quizzes/stage-5/measurement-space/same-shape-any-size/"
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + open(os.path.join(WSD, "paper.css"), encoding="utf-8").read()
h = (TPL.replace("@TITLE@", "Similar Figures and Scale Drawings")
     .replace("@DESC@", "Differentiated A4 worksheets on similar figures and scale drawings (Stage 5, MA5-GEO-C-01), from the Same Shape, Any Size teaching tool: which copy is the same shape (multiply, don't add), always similar?, enlarge a shape on a printed grid from a centre, the scale factor and the angles, match the corners and write the similarity statement, find a missing side, similar figures in context (shadows, nested and crossed triangles, a ramp, a photo, circles), plans drawn to scale to measure with a ruler, scale drawings by calculation, spot the mistake, and (Path, MA5-GEO-P-01) areas and volumes of similar figures. Figures drawn in mm, Sweet to Spicy, with an answer key and the working.")
     .replace("@SUBTITLE@", f'Printable A4 worksheets from the <a href="{TOOLURL}">Same Shape, Any Size</a> teaching tool and its Student Quizzes (<a href="{QUIZURL}similar-figures.html">Similar Figures</a>, <a href="{QUIZURL}scale-factor.html">Scale Factor and Missing Sides</a>, <a href="{QUIZURL}scale-drawings.html">Scale Drawings</a>). Stage 5, <b>MA5-GEO-C-01</b>. One idea runs through the paper: <b>similar figures are the same shape, any size: every length is multiplied by the same scale factor and the angles stay the same.</b> Multiply, don\'t add. The plans are printed to scale: print at 100% (not &ldquo;fit to page&rdquo;) so 1 cm on the plan is 1 cm on the ruler.')
     .replace("@LEVELNOTE@", "<b>Sweet</b>: whole-number scale factors, figures the same way round, frames for the working, plans at 1 : 100. <b>Mild</b>: reductions and decimal scale factors (½, 1.5), figures turned, 1 : 200 and 1 : 250. <b>Medium</b>: fractional scale factors (3/2, 4/3), figures turned and flipped, contexts, maps in km. <b>Spicy</b>: two steps, working backwards, statements without a picture, areas from a plan, spot the mistake.")
     .replace("@SPACENOTE@", "<b>Faded by level</b>: at Sweet a frame for every step (k = ☐ ÷ ☐ = ☐, then x = ☐ × ☐ = ☐; drawn on the plan ☐ cm, real ☐ cm = ☐ m); at Mild boxes for the answers; at Medium and Spicy lines for the working.")
     .replace("@TYPENOTE@", "The order is the teaching tool's tabs: <b>same shape?</b> (A–B), <b>enlarge it</b> (C–D), <b>match the corners</b> (E), <b>find a side</b> (F–G), <b>scale drawings</b> (H–I) and <b>spot the mistake</b> (J). <b>Areas and volumes</b> (K, Path, MA5-GEO-P-01) and Fluency (L) are off until ticked.")
     .replace("@EXNOTE@", "The worked example is a shadow: a 1.5 m stick casts a 2 m shadow at the same time as a tree casts a 12 m shadow. The sun's rays are parallel, so the triangles are similar; k = 12 ÷ 2 = 6, so the tree is 1.5 × 6 = 9 m tall.")
     .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
     .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS))
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "same-shape-any-size.html"), "w", encoding="utf-8").write(h)
if os.environ.get("SFQ_ENGINES"):
    open(os.environ["SFQ_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

PARTS = sorted(p for p in os.listdir(os.path.join(HERE, "parts")) if p.endswith(".js"))
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
js = src.replace("/*@ENGINES@*/", engines).replace("/*@PICS@*/", PICS)
PYX = open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read()
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + PYX + "\n" + TOOLCSS + "\n" + open(os.path.join(HERE, "extra.css"), encoding="utf-8").read())
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("similar-figures", "sim", "Similar Figures", "Similar figures",
   "Ten questions on similar figures, Sweet to Spicy: which copy of a photo is the same shape (multiply, don't add), are all squares (rectangles, circles, rhombuses) similar, enlarge a shape from a centre on a grid (click where the corners go), the scale factor and the angles of an enlargement, match the corners of two similar triangles or quadrilaterals turned and flipped, write the similarity statement with the corners in matching order, matching sides and angles from a statement, is it similar?, and spot the mistake."),
  ("scale-factor", "side", "Scale Factor and Missing Sides", "Scale factor and missing sides",
   "Ten questions on the scale factor and missing sides of similar figures, Sweet to Spicy: is x bigger or smaller, the scale factor from a pair of matching sides (whole numbers, decimals and fractions, enlargements and reductions), a missing side on the bigger figure (multiply) or the smaller one (divide), which calculation finds x, circles, shadows, nested and crossed triangles, a ramp and a photo, two sides at once, working backwards, and spot the mistake (adding the difference instead)."),
  ("scale-drawings", "scale", "Scale Drawings", "Scale drawings",
   "Ten questions on scale drawings, Sweet to Spicy: what a scale like 1 : 200 means, read a scale bar, measure a plan with a ruler you drag, real lengths from a plan and lengths on a plan from real life, change the units, write a scale as a ratio, find the scale, choose a scale to fit the page, maps in kilometres, real areas from a plan, and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing similar figures, scale factors and missing sides, and scale drawings, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"')
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+", len(PAGES), "pages")
