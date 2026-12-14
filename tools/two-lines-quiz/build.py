#!/usr/bin/env python3
"""Build the five Two Lines, One Point student quizzes.

    python3 tools/two-lines-quiz/build.py          (from the repo root, or anywhere)

tlq/quiz.js  = parts/t1_head.js … t7_end.js joined, with the teaching tool's maths, two-letter layer, steps, board
               typesetter, plane and working put in at /*@ENGINE@*/. They are cut from
               tools/tool-shell/src/two-lines-one-point.html by their section comments, so a fix in the tool reaches the
               quizzes the next time this runs. The tool's quiz hooks (the section bars and the functions the quiz calls)
               are asserted here.
tlq/quiz.css = base.css (the shared quiz look) + kit-extra.css (Keep It True's quiz card) + the tool's own CSS for the
               working (between its @QUIZ-CSS markers) + quiz-extra.css.
The five pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
It ALSO writes tools/worksheet-frame/src/_tlop_core.js (the worksheet's bank): helpers, the tool's MATHS, TWO
LETTERS and STEPS sections (so the answer key is the tool's own working), then ws_paper.js. Rebuild the worksheet after this:  python3 tools/worksheet-frame/rebuild.py . two-lines-one-point
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.environ.get("TLQ_TOOL") or os.path.join(ROOT, "tools", "tool-shell", "src", "two-lines-one-point.html")
OUT = os.environ.get("TLQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "two-lines-one-point")
ENG = os.path.join(OUT, "tlq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    if t.count(e) != 1: sys.exit(f"build.py: the tool should have one {end!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]

eng = cut("     MATHS (", "     THE WORDS, THE CARD, MOTION")
for name in ["function makeQ(", "function okQ2(", "function derive(", "function pathOf", "function solveSet(", "function subInto", "function subjectPath",
             "const STORIES", "function receipts", "function bySub", "function byElim", "function subPlan", "function elimPlan", "function fitView",
             "function drawPlane", "function renderWork", "function fitWork", "function rowHTML", "let ST = []", "function frameOf", "function clipLine", "const eq2H", "const ptH",
             "function meet(", "function abc(", "const yF", "const xF", "const sF", "function chkH"]:
    if name not in eng: sys.exit(f"build.py: the engine has lost {name!r}")
if "localStorage" in eng: sys.exit("build.py: the engine cut picked up the tool's saved settings (localStorage)")
for bad in ["function draw()", "function setQuestion", "MMTShell("]:
    if bad in eng: sys.exit(f"build.py: the engine cut went past the working into the tool's own page ({bad})")

m = re.search(r"/\* @QUIZ-CSS:.*?\*/(.*?)/\* @QUIZ-CSS-END \*/", t, re.S)
if not m: sys.exit("build.py: the tool's @QUIZ-CSS markers are missing")
root = re.search(r"\n(\s*:root\{ --e1:[^\n]*\})", t)
if not root: sys.exit("build.py: the tool's :root colours (--e1 …) are missing")
tool_css = "/* ---- from the teaching tool (its working, tables and story) ---- */\n" + root.group(1).strip() + "\n" + m.group(1).strip() + "\n"

PARTS = ["t1_head.js", "t2_read.js", "t3_questions.js", "t3b_sub.js", "t3c_elim.js", "t3d_words.js", "t3e_plans.js", "t4_model.js", "t5_marking.js", "t6_card.js", "t7_end.js"]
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
  ("graphically", "graph", "Graphically", "Graphically",
   "Ten questions on simultaneous equations solved with graphs, Sweet to Spicy: pairs that make an equation true, tables of values, where two lines cross, clicking the point that works for both, parallel lines and the same line, estimating a crossing between grid points, and finding a missing number."),
  ("substitution", "sub", "Substitution", "Substitution",
   "Ten questions on solving simultaneous equations by substitution, Sweet to Spicy: put one equation into the other (in brackets), solve, find the other letter, check in both, make a letter the subject first, spot the mistake, and when there is no solution."),
  ("elimination", "elim", "Elimination", "Elimination",
   "Ten questions on solving simultaneous equations by elimination, Sweet to Spicy: receipts as bar models, add or take one equation from the other, multiply first so the terms match, solve, check, spot the mistake, and why every combination goes through the same point."),
  ("word-problems", "words", "Word Problems", "Word problems",
   "Ten questions on simultaneous equations from words, Sweet to Spicy: which equations match the story, let x and y be, write the equations, solve, check the answer in the story, and what the point where the lines cross means."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing all four: graphs, substitution, elimination and word problems, Sweet to Spicy."),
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

# The worksheet creator's core: helpers, the tool's MATHS and TWO LETTERS sections verbatim, then ws_paper.js.
WS_CORE = os.environ.get("TLQ_WS_CORE") or os.path.join(ROOT, "tools", "worksheet-frame", "src", "_tlop_core.js")
ws_head = """  /* =====================================================================
     TWO LINES, ONE POINT: SIMULTANEOUS EQUATIONS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/two-lines-quiz/build.py: these helpers, then the teaching
     tool's MATHS, TWO LETTERS and STEPS sections verbatim (exact fractions, the moves,
     the two-letter equations, substitution, the stories, the receipts, the
     question maker), then ws_paper.js (the paper's own makers, the working
     = under =, the plane, the table and the bar model in mm). Change the tool's
     maths, then re-run build.py.
     ===================================================================== */
  const S = { step:0, pr:1, set:{ ans:"pos", chk:true, why:true, paths:false, graph:true } };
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
