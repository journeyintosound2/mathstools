#!/usr/bin/env python3
"""Build the three Data Analysis C student quizzes and the Samples and Surveys worksheet creator's bank (MA5-DAT-P-01).

    python3 tools/data-c-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . samples-and-surveys
    node tools/build-pwa.mjs

The teaching tool Who Did You Ask? Samples and Surveys is cut from its tool-shell source, from the first helper after
`"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT" (maths, state, steps, board, the cards on
top of the board), and wrapped in a factory of its own, as the Data A and B builds do:
    ENG.ss = (function(HOOK){ …the tool's engine…; return { get makeQ(){…}, … }; })(HOOK);
The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks the
quiz instead (HOOK.hide); the board's one call back into the page (draw) goes to HOOK.redraw; the "Take another sample"
chips (they need the tool's own page) are left out when HOOK.noAgain. A fix in the tool reaches the quizzes and the
worksheet the next time this runs.

dqc/quiz.js  = parts/c1 … c8, with the engine put in at /*@ENGINES@*/ and pics.js (the pictures on the card, shared with
               the worksheet) at /*@PICS@*/.
dqc/quiz.css = the Data A quizzes' look (tools/data-quiz/base.css + quiz-extra.css) + the tool's own CSS (copied from its
               source) + extra.css.
The worksheet bank (tools/worksheet-frame/src/_dcss_core.js) = the same engine, pics.js, the quizzes' question makers
(parts/c4*), then ws/common.js and ws/ss.js. The page source (tools/worksheet-frame/src/samples-and-surveys.html) comes
from the Data A page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("DQC_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "statistics-probability", "data-analysis")
ENGD = os.path.join(OUT, "dqc")
BAR = "  /* =====================================================================\n"
NEED = ["makeQ", "derive", "okQ", "CTX", "ctxOf", "says", "countYes", "townTruth", "METH", "METHS", "allocate", "sampleOf", "sims", "mid90", "ageMix",
        "SITS", "NAMES", "CHECK", "REPORTS", "FLAWS", "DECIDE", "makeTown", "NPOP", "AGEW", "AGEL", "SUBS", "TOWN", "WRONG", "marksOf", "plainW", "pcS", "pc1", "pct"]
NEED_BOARD = ["buildSteps", "sceneAt", "renderBoard", "layoutBoard", "renderOverlay", "sentenceParts", "tipOf", "graphSVG", "reportHTML", "decideHTML"]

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
    for a, z in [('if(atS(k, "compare")) return { key:"again"', 'if(atS(k, "compare") && !HOOK.noAgain) return { key:"again"'),
                 ('more = q.tab === 2 && filled ?', 'more = q.tab === 2 && filled && !HOOK.noAgain ?')]:
        if a not in e: sys.exit(f"build.py: {fname}: the again chips changed shape ({a})")
        e = e.replace(a, z, 1)
    i = e.index("  const STORE = ")
    j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S)
    if not m: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n  let qKey = 0;\n"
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

engines = "const ENG = {};\n" + engine("ss", "samples-and-surveys.html", NEED + NEED_BOARD)
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()
MAKERS = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in ["c4_items.js", "c4a_sam.js", "c4b_rep.js"])
TSRC = open(os.path.join(SRC, "samples-and-surveys.html"), encoding="utf-8").read()
a = TSRC.index("/* ================= Who Did You Ask? Samples and Surveys")
TOOLCSS = TSRC[a:TSRC.index("</style>", a)]

# ---------- the worksheet creator's bank: the tool's engine (with its board: the graphs), the pictures, the quiz's makers, the paper
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
"""
C2 = open(os.path.join(HERE, "parts", "c2_engine.js"), encoding="utf-8").read()
C2 = C2[C2.index("const SS = ENG.ss"):]
WSD = os.path.join(HERE, "ws")
body = ("  /* =====================================================================\n"
        "     DATA ANALYSIS C: SAMPLES AND SURVEYS — THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/data-c-quiz/build.py: the teaching tool's engine, cut from its tool-shell source and\n"
        "     wrapped as ENG.ss; pics.js; the quizzes' question makers (parts/c4*); then ws/common.js and ws/ss.js\n"
        "     (the paper's own makers). Change the tool's maths or these files, then re-run build.py and\n"
        "     tools/worksheet-frame/rebuild.py . samples-and-surveys\n"
        "     ===================================================================== */\n"
        "  const HOOK = { $:() => null, hide:(k, s) => s, redraw:() => {}, noAgain:true };\n" + engines + PICS + WSPRE + C2 + MAKERS +
        open(os.path.join(WSD, "common.js"), encoding="utf-8").read() + open(os.path.join(WSD, "ss.js"), encoding="utf-8").read())
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "_dcss_core.js"), "w", encoding="utf-8").write(body)

