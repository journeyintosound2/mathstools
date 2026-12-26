#!/usr/bin/env python3
"""Build the four Data Analysis B student quizzes and the Two Variables worksheet creator's bank (MA5-DAT-C-02).

    python3 tools/data-b-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . two-variables
    node tools/build-pwa.mjs

The teaching tool Two Variables: Scatter Plots and Lines of Best Fit is cut from its tool-shell source, from the first
helper after `"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT" (maths, state, steps, board,
scenes, the cards on top of the board), and wrapped in a factory of its own, as the Data A build does:
    ENG.tv = (function(HOOK){ …the tool's engine…; return { get makeQ(){…}, … }; })(HOOK);
The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks the
quiz instead (HOOK.hide); the board's one call back into the page (draw, when a card on top of the board changes height)
goes to HOOK.redraw. A fix in the tool reaches the quizzes and the worksheet the next time this runs.

dqb/quiz.js  = parts/b1 … b8, with the engine put in at /*@ENGINES@*/ and pics.js (the scatter plots on the card, shared
               with the worksheet) at /*@PICS@*/.
dqb/quiz.css = the Data A quizzes' look (tools/data-quiz/base.css + quiz-extra.css) + extra.css (the tool's board, the
               cards on top of it, and the new inputs: plot, draw a line, pick a point, fill the gaps).
The worksheet bank (tools/worksheet-frame/src/_dbtv_core.js) = the tool's maths and state (to "THE STEPS"), pics.js, the
quizzes' question makers (parts/b4*), then ws/common.js and ws/tv.js. The page source
(tools/worksheet-frame/src/two-variables.html) comes from the Data A page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("DQB_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "statistics-probability", "data-analysis")
ENGD = os.path.join(OUT, "dqb")
BAR = "  /* =====================================================================\n"
NEED = ["makeQ", "derive", "okQ", "fitOf", "eyeLine", "aboveBelow", "yOn", "lineThrough", "frameOf", "niceRead", "BV", "BVI", "CZ", "CZI", "QB",
        "GDESC", "CANDW", "CANDT", "unitIn", "XN", "vs", "strengthOf", "outlierOf", "makeSet", "gallerySet", "galPoints", "sortSet", "causeSet"]
NEED_BOARD = ["buildSteps", "sceneAt", "renderBoard", "layoutBoard", "renderOverlay", "sentenceParts", "tipOf"]

def engine(key, fname, need, upto="THE WORKING, THE QUESTION CARD, THE STEP TEXT"):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){"))
    a = t.index("\n", a) + 1
    end = BAR + "     " + upto
    if t.count(end) != 1: sys.exit(f"build.py: {fname} should have one {upto} section")
    e = t[a:t.index(end)]
    if not e.startswith("  const $ = id => document.getElementById(id);\n"): sys.exit(f"build.py: {fname}: the first helper should be $")
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n  const draw = () => HOOK.redraw();\n", 1)
    # the quiz sizes the board itself on a laptop: the tool's own "board grows for a tall overlay" only on a phone
    g = "  function growForOverlay(B){\n"
    if g in e: e = e.replace(g, g + "    if(HOOK.noGrow && window.innerWidth > 700) return;\n", 1)
    i = e.index("  const STORE = ")
    j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S)
    if not m: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
    e = e[:i] + stand + "  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    if "localStorage" in e or "location." in e: sys.exit(f"build.py: {fname}: the engine still reads the address or saved settings")
    for n in need:
        if not re.search(r"^  (?:function|const|let)\s+" + n + r"\b", e, re.M): sys.exit(f"build.py: {fname} has lost {n!r}")
    for bad in ["function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {fname}: the cut went past the engine ({bad})")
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

engines = "const ENG = {};\n" + engine("tv", "two-variables.html", NEED + NEED_BOARD)
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()
MAKERS = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in ["b4_items.js", "b4a_vc.js", "b4b_sl.js", "b4c_dp.js"])

# ---------- the worksheet creator's bank: the tool's maths and state only (to "THE STEPS"), the pictures, the quiz's makers, the paper
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
"""
B2 = open(os.path.join(HERE, "parts", "b2_engine.js"), encoding="utf-8").read()
B2 = B2[B2.index("const TV = ENG.tv"):]
ALLENG = engine("tv", "two-variables.html", NEED, "THE STEPS")
WSD = os.path.join(HERE, "ws")
body = ("  /* =====================================================================\n"
        "     DATA ANALYSIS B: TWO VARIABLES — THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/data-b-quiz/build.py: the teaching tool's maths and state, cut from its tool-shell source\n"
        "     and wrapped as ENG.tv; pics.js; the quizzes' question makers (parts/b4*); then ws/common.js and ws/tv.js\n"
        "     (the paper's own makers). Change the tool's maths or these files, then re-run build.py and\n"
        "     tools/worksheet-frame/rebuild.py . two-variables\n"
        "     ===================================================================== */\n"
        "  const HOOK = { $:() => null, hide:(k, s) => s, redraw:() => {} };\n  const ENG = {};\n" + ALLENG + PICS + WSPRE + B2 + MAKERS +
        open(os.path.join(WSD, "common.js"), encoding="utf-8").read() + open(os.path.join(WSD, "tv.js"), encoding="utf-8").read())
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "_dbtv_core.js"), "w", encoding="utf-8").write(body)

