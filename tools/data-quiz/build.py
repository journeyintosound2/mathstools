#!/usr/bin/env python3
"""Build the four Data Analysis A student quizzes and the three worksheet creators' banks (MA5-DAT-C-01).

    python3 tools/data-quiz/build.py            (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . standard-deviation quartiles-box-plots comparing-datasets
    node tools/build-pwa.mjs

The three teaching tools (Standard Deviation: How Spread Out?, Quartiles and Box Plots: The Middle Half, Which Is Better?
Comparing Datasets) are each cut from their tool-shell source, from the first helper after `"use strict";` to the section
"THE WORKING, THE QUESTION CARD, THE STEP TEXT" (maths, state, steps, board, scenes), and wrapped in a factory of its own:
    ENG.sd = (function(HOOK){ …the tool's engine…; return { get makeQ(){…}, … }; })(HOOK);
so the three can share one page (the Mixed quiz) without their names clashing. In each cut the saved settings and the
page address are replaced with plain stand-ins, and the tool's HIDE (identity in the tool) asks the quiz instead
(HOOK.hide). A fix in a tool reaches the quizzes and worksheets the next time this runs.

dqa/quiz.js  = parts/d1 … d8, with the three engines put in at /*@ENGINES@*/ and pics.js (the pictures on the card,
               shared with the worksheets) at /*@PICS@*/.
dqa/quiz.css = base.css (the shared quiz look) + quiz-extra.css.
The worksheet banks (tools/worksheet-frame/src/_da{sd,qb,cm}_core.js) = the tool's maths and state (to "THE STEPS"),
then pics.js, ws/common.js and ws/<key>.js. The pages' sources (tools/worksheet-frame/src/<slug>.html) come from
ws/page.html.
"""
import hashlib, os, re, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("DQA_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "statistics-probability", "data-analysis")
ENGD = os.path.join(OUT, "dqa")
BAR = "  /* =====================================================================\n"

TOOLS = [("sd", "standard-deviation.html", ["makeQ", "derive", "okQ", "statsOf", "buildSteps", "sceneAt", "renderBoard", "layoutBoard", "CTX", "PAIRS", "sdPop", "sdSamp"]),
         ("qb", "quartiles-box-plots.html", ["makeQ", "derive", "okQ", "statsOf", "buildSteps", "sceneAt", "renderBoard", "layoutBoard", "CTX", "GCTX", "quartiles", "posOf", "fences", "shapeOf"]),
         ("cmp", "comparing-datasets.html", ["makeQ", "derive", "okQ", "statsOf", "buildSteps", "sceneAt", "renderBoard", "layoutBoard", "CMP", "statementsFor", "overlapOf", "decisionOf", "realOf"])]

def engine(key, fname, need, upto="THE WORKING, THE QUESTION CARD, THE STEP TEXT"):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){"))
    a = t.index("\n", a) + 1
    end = BAR + "     " + upto
    if t.count(end) != 1: sys.exit(f"build.py: {fname} should have one {upto} section")
    e = t[a:t.index(end)]
    if not e.startswith("  const $ = id => document.getElementById(id);\n"): sys.exit(f"build.py: {fname}: the first helper should be $")
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n", 1)
    # the saved settings and the address: plain stand-ins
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
    # a one-line declaration of several names (let ST = [], IDX = {}, WL = [];): every name, split at the top-level commas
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
    names = sorted(names)
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    extra = "      reset(){ lastSvg = \"\"; },\n" if "let lastSvg" in e else ""
    return (f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n" + e.rstrip() +
            f"\n  return {{\n{extra}{api}\n  }};\n}})(HOOK);\n")

engines = "const ENG = {};\n" + "".join(engine(*x) for x in TOOLS)
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()

# ---------- the three worksheet creators' banks: each tool's maths and state only (to "THE STEPS"), then the paper's own makers
WSD = os.path.join(HERE, "ws")
WS = [("sd", "dasd", "Standard Deviation"), ("qb", "daqb", "Quartiles and Box Plots"), ("cmp", "dacm", "Comparing Datasets")]
# the quiz's question makers (parts/d4a–d4c) are shared with the worksheets, so a paper asks what the quiz asks
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
"""
D2 = open(os.path.join(HERE, "parts", "d2_engines.js"), encoding="utf-8").read()
D2 = D2[D2.index("const SD = ENG.sd"):]
MAKERS = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in ["d4a_sd.js", "d4b_qb.js", "d4c_cmp.js"])
ALLENG = "".join(engine(k, f, ["makeQ", "derive", "okQ", "statsOf"], "THE STEPS") for k, f, nd in TOOLS)
for key, core, title in WS:
    e = ALLENG
    body = (f"  /* =====================================================================\n"
            f"     DATA ANALYSIS A: {title.upper()} — THE WORKSHEET'S BANK (built file: do not edit)\n"
            f"     Written by tools/data-quiz/build.py: the three teaching tools' maths and state, cut from their tool-shell\n"
            f"     sources and wrapped as ENG.sd, ENG.qb, ENG.cmp; pics.js; the quizzes' question makers (parts/d4a–d4c);\n"
            f"     then ws/common.js and ws/{key}.js (the paper's own makers).\n"
            f"     Change the tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py.\n"
            f"     ===================================================================== */\n"
            "  const HOOK = { $:() => null, hide:(k, s) => s };\n  const ENG = {};\n" + e + PICS + WSPRE + D2 + MAKERS +
            open(os.path.join(WSD, "common.js"), encoding="utf-8").read() + open(os.path.join(WSD, key + ".js"), encoding="utf-8").read())
    open(os.path.join(ROOT, "tools", "worksheet-frame", "src", f"_{core}_core.js"), "w", encoding="utf-8").write(body)

# ---------- the three worksheet pages' sources (tools/worksheet-frame/src/<slug>.html) from ws/page.html
TOOLURL = "/interactive-tools/stage-5/statistics-probability/"
QUIZURL = "/online-quizzes/stage-5/statistics-probability/data-analysis/"
PAGESW = {
  "sd": ("standard-deviation", "Data Analysis A: Standard Deviation",
    "Differentiated A4 worksheets on standard deviation (Stage 5, MA5-DAT-C-01), from the Standard Deviation: How Spread Out? teaching tool: the mean as the balance point of a dot plot, which of two dot plots is more spread out, working out σ in a table (deviations, their squares, the average square and its square root), a calculator's σx and sx, what adding or multiplying does to σ, comparing two datasets with the mean and σ, how many values lie within one σ of the mean, working backwards, and spot the mistake. Sweet to Spicy, with an answer key that gives the reason.",
    f'Printable A4 worksheets from the <a href="{TOOLURL}standard-deviation/">Standard Deviation: How Spread Out?</a> teaching tool and its <a href="{QUIZURL}standard-deviation.html">Student Quiz</a>. Stage 5, <b>MA5-DAT-C-01</b>. One idea runs through the paper: <b>σ is a typical distance from the mean</b>. The deviations always add to 0, so square them, find the average square, and take its square root. σ is the population standard deviation: σx on a calculator, STDEV.P in a spreadsheet.',
    "<b>Sweet</b>: small whole-number data, σ that comes out exactly, dot plots to compare by eye. <b>Mild</b>: σ to 1 decimal place, a far value, the mean and σ in a table. <b>Medium</b>: dot plots and frequency tables, σx or sx, within one σ of the mean. <b>Spicy</b>: working backwards, which dataset has the largest σ, two changes at once.",
    "<b>Faded by level</b>: at Sweet and Mild σ is worked out in a printed table (x, x − mean, its square) with boxes for the total, the average square and its square root. At Medium and Spicy the working goes on lines.",
    "The order is the teaching tool's tabs: <b>the balance point</b> (A), <b>how spread out</b> (B), <b>work it out</b> (C–D), <b>what changes σ</b> (E), <b>compare</b> (F–G), then working backwards and mistakes. Sections marked <b>extra</b> are off until ticked.",
    "The worked example finds σ for the homework hours 4, 2, 5, 4, 9, 7, 4, 5: the mean is 5, the deviations are −1, −3, 0, −1, 4, 2, −1, 0, their squares add to 32, the average square is 4 and σ = √4 = 2 hours. The answer key fills every table."),
  "qb": ("quartiles-box-plots", "Data Analysis A: Quartiles and Box Plots",
    "Differentiated A4 worksheets on quartiles and box plots (Stage 5, MA5-DAT-C-01), from the Quartiles and Box Plots: The Middle Half teaching tool: order the data, find the median, halve each half for the quartiles, the five-number summary, draw the box plot on a printed scale, read a box plot, a quarter of the data in each section, the five numbers from a dot plot, column graph or stem-and-leaf plot, range or IQR, the shape, grouped data and outliers. Sweet to Spicy, with an answer key that draws every box plot.",
    f'Printable A4 worksheets from the <a href="{TOOLURL}quartiles-box-plots/">Quartiles and Box Plots: The Middle Half</a> teaching tool and its <a href="{QUIZURL}quartiles-box-plots.html">Student Quiz</a>. Stage 5, <b>MA5-DAT-C-01</b>. One idea runs through the paper: <b>a quarter of the data in each section</b>. Order the data, halve it at the median, halve each half for the quartiles; with an odd number of values the median is left out of both halves.',
    "<b>Sweet</b>: 7 to 11 values, an odd number, box plots to read and draw from a five-number summary. <b>Mild</b>: an even number of values, the IQR, percentages of the data, dot plots. <b>Medium</b>: stem-and-leaf plots and column graphs, range or IQR, the shape. <b>Spicy</b>: grouped data, the 1.5 × IQR rule, the same box plot from different data, spot the mistake.",
    "<b>Faded by level</b>: at Sweet and Mild the data are printed as cards with a place under each, and the five numbers have labelled boxes. At Medium and Spicy the working goes on lines. Box plots are always drawn on a printed scale.",
    "The order is the teaching tool's tabs: <b>build it</b> (A–C), <b>read it</b> (D–E), <b>from a graph</b> (F), <b>range or IQR</b> (G), <b>shape</b> (H), then grouped data, outliers and mistakes. Sections marked <b>extra</b> are off until ticked.",
    "The worked example builds the box plot for 11 push-up counts: in order, the median is the 6th value, each half has 5 values, so Q₁ and Q₃ are the 3rd and 9th values. The answer key draws every box plot over its scale."),
  "cmp": ("comparing-datasets", "Data Analysis A: Comparing Datasets",
    "Differentiated A4 worksheets on comparing datasets (Stage 5, MA5-DAT-C-01), from the Which Is Better? Comparing Datasets teaching tool: parallel box plots on one scale, comparing the centres (medians) and spreads (IQRs), drawing two box plots on the same scale, how much they overlap, saying it in a sentence, mean and σ or median and IQR, True, False or Can't tell from box plots, whether a difference is real, and deciding which is better. Sweet to Spicy, with an answer key that gives the reason.",
    f'Printable A4 worksheets from the <a href="{TOOLURL}comparing-datasets/">Which Is Better? Comparing Datasets</a> teaching tool and its <a href="{QUIZURL}comparing-datasets.html">Student Quiz</a>. Stage 5, <b>MA5-DAT-C-01</b>. One idea runs through the paper: <b>weigh the centre and the spread together, in context</b>. The medians say which is better typically; the IQRs say which is more consistent; and some questions box plots simply can\'t answer.',
    "<b>Sweet</b>: two box plots to read: which is typically higher, which is more consistent. <b>Mild</b>: how much they overlap, a sentence with gaps, drawing two box plots. <b>Medium</b>: which measures to use when data has a tail, True, False or Can't tell, three groups. <b>Spicy</b>: is the difference real, deciding when one is better typically and the other more consistent.",
    "<b>Faded by level</b>: at Sweet and Mild the comparison is a sentence with gaps and the five numbers have labelled boxes. At Medium and Spicy the sentence is written in full on lines.",
    "The order is the teaching tool's tabs: <b>side by side</b> (A–D), <b>which measure</b> (E), <b>what can we say</b> (F–G), then deciding and mistakes. Sections marked <b>extra</b> are off until ticked.",
    "The worked example compares two bus routes on parallel box plots: Route 21's median is lower (typically quicker) but its IQR is larger, so Route 34 is more consistent. The answer key marks the medians and the boxes on every plot."),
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
if os.environ.get("DQA_ENGINES"):
    open(os.environ["DQA_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

PARTS = sorted(p for p in os.listdir(os.path.join(HERE, "parts")) if p.endswith(".js"))
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
js = src.replace("/*@ENGINES@*/", engines).replace("/*@PICS@*/", PICS)
js = calc.js(js)
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("standard-deviation", "sd", "Standard Deviation", "Standard deviation",
   "Ten questions on standard deviation, Sweet to Spicy: the mean as the balance point, which dot plot is more spread out, working out σ (the deviations, their squares, the average square and its square root), a calculator's σx or sx, what adding, multiplying or one far value does to σ, comparing two datasets with the mean and σ, how many values lie within one σ of the mean, working backwards, and spot the mistake."),
  ("quartiles-box-plots", "qb", "Quartiles and Box Plots", "Quartiles and box plots",
   "Ten questions on quartiles and box plots, Sweet to Spicy: the median, the quartiles and the five-number summary, drawing a box plot by dragging its five handles, reading a box plot, a quarter of the data in each section, the five numbers from a dot plot, column graph or stem-and-leaf plot, range or IQR, the shape, grouped data, the 1.5 × IQR rule, and spot the mistake."),
  ("comparing-datasets", "cmp", "Comparing Datasets", "Comparing datasets",
   "Ten questions on comparing datasets, Sweet to Spicy: parallel box plots on one scale, which group is typically higher and which more consistent, the difference between the medians, how much the boxes overlap, the sentence that compares them, mean and σ or median and IQR when there is a tail, True, False or Can't tell from box plots, is the difference real, and deciding which is better."),
  ("data-a-mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing standard deviation, quartiles and box plots, and comparing datasets, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
shell = calc.html(shell, "For a list of numbers, press MODE then 2. σx is the standard deviation of the whole group.")
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"').replace("data-a-data-a-", "data-a-")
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
