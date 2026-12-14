#!/usr/bin/env python3
"""Build the six Keep It True student quizzes.

    python3 tools/keep-it-true-quiz/build.py          (from the repo root, or anywhere)

kitq/quiz.js = parts/k1_head.js … k7_end.js joined, with the teaching tool's maths, steps and board put in at
               /*@ENGINE@*/. They are cut from tools/tool-shell/src/keep-it-true.html by their section comments, so a fix
               in the tool reaches the quizzes the next time this runs. The tool passes its step words through
               HIDE(kind, s); in the tool HIDE changes nothing. Each hook is asserted here.
kitq/quiz.css = base.css (the shared quiz look) + quiz-extra.css.
The six pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.environ.get("KITQ_TOOL") or os.path.join(ROOT, "tools", "tool-shell", "src", "keep-it-true.html")
OUT = os.environ.get("KITQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "keep-it-true")
ENG = os.path.join(OUT, "kitq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]
def cut_to(start, end_text):
    s = BAR + start
    if t.count(s) != 1 or t.count(end_text) != 1: sys.exit(f"build.py: the tool should have one {start!r} section ending at {end_text!r}")
    i = t.index(s); j = t.index(end_text, i)
    return t[i:j]
def cut_from(marker, end):
    if t.count(marker) != 1: sys.exit(f"build.py: the tool should have one {marker!r} (did it change?)")
    i = t.index(marker); j = t.index(BAR + end, i)
    return t[i:j]

eng = "\n".join([
    cut("     MATHS (", "     STATE AND SETTINGS"),
    cut("     THE QUESTION BEING SHOWN", "     THE BOARD ("),
    cut("     THE BOARD (", "     MOTION, QUESTIONS"),
])
for hook, n in [('HIDE("tip:" + id', 1), ('HIDE("t:" + id', 1)]:
    c = eng.count(hook)
    if c != n: sys.exit(f"build.py: expected {n} of {hook!r} in the tool's engine, found {c}")
for name in ["function makeQ", "function okQ", "function derive", "function pathOf", "function plan", "function applyMove", "function parseMove", "function solveSet",
             "function buildSteps", "function stepText", "function bridgeOf", "function renderBoard", "function changedSides", "const pillH", "function fpH",
             "chooserRoom(W)", "const STORIES", "const FORMULAS", "function lcdOf", "function denomsOf", "function moveSay", "const subSideH",
             "function makeLit", "function litDerive", "const litMisAll", "function litRows", "function parseLit", "function lpath", "function lfloat",
             "function addTL", "function addBuild", "function solveSet", "const FLIPR", "function litChain", "const lbuildH"]:
    if name not in eng: sys.exit(f"build.py: the engine has lost {name!r}")
if "localStorage" in eng: sys.exit("build.py: the engine cut picked up the tool's saved settings (localStorage)")
# an inequality's truth line and the build's undo arrows would show the answer: the quiz decides when they appear
for hook, n in [("!truthOn()", 1), ("buildUndo()", 3)]:
    c = eng.count(hook)
    if c != n: sys.exit(f"build.py: expected {n} of {hook!r} in the tool's board, found {c}")
if "function truthOn" in eng or "function buildUndo" in eng: sys.exit("build.py: the engine cut picked up the tool's own truthOn/buildUndo (they belong to the motion section)")

PARTS = ["k1_head.js", "k2_read.js", "k3_questions.js", "k3b_ineq.js", "k3c_subject.js", "k4_model.js", "k5_marking.js", "k6_card.js", "k7_end.js"]
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("choose-the-move", "moves", "Choose the Move", "Choose the move",
   "Ten questions on solving linear equations, Sweet to Spicy: what was done to both sides, the next line of working, two-step equations, brackets, x on both sides, how many answers, checking a number, spot the mistake and two ways to the same answer."),
  ("clear-the-fractions", "fractions", "Clear the Fractions", "Clear the fractions",
   "Ten questions on equations with fractions, Sweet to Spicy: the lowest common denominator, multiplying every term, one fraction, a fraction each side, two and three fractions, spot the mistake and the missing number."),
  ("words-and-formulas", "words", "Words and Formulas", "Words and formulas",
   "Ten questions on equations from words and formulas, Sweet to Spicy: which equation matches the story, solving a story, substituting into a formula and solving for the letter that is left."),
  ("inequalities", "ineq", "Inequalities", "Inequalities",
   "Ten questions on solving linear inequalities, Sweet to Spicy: reading and drawing them on a number line, testing a number, when the sign turns round (multiplying or dividing by a negative), the largest whole number, spot the mistake and two ways to the same answer."),
  ("change-the-subject", "subject", "Change the Subject", "Change the subject",
   "Ten questions on changing the subject of a formula, Sweet to Spicy: the first move, the same formula with numbers and with letters, typing the new formula, using it, checking a formula with numbers, squares and square roots, the subject in two places and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing all five: choosing the moves, clearing fractions, words and formulas, inequalities and changing the subject, Sweet to Spicy."),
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
        # keep the generated menu (build-links writes it; a rebuild must not wipe it)
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+", len(PAGES), "pages")

# The worksheet creator's core (tools/worksheet-frame/src/_kit_core.js): a few helpers, the tool's MATHS
# section verbatim, then the worksheet's own bank (ws_paper.js). Rebuild the page after this with
# python3 tools/worksheet-frame/rebuild.py . keep-it-true
WS_CORE = os.environ.get("KITQ_WS_CORE") or os.path.join(ROOT, "tools", "worksheet-frame", "src", "_kit_core.js")
ws_head = """  /* =====================================================================
     KEEP IT TRUE: SOLVING EQUATIONS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/keep-it-true-quiz/build.py: these helpers, then the
     teaching tool's MATHS section verbatim (exact fractions, the moves, the
     planner, the questions, stories and formulas), then ws_paper.js (the
     paper's own makers, the working = under =, the double number line and
     the bar model in mm). Change the tool's maths, then re-run build.py.
     ===================================================================== */
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const wpick = list => { let t = 0; list.forEach(x => { t += x[1]; }); let r = Math.random() * t; for(const x of list){ r -= x[1]; if(r <= 0) return x[0]; } return list[list.length - 1][0]; };
  const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const word = n => WORD[n] || String(n);
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const listAnd = a => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];

"""
core = ws_head + cut("     MATHS (", "     STATE AND SETTINGS") + open(os.path.join(HERE, "ws_paper.js"), encoding="utf-8").read()
open(WS_CORE, "w", encoding="utf-8").write(core)
print("wrote", os.path.relpath(WS_CORE, ROOT), len(core))