TOOLURL = "/interactive-tools/stage-5/statistics-probability/samples-and-surveys/"
QUIZURL = "/online-quizzes/stage-5/statistics-probability/data-analysis/"
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + open(os.path.join(WSD, "paper.css"), encoding="utf-8").read()
h = (TPL.replace("@TITLE@", "Data Analysis C: Samples and Surveys")
     .replace("@DESC@", "Differentiated A4 worksheets on samples, surveys and reports in the media (Stage 5 Path, MA5-DAT-P-01), from the Who Did You Ask? Samples and Surveys teaching tool: census or sample, the population and the sample, five ways of choosing a sample (simple random, systematic, stratified, convenience, self-selected), the percentage in a sample and an estimate for the population, sample size and the spread of 100 surveys, bias, the words of a survey question, people who don't reply, checking a media report, misleading graphs and headlines, and decisions made with data. Sweet to Spicy, with an answer key and reasons. Everything in it is made up.")
     .replace("@SUBTITLE@", f'Printable A4 worksheets from the <a href="{TOOLURL}">Who Did You Ask? Samples and Surveys</a> teaching tool and its Student Quizzes (<a href="{QUIZURL}samples-and-sampling.html">Samples and Sampling</a>, <a href="{QUIZURL}surveys-and-reports.html">Surveys and Reports</a>). Stage 5 Path, <b>MA5-DAT-P-01</b>. One question runs through the paper: <b>who did you ask?</b> A sample gives an estimate; the way it is chosen, the words of the question and who answers decide whether it can be trusted. Everything on the paper is made up.')
     .replace("@LEVELNOTE@", "<b>Sweet</b>: census or sample, the population, a percentage from a sample, fair or biased, a report's checklist. <b>Mild</b>: all five ways of choosing, every kth on a list, a stratified share, what's wrong with a question. <b>Medium</b>: every group's share, the middle 90 of many surveys, the limits when people don't reply, graphs with new numbers, an expected cost. <b>Spicy</b>: shares that must add up, a list with a pattern, a sample's margin, a recall from a sample, spot the mistake.")
     .replace("@SPACENOTE@", "<b>Faded by level</b>: at Sweet and Mild a box for each answer and choices to circle; at Medium and Spicy lines to write the working and the reason.")
     .replace("@TYPENOTE@", "The order is the teaching tool's tabs: <b>census or sample</b> (A–B), <b>how to choose</b> (C–E), <b>how many?</b> (F), <b>what did you ask?</b> (G–H), <b>read the report</b> (I–K), then mistakes. The extra section <b>plan a survey</b> is off until ticked; it leads into the Statistical Inquiry Planner.")
     .replace("@EXNOTE@", "The worked example takes one random sample of 40 from a town of 400: 23 say yes, so 57.5% of the sample, an estimate of about 230 people in the town; then a convenience sample outside the skate shop that says 77.5%, and why it is biased.")
     .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
     .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS))
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "samples-and-surveys.html"), "w", encoding="utf-8").write(h)
if os.environ.get("DQC_ENGINES"):
    open(os.environ["DQC_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

PARTS = sorted(p for p in os.listdir(os.path.join(HERE, "parts")) if p.endswith(".js"))
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
js = src.replace("/*@ENGINES@*/", engines).replace("/*@PICS@*/", PICS)
js = calc.js(js)
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + TOOLCSS + "\n" + open(os.path.join(HERE, "extra.css"), encoding="utf-8").read())
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("samples-and-sampling", "sam", "Samples and Sampling", "Samples and sampling",
   "Ten questions on samples, Sweet to Spicy: census or sample and why, the population and the sample, the percentage in a sample and an estimate for the whole population, the five ways to choose a sample (simple random, systematic, stratified, convenience, self-selected), every kth on a list, each group's share in a stratified sample, which sample size wobbles least, the middle 90 of many surveys, a biased sample against a census, and spot the mistake."),
  ("surveys-and-reports", "rep", "Surveys and Reports", "Surveys and reports",
   "Ten questions on surveys and media reports, Sweet to Spicy: leading questions, loaded words, two questions in one and missing choices, how much the words change the answers, people who don't reply, checking a report (who was asked, how many, how they were chosen, what was asked, who paid), a graph's scale that doesn't start at 0, picture graphs, headlines that say more than the numbers, and decisions made with data."),
  ("data-c-mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing samples and sampling with surveys and reports, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
shell = calc.html(shell, "For a list of numbers, press MODE then 2. x̄ is the mean.")
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"').replace("data-c-data-c-", "data-c-")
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
