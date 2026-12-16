#!/usr/bin/env python3
"""Build the four Zero Product student quizzes.

    python3 tools/zero-product-quiz/build.py          (from the repo root, or anywhere)

zpq/quiz.js  = parts/z1_head.js … z7_end.js joined, with the teaching tool's maths, steps, board typesetter, plane,
               area model and working put in at /*@ENGINE@*/. They are cut from tools/tool-shell/src/zero-product.html by
               their section comments, so a fix in the tool reaches the quizzes the next time this runs. The tool's quiz
               hooks (the section bars and the functions the quiz calls) are asserted here.
zpq/quiz.css = base.css (the shared quiz look) + kit-extra.css (Keep It True's quiz card) + the tool's own CSS for the
               working (between its @QUIZ-CSS markers, and its "or" rows) + quiz-extra.css.
The four pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
It ALSO writes tools/worksheet-frame/src/_zp_core.js (the worksheet's bank): helpers, the tool's MATHS, SIDES AS
GRAPHS, ZERO PRODUCT and STEPS sections (so the answer key is the tool's own working), then ws_paper.js. Rebuild the
worksheet after this:  python3 tools/worksheet-frame/rebuild.py . zero-product
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.environ.get("ZPQ_TOOL") or os.path.join(ROOT, "tools", "tool-shell", "src", "zero-product.html")
OUT = os.environ.get("ZPQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "zero-product")
ENG = os.path.join(OUT, "zpq")

t = open(TOOL, encoding="utf-8").read()
BAR = "  /* =====================================================================\n"
def cut(start, end):
    s, e = BAR + start, BAR + end
    if t.count(s) != 1: sys.exit(f"build.py: the tool should have one {start!r} section (did it change?)")
    if t.count(e) != 1: sys.exit(f"build.py: the tool should have one {end!r} section (did it change?)")
    i = t.index(s); j = t.index(e, i)
    return t[i:j]

eng = cut("     MATHS (", "     THE WORDS, THE CARD, MOTION")
for name in ["function makeQ(", "function derive(", "function deriveT1", "function deriveT23", "function deriveT4", "function factorOf", "function splitOf", "function fillZ", "function fillE", "function fillM",
             "function formulaAns", "function bestDoor", "const STORIES", "const FORMS", "function zpTail", "function factorSteps", "const qSig", "const fnPoly",
             "function drawPlane", "function drawArea", "function renderWork", "function fitWork", "function rowHTML", "let ST = []", "function frameOf",
             "const fnS", "const spV", "const fnQuad", "function rootH", "const RAD", "const dec2", "function polyH", "function prodH", "function fH(", "const par ", "function surd"]:
    if name not in eng: sys.exit(f"build.py: the engine has lost {name!r}")
if "localStorage" in eng: sys.exit("build.py: the engine cut picked up the tool's saved settings (localStorage)")
for bad in ["function draw()", "function setQuestion", "MMTShell("]:
    if bad in eng: sys.exit(f"build.py: the engine cut went past the working into the tool's own page ({bad})")

m = re.search(r"/\* @QUIZ-CSS:.*?\*/(.*?)/\* @QUIZ-CSS-END \*/", t, re.S)
if not m: sys.exit("build.py: the tool's @QUIZ-CSS markers are missing")
orc = re.search(r"/\* the working: a factor is 0, or the other is \(two branches side by side\) \*/(.*?)\n\s*\.wStory \.lv\{", t, re.S)
if not orc: sys.exit("build.py: the tool's CSS for the \"or\" rows (a factor is 0, or the other is) is missing")
root = re.search(r"\n(\s*:root\{ --e1:[^\n]*\})", t)
if not root: sys.exit("build.py: the tool's :root colours (--e1 …) are missing")
tool_css = "/* ---- from the teaching tool (its working, tables, roots and \"or\" rows) ---- */\n" + root.group(1).strip() + "\n" + m.group(1).strip() + "\n" + orc.group(1).strip() + "\n"

PARTS = ["z1_head.js", "z2_read.js", "z3_questions.js", "z3b_nm.js", "z3c_cm.js", "z3e_plans.js", "z4_model.js", "z5_marking.js", "z6_card.js", "z7_end.js"]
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
  ("zero-product-and-monic", "zp", "monic", "Zero Product and Monic", "Zero product and monic",
   "Ten questions on the zero product and monic quadratics, Sweet to Spicy: a product is 0 only if a factor is 0, (x − 2)(x − 5) = 0, x(x − 4) = 0 and (x − 3)² = 0, two numbers that multiply and add, factorise then solve, make one side 0 first, x² = 5x (don't divide by x), = a number that isn't 0, word problems that check the answer fits, and an equation from its answers."),
  ("non-monic", "nm", "non-monic", "Non-monic", "Non-monic",
   "Ten questions on non-monic quadratic equations, Sweet to Spicy: (2x − 3)(x + 4) = 0 with a fraction answer, divide every term first, × (−1) when x² is negative, a × c and the two numbers, factorise ax² + bx + c (fully, with the common factor), solve, and spot the mistake."),
  ("choose-a-method", "cm", "choose-a-method", "Choose a Method", "Choose a method",
   "Ten questions on solving quadratics by the best method, Sweet to Spicy: the quick test b² − 4ac, how many answers, which method is quickest, factorise, complete the square, the quadratic formula (exact surds and 2 decimal places), no answer, a ball thrown up and a path round a lawn, and equations reducible to quadratics."),
  ("mixed", "mix", "mixed", "Mixed", "Mixed",
   "Ten questions mixing all three: the zero product and monic quadratics, non-monic quadratics, and choosing a method, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, tid, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug).replace("@TID@", tid)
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

# The worksheet creator's core: helpers, the tool's MATHS … STEPS sections verbatim, then ws_paper.js.
WS_CORE = os.environ.get("ZPQ_WS_CORE") or os.path.join(ROOT, "tools", "worksheet-frame", "src", "_zp_core.js")
ws_head = """  /* =====================================================================
     ZERO PRODUCT: QUADRATIC EQUATIONS — THE WORKSHEET'S BANK (built file: do not edit)
     Written by tools/zero-product-quiz/build.py: these helpers, then the teaching
     tool's MATHS, SIDES AS GRAPHS, ZERO PRODUCT and STEPS sections verbatim (exact
     fractions, the factorising, the question makers, the formula, the steps and
     the working rows), then ws_paper.js (the paper's own makers, the area model
     and the graphs in mm). Change the tool's maths, then re-run build.py.
     ===================================================================== */
  const S = { step:0, pr:1, door:"best", set:{ tab:1, nums:false, tryv:false, chk:true, disc:true, many:false } };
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
