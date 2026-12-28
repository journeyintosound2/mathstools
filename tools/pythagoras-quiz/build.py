#!/usr/bin/env python3
"""Build the four Pythagoras student quizzes and the Pythagoras' Theorem (Squares on the Sides) worksheet creator's bank
(Stage 4, MA4-PYT-C-01).

    python3 tools/pythagoras-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . squares-on-the-sides
    node tools/build-pwa.mjs

The teaching tool Squares on the Sides, as it was before 28 December 2026, is cut from its frozen source
(tools/tool-shell/src/squares-on-the-sides-find-a-side.html, which also makes the page find-a-side.html beside the tool), from the first helper after `"use strict";`
to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT" (the maths, the questions and their contexts, the state,
the steps, the board and the cards on top of the board), and wrapped in a factory of its own, as the Trigonometry builds do:
    ENG.sq = (function(HOOK){ …the tool's engine…; return { get makeQ(){…}, … }; })(HOOK);
The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks
the quiz instead (HOOK.hide). A fix in the tool reaches the quizzes and the worksheet the next time this runs.

pyq/quiz.js  = parts/c1 … c8, with the engine put in at /*@ENGINES@*/ and pics.js (the triangles, the squares on their
               sides, the tilted square on a grid and the cut-and-move puzzle; shared with the worksheet) at /*@PICS@*/.
pyq/quiz.css = the Data quizzes' look (tools/data-quiz/base.css + quiz-extra.css) + the tool's own CSS (its board and
               cards, copied from its source) + extra.css.
The worksheet bank (tools/worksheet-frame/src/_sqs_core.js) = the same engine, pics.js, the quizzes' question makers
(parts/c4*), then ws/common.js and ws/py.js. The page source (tools/worksheet-frame/src/squares-on-the-sides.html)
comes from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("PYQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space", "squares-on-the-sides")
ENGD = os.path.join(OUT, "pyq")
TOOL = "squares-on-the-sides-find-a-side.html"   # frozen on 28 December 2026: the tool itself was rebuilt, and the quizzes stay as they are until they are reworked
BAR = "  /* =====================================================================\n"
NEED = ["makeQ", "derive", "okQ", "CTX4", "CTXI", "CTX5", "triads", "PRIM", "hypOf", "triPts", "orient", "perigal", "sqOn", "rootOf", "between",
        "calcShow", "numKeys", "vs", "fx", "sqv", "rx", "r1", "r2", "isInt", "gcd", "dec1", "inR", "prob6Text", "keysHTML", "keysText", "ORIG", "DEFQ", "qSig"]
NEED_BOARD = ["buildSteps", "sceneAt", "renderBoard", "layoutBoard", "renderOverlay", "tipOf"]
HOOKS = ['HIDE("tip:" + id, tip)', 'HIDE("v:x", vs(R.ex))', 'HIDE("v:x", fx(R.x, DP()))', 'HIDE("v:cres", R.cres)', 'HIDE("v:c2", right ?',
         'HIDE("v:a2", vs(sqv(a)))', 'HIDE("v:c", cS != null', 'HIDE("v:c2", vs(R.c2))', 'HIDE("v:cres", calcShow', 'HIDE("v:g", gS)', 'HIDE("v:fin"']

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
    stand = m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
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

engines = "const ENG = {};\n" + engine("sq", TOOL, NEED + NEED_BOARD)
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()
MAKERS = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in ["c4_items.js", "c4a_thm.js", "c4b_side.js", "c4c_conv.js"])
TSRC = open(os.path.join(SRC, TOOL), encoding="utf-8").read()
a = TSRC.index("/* ================= Squares on the Sides")
TOOLCSS = TSRC[a:TSRC.index("/* the calculator, docked beside the board */", a)]

# ---------- the worksheet creator's bank: the tool's engine, the pictures, the quiz's makers, the paper
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
"""
C2 = open(os.path.join(HERE, "parts", "c2_engine.js"), encoding="utf-8").read()
C2 = C2[C2.index("const SQ = ENG.sq"):]
C3 = open(os.path.join(HERE, "parts", "c3_inputs.js"), encoding="utf-8").read()
WSD = os.path.join(HERE, "ws")
body = ("  /* =====================================================================\n"
        "     PYTHAGORAS' THEOREM — THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/pythagoras-quiz/build.py: the teaching tool's engine (Squares on the Sides), cut from its\n"
        "     tool-shell source and wrapped as ENG.sq; pics.js; the quizzes' question makers (parts/c4*); then\n"
        "     ws/common.js and ws/py.js (the paper's own makers). Change the tool's maths or these files, then re-run\n"
        "     build.py and tools/worksheet-frame/rebuild.py . squares-on-the-sides\n"
        "     ===================================================================== */\n"
        "  const HOOK = { $:() => null, hide:(k, s) => s, redraw:() => {} };\n" + engines + PICS + WSPRE + C2 + C3 + MAKERS +
        open(os.path.join(WSD, "common.js"), encoding="utf-8").read() + open(os.path.join(WSD, "py.js"), encoding="utf-8").read())
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "_sqs_core.js"), "w", encoding="utf-8").write(body)

