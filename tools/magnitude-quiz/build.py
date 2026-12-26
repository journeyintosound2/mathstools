#!/usr/bin/env python3
"""Build the four Numbers of Any Magnitude student quizzes.

    python3 tools/magnitude-quiz/build.py          (from the repo root, or anywhere)

The three teaching tools (Scientific Notation: The Size Line, Rounding and Significant Figures, Absolute and Percentage
Error) are each cut from their tool-shell source, from the first helper after `"use strict";` to the section
"THE WORKING, THE QUESTION CARD, THE STEP TEXT" (maths, state, steps, board, scenes), and wrapped in a factory of its own:
    ENG.sn = (function(HOOK){ …the tool's engine…; return { get makeQ(){…}, … }; })(HOOK);
so the three can share one page (the Mixed quiz) without their names clashing. In each cut the saved settings and the
page address are replaced with plain stand-ins, and the tool's HIDE (identity in the tool) asks the quiz instead
(HOOK.hide). A fix in a tool reaches the quizzes the next time this runs.

nmq/quiz.js  = parts/m1_head.js … m8_end.js, with the three engines put in at /*@ENGINES@*/.
nmq/quiz.css = base.css (the shared quiz look) + quiz-extra.css.
The four pages are shell.html with their scope, title and tool name; each gets ?v= stamps.
"""
import hashlib, os, re, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("NMQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "magnitude")
ENGD = os.path.join(OUT, "nmq")
BAR = "  /* =====================================================================\n"

TOOLS = [("sn", "scientific-notation.html", ["makeQ", "derive", "okQ", "buildSteps", "sceneAt", "renderBoard", "layoutBoard", "sciOf", "PRE", "OBJ", "CALC4"]),
         ("rsf", "rounding-significant-figures.html", ["makeQ", "derive", "okQ", "buildSteps", "sceneAt", "renderBoard", "layoutBoard", "rounding", "sfInfo", "CTX1", "CTX3"]),
         ("err", "absolute-percentage-error.html", ["makeQ", "derive", "okQ", "buildSteps", "sceneAt", "renderBoard", "layoutBoard", "INST", "CMP", "GIVEN", "pctOf", "errOf"])]

def engine(key, fname, need, upto="THE WORKING, THE QUESTION CARD, THE STEP TEXT"):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){"))
    a = t.index("\n", a) + 1
    end = BAR + "     " + upto
    if t.count(end) != 1: sys.exit(f"build.py: {fname} should have one {upto} section")
    b = t.index(end)
    e = t[a:b]
    dm = "  /* ---------------- dragging the estimate (tab 1) ---------------- */"
    if dm in e: e = e[:e.index(dm)]        # the quiz turns the estimate step off: no dragging on its board
    if not e.startswith("  const $ = id => document.getElementById(id);\n"): sys.exit(f"build.py: {fname}: the first helper should be $")
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n", 1)
    # the saved settings and the address: plain stand-ins
    i = e.index("  const STORE = ")
    j = e.index("  const HIDE = (k, s) => s;\n")
    block = e[i:j]
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", block, re.S)
    if not m: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
    e = e[:i] + stand + "  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    if "localStorage" in e or "location." in e: sys.exit(f"build.py: {fname}: the engine still reads the address or saved settings")
    for n in need:
        if not re.search(r"^  (?:function|const|let)\s+" + n + r"\b", e, re.M): sys.exit(f"build.py: {fname} has lost {n!r}")
    for bad in ["function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {fname}: the cut went past the engine ({bad})")
    names = set(re.findall(r"^  (?:function|const|let)\s+([A-Za-z_$][\w$]*)", e, re.M))
    # a one-line declaration of several names (let ST = [], IDX = {}, WL = [];): every name, split at the top-level commas
    for m in re.finditer(r"^  (?:const|let) (.*);$", e, re.M):
        s, depth, start, parts, q = m.group(1), 0, 0, [], None
        for i, ch in enumerate(s):
            if q:
                if ch == q and s[i - 1] != "\\": q = None
                continue
            if ch in "\"'`": q = ch
            elif ch in "([{": depth += 1
            elif ch in ")]}": depth -= 1
            elif ch == "," and depth == 0: parts.append(s[start:i]); start = i + 1
        parts.append(s[start:])
        for part in parts[1:]:
            mm = re.match(r"\s*([A-Za-z_$][\w$]*)\s*=", part)
            if mm: names.add(mm.group(1))
    names = sorted(names)
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    extra = "      reset(){ lastSvg = \"\"; },\n" if "let lastSvg" in e else ""
    return (f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n" + e.rstrip() +
            f"\n  return {{\n{extra}{api}\n  }};\n}})(HOOK);\n")

engines = "const ENG = {};\n" + "".join(engine(*x) for x in TOOLS)

# ---------- the three worksheet creators' banks: each tool's maths and state only (to "THE STEPS"), then the paper's own makers
WSD = os.path.join(HERE, "ws")
WS = [("sn", "nmsn", "Scientific Notation"), ("rsf", "nmrs", "Rounding and Significant Figures"), ("err", "nmer", "Absolute and Percentage Error")]
for key, core, title in WS:
    fname, need = [(f, [n for n in nd if n in ("makeQ", "derive", "okQ") or n.isupper() or n in ("sciOf", "rounding", "sfInfo", "pctOf", "errOf")]) for k, f, nd in TOOLS if k == key][0]
    e = engine(key, fname, need, "THE STEPS")
    if key == "sn":      # the Size Line's maths section is smaller: the decimal helpers come from the rounding tool's
        e += engine("rsf", "rounding-significant-figures.html", ["makeQ", "derive", "okQ"], "THE STEPS")
    body = (f"  /* =====================================================================\n"
            f"     NUMBERS OF ANY MAGNITUDE: {title.upper()} — THE WORKSHEET'S BANK (built file: do not edit)\n"
            f"     Written by tools/magnitude-quiz/build.py: the teaching tool's maths and state, cut from its tool-shell\n"
            f"     source and wrapped as ENG.{key}, then ws/common.js and ws/{key}.js (the paper's own makers and pictures).\n"
            f"     Change the tool's maths or the ws files, then re-run build.py and tools/worksheet-frame/rebuild.py.\n"
            f"     ===================================================================== */\n"
            "  const HOOK = { $:() => null, hide:(k, s) => s };\n  const ENG = {};\n" + e +
            open(os.path.join(WSD, "common.js"), encoding="utf-8").read() + open(os.path.join(WSD, key + ".js"), encoding="utf-8").read())
    open(os.path.join(ROOT, "tools", "worksheet-frame", "src", f"_{core}_core.js"), "w", encoding="utf-8").write(body)

# ---------- the three worksheet pages' sources (tools/worksheet-frame/src/<slug>.html) from ws/page.html
TOOLURL = "/interactive-tools/stage-5/measurement-space/"
QUIZURL = "/online-quizzes/stage-5/measurement-space/magnitude/"
PAGESW = {
  "sn": ("scientific-notation", "Numbers of Any Magnitude: Scientific Notation",
    "Differentiated A4 worksheets on scientific notation and prefixes (Stage 5, MA5-MAG-C-01), from the Scientific Notation: The Size Line teaching tool: the digits travel past a point that stays still (a place value strip), writing very big and very small numbers in scientific notation and back, calculator displays, prefixes as steps of × 10, putting numbers in order (the power first), multiplying and dividing, problems with light, cells and planets, how many times bigger, and spot the mistake. Sweet to Spicy, with an answer key that draws the move and gives the reason.",
    f'Printable A4 worksheets from the <a href="{TOOLURL}scientific-notation/">Scientific Notation: The Size Line</a> teaching tool and its <a href="{QUIZURL}scientific-notation.html">Student Quiz</a>. Stage 5, <b>MA5-MAG-C-01</b>. One idea runs through the paper: <b>the digits travel, the point stays still</b>. Every step on the size line is × 10, so the power says how many places the first digit moves, and a prefix is a number of those steps.',
    "<b>Sweet</b>: big numbers, km to m, whole front numbers. <b>Mild</b>: small numbers (negative powers), µ, dividing. <b>Medium</b>: measurements with a prefix, calculator displays, tidying the answer, numbers in order with some decimals. <b>Spicy</b>: estimate first, real problems to 3 significant figures, numbers that aren't in scientific notation yet.",
    "<b>Faded by level</b>: at Sweet the place value strip asks how many places the first digit moves, and the answer is a frame: a box for the front number and a box for the power. At Mild the frames stay. At Medium and Spicy the student writes it on a line.",
    "The order is the teaching tool's tabs: <b>the digits travel</b> (A–C), <b>prefixes</b> (D), <b>order</b> (E), <b>multiply and divide</b> (F–H), then mistakes. Sections marked <b>extra</b> are off until ticked.",
    "The worked example writes 45 000 in scientific notation on a place value strip: the 4 travels four places to the ones place, so 45 000 = 4.5 × 10⁴. The answer key draws the move on every strip and the prefix steps on every prefix line."),
  "rsf": ("rounding-significant-figures", "Numbers of Any Magnitude: Rounding and Significant Figures",
    "Differentiated A4 worksheets on rounding and significant figures (Stage 5, MA5-MAG-C-01), from the Rounding and Significant Figures teaching tool: the nearer mark on a zoomed-in number line, rounding to a level of accuracy (exactly halfway, numbers that carry), counting significant figures on digit tiles, rounding to significant figures (also in scientific notation), one measurement in three units, truncating or rounding, rounding during a calculation or at the end, and spot the mistake. Sweet to Spicy, with an answer key that marks the line and gives the reason.",
    f'Printable A4 worksheets from the <a href="{TOOLURL}rounding-significant-figures/">Rounding and Significant Figures</a> teaching tool and its <a href="{QUIZURL}rounding-significant-figures.html">Student Quiz</a>. Stage 5, <b>MA5-MAG-C-01</b>. One idea runs through the paper: <b>rounding finds the nearer mark</b>. Zoom in to the level of accuracy, find halfway, and the digits you write show the level of accuracy (7.50, not 7.5).',
    "<b>Sweet</b>: the nearest 10, 100 and whole number, halfway printed, 1–2 significant figures. <b>Mild</b>: 1 and 2 decimal places, real measurements, zeros at the end that count. <b>Medium</b>: numbers that carry (9.97 ≈ 10.0), exactly halfway, every kind of zero. <b>Spicy</b>: significant figures in scientific notation, rounding during a calculation.",
    "<b>Faded by level</b>: at Sweet the student writes halfway and the nearer mark before the answer; the number line has halfway printed. At Mild a line for halfway and a box for the answer. At Medium and Spicy the answer goes on a line.",
    "The order is the teaching tool's tabs: <b>rounding</b> (A–B), <b>significant figures</b> (C–E), <b>round now or at the end</b> (F–G), then mistakes. Sections marked <b>extra</b> are off until ticked.",
    "The worked example rounds 7546 to the nearest hundred on a number line: between 7500 and 7600, halfway 7550, nearer 7500. The answer key marks halfway and draws the arrow to the nearer mark on every line, and shades the significant tiles."),
  "err": ("absolute-percentage-error", "Numbers of Any Magnitude: Absolute and Percentage Error",
    "Differentiated A4 worksheets on measurement error (Stage 5, MA5-MAG-C-01), from the Absolute and Percentage Error teaching tool: reading rulers, measuring cylinders, thermometers, scales and digital displays, the precision (one small division), the absolute error (half of it) and the limits, percentage error on a double number line, which measurement is more accurate and which instrument more precise, working backwards, and spot the mistake. Sweet to Spicy, with an answer key that shades the error on the scale.",
    f'Printable A4 worksheets from the <a href="{TOOLURL}absolute-percentage-error/">Absolute and Percentage Error</a> teaching tool and its <a href="{QUIZURL}absolute-percentage-error.html">Student Quiz</a>. Stage 5, <b>MA5-MAG-C-01</b>. One idea runs through the paper: <b>the true value is within half a division</b>. The precision is one small division, the absolute error is half of it, and the percentage error says how big that is compared with the measurement.',
    "<b>Sweet</b>: rulers and cylinders drawn, numbered every 1 or 10, percentage errors that come out exactly. <b>Mild</b>: thermometers, scales and digital displays, exact percentages. <b>Medium</b>: instruments described in words, percentages to 2 decimal places. <b>Spicy</b>: which is more accurate, working backwards, the shortest length for 1%.",
    "<b>Faded by level</b>: at Sweet the student counts the spaces and fills ½ × □ = □ for the absolute error, and percentage error has □ ÷ □ × 100% and a double number line. At Mild the frames stay. At Medium and Spicy the working goes on lines.",
    "The order is the teaching tool's tabs: <b>precision</b> (A), <b>absolute error</b> (B), <b>percentage error</b> (C–D), then precision compared, working backwards and mistakes. Sections marked <b>extra</b> are off until ticked.",
    "The worked example reads a measuring cylinder at 46 mL: numbered every 10 mL with 5 spaces, so the precision is 2 mL, the absolute error 1 mL (between 45 and 47 mL) and the percentage error 1 ÷ 46 × 100% ≈ 2.17%. The answer key shades the half division either side of every reading."),
}
TPL = open(os.path.join(WSD, "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(WSD, "paper.css"), encoding="utf-8").read()
for key, core, title in WS:
    slug, t, desc, sub, lvn, spn, tyn, exn = PAGESW[key]
    h = (TPL.replace("@TITLE@", t).replace("@DESC@", desc).replace("@SUBTITLE@", sub).replace("@LEVELNOTE@", lvn)
         .replace("@SPACENOTE@", spn).replace("@TYPENOTE@", tyn).replace("@EXNOTE@", exn).replace("/*@PAPER_CSS@*/", PCSS))
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(ROOT, "tools", "worksheet-frame", "src", slug + ".html"), "w", encoding="utf-8").write(h)
if os.environ.get("NMQ_ENGINES"):
    open(os.environ["NMQ_ENGINES"], "w", encoding="utf-8").write(engines); sys.exit(0)
PARTS = sorted(p for p in os.listdir(os.path.join(HERE, "parts")) if p.endswith(".js"))
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINES@*/") == 1
js = src.replace("/*@ENGINES@*/", engines)
js = calc.js(js)
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("scientific-notation", "sn", "Scientific Notation", "Scientific notation",
   "Ten questions on very big and very small numbers, Sweet to Spicy: prefixes as steps of × 10 (kilo, milli, micro, nano, mega, giga), writing numbers in scientific notation and back to a decimal, a calculator display, putting numbers in order, multiplying and dividing (the powers add, the front numbers multiply), estimating first, and problems with real measurements."),
  ("rounding-significant-figures", "rsf", "Rounding and Significant Figures", "Rounding and significant figures",
   "Ten questions on rounding, Sweet to Spicy: to the nearest 10, 100 or 1000 and to decimal places, exactly halfway, numbers that carry (9.97 ≈ 10.0), counting significant figures (which zeros count), rounding to significant figures, the same measurement in three units, truncating, and rounding during a calculation or at the end."),
  ("absolute-percentage-error", "err", "Absolute and Percentage Error", "Absolute and percentage error",
   "Ten questions on measurement error, Sweet to Spicy: the precision of a ruler, thermometer, measuring cylinder, scale or digital display (its smallest division), reading the instrument, the absolute error (half the precision) and the limits of the true value, the percentage error, which measurement is more accurate, and working backwards."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing scientific notation, rounding and significant figures, and absolute and percentage error, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
shell = calc.html(shell)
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