TOOLURL = "/interactive-tools/stage-5/statistics-probability/two-variables/"
QUIZURL = "/online-quizzes/stage-5/statistics-probability/data-analysis/"
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + open(os.path.join(WSD, "paper.css"), encoding="utf-8").read()
h = (TPL.replace("@TITLE@", "Data Analysis B: Two Variables")
     .replace("@DESC@", "Differentiated A4 worksheets on data with two numerical variables (Stage 5, MA5-DAT-C-02), from the Two Variables: Scatter Plots and Lines of Best Fit teaching tool: one variable or two and which goes across, an association that is not a cause (the third variable), plotting a scatter plot from a table on a printed grid, choosing and drawing a line of best fit by eye, outliers, describing the direction, strength and form, matching scatter plots to descriptions, predicting inside and outside the data, working backwards, and why a prediction can be wrong. Sweet to Spicy, with an answer key that draws every plot and line.")
     .replace("@SUBTITLE@", f'Printable A4 worksheets from the <a href="{TOOLURL}">Two Variables: Scatter Plots and Lines of Best Fit</a> teaching tool and its Student Quizzes (<a href="{QUIZURL}variables-and-cause.html">Variables and Cause</a>, <a href="{QUIZURL}scatter-plots.html">Scatter Plots and Lines of Best Fit</a>, <a href="{QUIZURL}describe-and-predict.html">Describe and Predict</a>). Stage 5, <b>MA5-DAT-C-02</b>. One question runs through the paper: <b>does one change with the other?</b> A scatter plot shows the pairs, a line of best fit drawn by eye shows the trend, and a prediction is only as good as the data around it. An association is not a cause.')
     .replace("@LEVELNOTE@", "<b>Sweet</b>: axes from 0, a few points on grid lines, one variable or two, positive or negative. <b>Mild</b>: the strength by eye, a scale with a zigzag, the line of best fit with a count above and below. <b>Medium</b>: more points, outliers, working backwards, the third variable. <b>Spicy</b>: choose your own scales, a far prediction that turns impossible, spot the mistake.")
     .replace("@SPACENOTE@", "<b>Faded by level</b>: at Sweet and Mild the grids have their scales printed and the descriptions are words to circle or a sentence with gaps. At Medium the grids have the axes only; at Spicy a blank grid, and the sentences are written on lines.")
     .replace("@TYPENOTE@", "The order is the teaching tool's tabs: <b>one or two?</b> (A–C), <b>plot it</b> (D), <b>line of best fit</b> (E–G), <b>describe it</b> (H–I), <b>predict</b> (J–L), then mistakes. Sections marked <b>extra</b> are off until ticked: the equation of the line (Path), and a page to collect and plot the class's own data.")
     .replace("@EXNOTE@", "The worked example plots arm span and height for six students, draws a line of best fit by eye through the middle (three points above, three below), describes it (a strong positive linear association) and predicts a height from an arm span inside the data.")
     .replace("/*@PAPER_CSS@*/", PCSS))
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "two-variables.html"), "w", encoding="utf-8").write(h)
if os.environ.get("DQB_ENGINES"):
    open(os.environ["DQB_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

PARTS = sorted(p for p in os.listdir(os.path.join(HERE, "parts")) if p.endswith(".js"))
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
js = src.replace("/*@ENGINES@*/", engines).replace("/*@PICS@*/", PICS)
js = calc.js(js)
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(HERE, "extra.css"), encoding="utf-8").read())
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("variables-and-cause", "vc", "Variables and Cause", "Variables and cause",
   "Ten questions on data with two variables, Sweet to Spicy: one numerical variable or two, which variable goes across (the independent variable) and which goes up, which graph to use, reading a dot as a pair, an association that is not a cause, the third variable that explains it, how to test for a cause, and spot the mistake."),
  ("scatter-plots", "sl", "Scatter Plots and Lines of Best Fit", "Scatter plots and lines of best fit",
   "Ten questions on scatter plots and lines of best fit, Sweet to Spicy: plotting pairs from a table by clicking the grid, choosing the scales and why an axis has a zigzag, choosing the best line from three, what is wrong with a line, drawing a line of best fit by eye with two handles, points above and below, outliers and what they do to the line, the mean point, and spot the mistake."),
  ("describe-and-predict", "dp", "Describe and Predict", "Describe and predict",
   "Ten questions on describing and using a scatter plot, Sweet to Spicy: the direction, the strength by eye and the form, describing it in a sentence, matching scatter plots, steeper is not stronger, predicting from a line of best fit inside the data (interpolation) and outside it (extrapolation), working backwards, how sure a prediction is, why a prediction can be wrong, and spot the mistake."),
  ("data-b-mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing variables and cause, scatter plots and lines of best fit, and describing and predicting, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
shell = calc.html(shell, "For a list of numbers, press MODE then 2. x̄ is the mean.")
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"').replace("data-b-data-b-", "data-b-")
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
