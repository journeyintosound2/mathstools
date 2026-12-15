#!/usr/bin/env python3
"""Build the three Where the Two Sides Meet student quizzes.

    python3 tools/two-sides-quiz/build.py          (from the repo root, or anywhere)

tsq/quiz.js  = parts/t1_head.js … t7_end.js joined, with the teaching tool's maths, sides as graphs, steps, board
               typesetter, plane and working put in at /*@ENGINE@*/. They are cut from
               tools/tool-shell/src/where-the-two-sides-meet.html by their section comments, so a fix in the tool reaches the
               quizzes the next time this runs. The tool's quiz hooks (the section bars and the functions the quiz calls)
               are asserted here.
tsq/quiz.css = base.css (the shared quiz look) + kit-extra.css (Keep It True's quiz card) + the tool's own CSS for the
               working (between its @QUIZ-CSS markers) + quiz-extra.css.
The three pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
It ALSO writes tools/worksheet-frame/src/_tsm_core.js (the worksheet's bank): helpers, the tool's MATHS, SIDES AS
GRAPHS and STEPS sections (so the answer key is the tool's own working), then ws_paper.js. Rebuild the worksheet after this:  python3 tools/worksheet-frame/rebuild.py . where-the-two-sides-meet
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.environ.get("TSQ_TOOL") or os.path.join(ROOT, "tools", "tool-shell", "src", "where-the-two-sides-meet.html")
OUT = os.environ.get("TSQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "where-the-two-sides-meet")
ENG = os.path.join(OUT, "tsq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    if t.count(e) != 1: sys.exit(f"build.py: the tool should have one {end!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]

eng = cut("     MATHS (", "     THE WORDS, THE CARD, MOTION")
for name in ["function makeQ(", "function derive(", "function deriveLin", "function derivePow", "function deriveQuad", "function powSol", "function linQ", "function quadQ",
             "function drawPlane", "function renderWork", "function fitWork", "function rowHTML", "let ST = []", "function frameOf", "function solveSet(", "function pathOf",
             "const fnS", "const spV", "const fnPow", "const fnQuad", "const flat", "function rootH", "function pwH", "function qdH", "const RAD", "const dec2", "const subSideH", "function moveSay"]:
    if name not in eng: sys.exit(f"build.py: the engine has lost {name!r}")
if "localStorage" in eng: sys.exit("build.py: the engine cut picked up the tool's saved settings (localStorage)")
for bad in ["function draw()", "function setQuestion", "MMTShell("]:
    if bad in eng: sys.exit(f"build.py: the engine cut went past the working into the tool's own page ({bad})")

m = re.search(r"/\* @QUIZ-CSS:.*?\*/(.*?)/\* @QUIZ-CSS-END \*/", t, re.S)
if not m: sys.exit("build.py: the tool's @QUIZ-CSS markers are missing")
root = re.search(r"\n(\s*:root\{ --e1:[^\n]*\})", t)
if not root: sys.exit("build.py: the tool's :root colours (--e1 …) are missing")
tool_css = "/* ---- from the teaching tool (its working, tables and roots) ---- */\n" + root.group(1).strip() + "\n" + m.group(1).strip() + "\n"

PARTS = ["t1_head.js", "t2_read.js", "t3_questions.js", "t3b_sq.js", "t3e_plans.js", "t4_model.js", "t5_marking.js", "t6_card.js", "t7_end.js"]
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINE@*/") == 1

# the quiz's own names must not shadow the engine's (one IIFE, one scope)
decl = lambda s, ind: set(re.findall(r"^" + ind + r"(?:const|let|var|function)\s+([A-Za-z_$][\w$]*)", s, re.M))
clash = decl(eng, "  ") & decl(src.replace("/*@ENGINE@*/", ""), "")
if clash: sys.exit("build.py: the quiz declares names the engine already has: " + ", ".join(sorted(clash)))

js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
css = "\n".join(open(os.path.join(HERE, f), encoding="utf-8").read() for f in ["base.css", "kit-extra.css"]) + "\n" + tool_css + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("solve-by-graphing", "graph", "Solve by Graphing", "Solve by graphing",
   "Ten questions on solving equations with graphs, Sweet to Spicy: each side as a rule, is this a solution, where the two graphs meet, tables of values, one solution, none or every number, inequalities from the graphs and on number lines, parabolas that meet a line twice, once or never, and estimating answers from a graph."),
  ("squares-and-cubes", "sq", "Squares and Cubes", "Squares and cubes",
   "Ten questions on solving x² = k and x³ = k, Sweet to Spicy: two square roots (±), one cube root for any number, ax² + c = k and (x − h)² = k, exact surds and cube roots and decimal approximations, how many solutions, the first move, spot the mistake and completing the square."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing both: solving with graphs, and squares and cubes, Sweet to Spicy."),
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

# The worksheet creator's core: helpers, the tool's MATHS, SIDES AS GRAPHS and STEPS sections verbatim, then ws_paper.js.
WS_CORE = os.environ.get("TSQ_WS_CORE") or os.path.join(ROOT, "tools", "worksheet-frame", "src", "_tsm_core.js")
ws_head = """  /* =====================================================================
     WHERE THE TWO SIDES MEET: SOLVING EQUATIONS WITH GRAPHS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/two-sides-quiz/build.py: these helpers, then the teaching
     tool's MATHS, SIDES AS GRAPHS and STEPS sections verbatim (exact fractions,
     the moves, each side as a graph, the exact roots, the question makers, the
     steps and the working rows), then ws_paper.js (the paper's own makers, the
     working = under =, the graphs, the number lines and the tables in mm).
     Change the tool's maths, then re-run build.py.
     ===================================================================== */
  const S = { step:0, pr:1, set:{ tab:1, ans:"pos", chk:true, tryv:true, moves:true, cases:false, disc:false } };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const listAnd = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

"""
ws_paper = os.path.join(HERE, "ws_paper.js")
if os.path.exists(ws_paper):
    core = ws_head + cut("     MATHS (", "     MATHS ON THE BOARD") + open(ws_paper, encoding="utf-8").read()
    open(WS_CORE, "w", encoding="utf-8").write(core)
    print("wrote", os.path.relpath(WS_CORE, ROOT), len(core))