TOOLURL = "/interactive-tools/stage-4/measurement-space/squares-on-the-sides/"
QUIZURL = "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/"
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + open(os.path.join(WSD, "paper.css"), encoding="utf-8").read()
h = (TPL.replace("@TITLE@", "Pythagoras' Theorem")
     .replace("@DESC@", "Differentiated A4 worksheets on Pythagoras' theorem (Stage 4, MA4-PYT-C-01), from the Squares on the Sides teaching tool: the hypotenuse, the squares on the sides (areas, and the tilted square on a grid), the cut-and-move proof to cut out and paste, the theorem in symbols and in words, finding the hypotenuse and a shorter side (whole numbers, decimals and exact square roots), between which whole numbers, is it right-angled? (the converse), Pythagorean triads, practical problems drawn first, and spot the mistake. Triangles and squares drawn in mm, Sweet to Spicy, with an answer key and the working.")
     .replace("@SUBTITLE@", f'Printable A4 worksheets from the <a href="{TOOLURL}">Squares on the Sides</a> teaching tool and its Student Quizzes (<a href="{QUIZURL}the-theorem.html">The Hypotenuse and the Theorem</a>, <a href="{QUIZURL}find-a-side.html">Find a Side</a>, <a href="{QUIZURL}right-angled.html">Right-Angled?</a>). Stage 4, <b>MA4-PYT-C-01</b>. One idea runs through the paper: <b>the two smaller squares together make the square on the hypotenuse.</b> Find the hypotenuse first (opposite the right angle, the longest side), then add the squares, or take one away. Every triangle is drawn to scale in mm.')
     .replace("@LEVELNOTE@", "<b>Sweet</b>: whole-number sides from Pythagorean triads, areas to count or add, the usual way round, a frame for the working. <b>Mild</b>: triangles turned round, any whole-number sides (answers to 1 decimal place), finding a shorter side, between which whole numbers. <b>Medium</b>: decimal sides, 1 or 2 decimal places, exact answers as square roots, the converse with acute and obtuse triangles, problems in words. <b>Spicy</b>: two steps, triads to complete, diagrams to draw first, spot the mistake.")
     .replace("@SPACENOTE@", "<b>Faded by level</b>: at Sweet a frame for every step (the squares, add or take away, the square root); at Mild the equation and the answer; at Medium and Spicy lines for the working. Problems have their picture drawn at Sweet and Mild; at Medium and Spicy a box to draw it in.")
     .replace("@TYPENOTE@", "The order is the teaching tool's tabs: <b>the hypotenuse</b> (A), <b>squares on the sides</b> (B–C), <b>cut and move</b> (D), <b>the theorem</b> (E), <b>find a side</b> (F–H), <b>right-angled?</b> and <b>triads</b> (I–J), <b>problems</b> (K) and <b>spot the mistake</b> (L). Fluency (M) is off until ticked.")
     .replace("@EXNOTE@", "The worked example is the ladder: 5 m long with its foot 1.4 m from the wall. The ladder is the hypotenuse (opposite the right angle), so 5² = h² + 1.4², h² = 25 − 1.96 = 23.04 and h = √23.04 = 4.8 m.")
     .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
     .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS))
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "squares-on-the-sides.html"), "w", encoding="utf-8").write(h)
if os.environ.get("PYQ_ENGINES"):
    open(os.environ["PYQ_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

PARTS = sorted(p for p in os.listdir(os.path.join(HERE, "parts")) if p.endswith(".js"))
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
js = src.replace("/*@ENGINES@*/", engines).replace("/*@PICS@*/", PICS)
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + TOOLCSS + "\n" + open(os.path.join(HERE, "extra.css"), encoding="utf-8").read())
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("the-theorem", "thm", "The Hypotenuse and the Theorem", "The hypotenuse and the theorem",
   "Ten questions on the hypotenuse and Pythagoras' theorem, Sweet to Spicy: click the hypotenuse in any orientation, why it is the longest side, the areas of the squares on the sides, the tilted square on a grid, the cut-and-move proof as a puzzle (drag the pieces into the square on the hypotenuse), the theorem in symbols for any letters and in words, contexts, and spot the mistake."),
  ("find-a-side", "side", "Find a Side", "Find a side",
   "Ten questions finding a side of a right-angled triangle with Pythagoras' theorem, Sweet to Spicy: the hypotenuse (add the squares) and a shorter side (take one away), whole numbers, decimals to 1 or 2 decimal places and exact square roots, between which whole numbers, which equation finds x, ladders, ramps, kites, screens and gates, problems in words, and spot the mistake."),
  ("right-angled", "conv", "Right-Angled?", "Right-angled?",
   "Ten questions on the converse of Pythagoras' theorem and Pythagorean triads, Sweet to Spicy: which side to test, square the sides and compare, is it right-angled, acute or obtuse, which angle is the right angle, is it a triad, complete a triad, builders and shade sails, and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing the hypotenuse and the theorem, finding a side and the converse, Sweet to Spicy."),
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
