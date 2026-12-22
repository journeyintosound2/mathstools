#!/usr/bin/env python3
"""Build the four Properties of Geometrical Figures C student quizzes and the banks of its two worksheet creators
(Stage 5 Path, MA5-GEO-P-02).

    python3 tools/geo-c-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . congruence-similarity-proofs        (FROM THE REPO ROOT)
    python3 tools/worksheet-frame/rebuild.py . definitions-properties-tests-ws    (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

Two teaching tools give the models, each cut from its tool-shell source, from the first helper after
`"use strict";` to the section "THE PROOF (the side panel), THE CARD AND THE STEP TEXT" — so the cut takes the
tool's proof builder with it (the bank of lines, tapping the figure, the checker) — and wrapped in a factory of
its own, with its own HOOK (its own board, overlay and stand-ins for the tool's side panel):
    ENG.prv = Prove It (congruence and similarity proofs)
    ENG.dpt = Definitions, Properties and Tests (shapes to drag, property and test proofs, problems)
The saved settings and the page address are replaced with plain stand-ins; each tool's HIDE (identity in the tool)
asks the quiz instead (HOOK.hide). A fix in a tool reaches the quizzes and the worksheets the next time this runs.

Each page loads ONLY the engines it needs: gcq/quiz-<scope>.js is the common parts with that scope's engines and
question makers (prf: prv; prop and test: dpt; mix: both). The CSS is shared: gcq/quiz.css.
The worksheet banks:
    tools/worksheet-frame/src/_csp_core.js = prv engine, the makers for prf, ws/common.js, ws/proofs.js
    tools/worksheet-frame/src/_dpw_core.js = dpt engine, the makers for prop and test, ws/common.js, ws/dpt.js
The page sources (tools/worksheet-frame/src/<name>.html) come from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("GCQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "geometrical-figures-c")
ENGD = os.path.join(OUT, "gcq")
BAR = "  /* =====================================================================\n"
UPTO = "THE PROOF (the side panel), THE CARD AND THE STEP TEXT"
BOARD = ["buildSteps", "sceneAt", "workAt", "renderBoard", "layoutBoard", "renderOverlay", "builderHTML", "bldRowsHTML", "newBuild", "onAct", "tapFigure", "hitTest", "checkProof", "bankFor", "RSN"]
TOOLS = {
  "prv": ("prove-it.html", ["makeProblem", "finish", "GENS", "pairChoices", "orderChoices", "flawFor", "makeFlaw", "flawKinds", "lineHTML", "conclHTML", "nameHTML", "stmtHTML",
          "inHTML", "corrOK", "whyText", "testWords", "R_CHIPS", "RCONF", "TESTS", "goalParts", "partName", "sideIdx", "tSide", "knownLen", "lineText"] + BOARD,
          ['HIDE("tip:" + id, tip)']),
  "dpt": ("definitions-properties-tests.html", ["SH", "SH_ORDER", "PROPS", "PROP", "TESTS5", "UGEN", "WGEN", "propProof", "testProof", "congProblem", "classify", "ancestors",
          "dragShape", "shapeOK", "consErr", "consMarks", "autoMarks", "reasonChoices", "NAME", "aN", "clsWords", "TREE", "Qof", "testSentence", "livePts", "chainHTML", "stmtHTML"] + BOARD,
          ['HIDE("tip:" + id, tip)', 'HIDE("v:stat",'])
}

def engine(key, fname, need, hooks):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){"))
    a = t.index("\n", a) + 1
    end = BAR + "     " + UPTO
    if t.count(end) != 1: sys.exit(f"build.py: {fname} should have one {UPTO} section")
    e = t[a:t.index(end)]
    if not e.startswith("  const $ = id => document.getElementById(id);\n"): sys.exit(f"build.py: {fname}: the first helper should be $")
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n  const draw = () => HOOK.redraw();\n", 1)
    i = e.index("  const STORE = ")
    j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S)
    tabs = re.search(r"  const TABS = \[[^\]]*\];\n", e[i:j])
    if not m or not tabs: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = tabs.group(0) + m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
    e = e[:i] + stand + "  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    if "localStorage" in e or "location." in e: sys.exit(f"build.py: {fname}: the engine still reads the address or saved settings")
    for n in need:
        if not re.search(r"^  (?:function|const|let)\s+" + n + r"\b", e, re.M) and not re.search(r"^  (?:const|let) .*\b" + n + r"\s*=", e, re.M):
            sys.exit(f"build.py: {fname} has lost {n!r}")
    for bad in ["function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {fname}: the cut went past the engine ({bad})")
    for hk in hooks:
        if hk not in e: sys.exit(f"build.py: {fname} has lost the hook {hk}")
    # the tool declares these after the cut: stand-ins, and one way to say "a new question" from outside
    pre = "  let qKey = 0;\n" if not re.search(r"^  let qKey\b", e, re.M) else ""
    post = "  function bumpQ(){ qKey++; G.key = \"\"; lastSvg = \"\"; ovSig = \"\\u0000\"; bldSig = \"\"; }\n"
    e = pre + e.rstrip() + "\n" + post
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
    names = sorted(names - {"draw", "$"})
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    return (f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n" + e +
            f"  return {{\n{api}\n  }};\n}})(HOOKS.{key});\n")

ENGS = {k: engine(k, f, need, hooks) for k, (f, need, hooks) in TOOLS.items()}
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: Definitions, Properties and Tests carries every block the two tools use (Squares on the Sides,
# Same Shape, Any Size, Enough to Be Sure, then Prove It's and its own), less the docked calculator
def tool_css():
    t = open(os.path.join(SRC, "definitions-properties-tests.html"), encoding="utf-8").read()
    a = t.index("/* ================= Squares on the Sides")
    b = t.index("/* calculator keys, drawn like the MMT-100AU's */", a)
    c = t.index("/* ================= Same Shape, Any Size", b)
    return t[a:b] + t[c:t.index("</style>", c)]
TOOLCSS = tool_css()
QCSS = lambda c: re.sub(r"#board\b(?!-)", ".engSvg", c)

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js"]
TAIL = ["c6_plans.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_end.js"]
MAKERS = {"prf": ["m_prf.js"], "prop": ["m_dpt.js", "m_prop.js"], "test": ["m_dpt.js", "m_test.js"]}
NEEDS = {"prf": ["prv"], "prop": ["dpt"], "test": ["dpt"], "mix": ["prv", "dpt"]}

def bundle(scope):
    mk = []
    for s in (["prf", "prop", "test"] if scope == "mix" else [scope]):
        for f in MAKERS[s]:
            if f not in mk: mk.append(f)
    src = "".join(rd("parts", p) for p in COMMON) + "".join(rd("parts", p) for p in mk) + "".join(rd("parts", p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    engines = "const ENG = {};\n" + "".join(ENGS[k] for k in NEEDS[scope])
    return src.replace("/*@ENGINES@*/", engines)

# ---------- the worksheet creators' banks ----------
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
  const CFG = { scope:"mix" };
  const reduceMotion = true;
  let MQ = null;
"""
C1 = rd("parts", "c1_head.js")
HIDEBLK = C1[C1.index("/* @HIDE@"):C1.index("/* @HOOKS@")]
STUBS = C1[C1.index("/* @STUBS@"):C1.index("/* @HIDE@")]
C2 = rd("parts", "c2_engine.js")
C2 = C2[C2.index("/* @WS@"):]
C3 = rd("parts", "c3_inputs.js")
C4 = rd("parts", "c4_items.js")
WSHOOK = """  const HOOKS = {}; ["prv", "dpt"].forEach(k => { HOOKS[k] = { $:id => stubEl(k, id), hide:hideFor, redraw:() => {} }; });
"""
def core(fname, engs, makers, ws, title, name):
    body = ("  /* =====================================================================\n"
            f"     {title} — THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/geo-c-quiz/build.py: the teaching tools' engines, cut from their tool-shell\n"
            "     sources and wrapped (ENG.prv, ENG.dpt); the quizzes' question makers; then ws/common.js and\n"
            "     the paper's own makers. Change a tool's maths or these files, then re-run build.py and\n"
            f"     tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + STUBS + HIDEBLK + WSHOOK + "const ENG = {};\n" + "".join(ENGS[k] for k in engs) + WSPRE + C2 + C3 + C4
            + "".join(rd("parts", p) for p in makers) + rd("ws", "common.js") + rd("ws", ws))
    open(os.path.join(ROOT, "tools", "worksheet-frame", "src", fname), "w", encoding="utf-8").write(body)

TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + (rd("ws", "paper.css") if os.path.exists(os.path.join(HERE, "ws", "paper.css")) else "")
T1 = "/interactive-tools/stage-5/measurement-space/prove-it/"
T2 = "/interactive-tools/stage-5/measurement-space/definitions-properties-tests/"
QU = "/online-quizzes/stage-5/measurement-space/geometrical-figures-c/"
PAGES_WS = {
 "congruence-similarity-proofs": dict(core="_csp_core.js", engs=["prv"], makers=["m_prf.js"], ws="proofs.js", title_core="CONGRUENCE AND SIMILARITY PROOFS",
   title="Congruence and Similarity Proofs",
   desc="Differentiated A4 worksheets on formal proofs with congruent and similar triangles (Stage 5 Path, MA5-GEO-P-02), from the Prove It teaching tool: find the two triangles, what we know and why (given, a common side, vertically opposite angles, alternate and corresponding angles), which test (SSS, SAS, AAS, RHS; for similar triangles AAA, SSS, SAS, RHS), write the proof in the NSW layout with a reason for every line (frames that fade from Sweet to Spicy), then draw a conclusion (matching sides and angles of congruent triangles), prove two triangles similar and find a length, and spot the flaw in a proof. Figures drawn in mm, with an answer key that writes every proof out in full.",
   sub=f'Printable A4 worksheets from the <a href="{T1}">Prove It</a> teaching tool and its <a href="{QU}congruence-similarity-proofs.html">Congruence and Similarity Proofs</a> Student Quiz. Stage 5 Path, <b>MA5-GEO-P-02</b>. Every proof is written the NSW way: name the two triangles, one fact a line with its reason in brackets, then the last line with the corners in matching order and the test. Congruence tests SSS, SAS, AAS and RHS; similarity tests AAA, SSS, SAS and RHS.',
   lv="<b>Sweet</b>: congruent triangles, the facts marked on the figure, a frame with the statements printed and the reasons to fill (a bank of reasons). <b>Mild</b>: a common side, vertically opposite angles, the statements half written, AAA for similar triangles. <b>Medium</b>: overlapping and nested triangles, parallel lines, then what? (a matching part, a length). <b>Spicy</b>: no frame, two steps, similarity with a length to find, flaws.",
   space="<b>Faded by level</b>: at Sweet the proof's statements are printed and the reasons are blank; at Mild every line is a frame (☐ = ☐ (……)); at Medium the lines are numbered with the first and last started; at Spicy ruled lines.",
   types="The order is the teaching tool's tabs: <b>find the two triangles</b> (A), <b>what do we know?</b> (B), <b>which test?</b> (C), <b>write the proof</b> (D), <b>then what?</b> (E), <b>similar triangles</b> (F) and <b>spot the flaw</b> (G). Fluency (H) is off until ticked.",
   ex="The worked example is a kite ABCD with AB = AD and CB = CD. In △ABC and △ADC: AB = AD (given), CB = CD (given), AC = AC (common side), so △ABC ≡ △ADC (SSS)."),
 "definitions-properties-tests-ws": dict(core="_dpw_core.js", engs=["dpt"], makers=["m_dpt.js", "m_prop.js", "m_test.js"], ws="dpt.js", title_core="DEFINITIONS, PROPERTIES AND TESTS",
   title="Definitions, Properties and Tests",
   desc="Differentiated A4 worksheets on definitions, properties and tests of triangles and special quadrilaterals (Stage 5 Path, MA5-GEO-P-02), from the Definitions, Properties and Tests teaching tool: which is the definition (the least we need to say), the family tree of quadrilaterals to fill in, always, sometimes or never, prove a property (isosceles base angles, the parallelogram, rectangle, rhombus and kite), is it a test? (true, or sketch a shape that breaks it), prove a test, use what's proven to find an angle or a length with a reason for every step, and name the shape from what we know. Figures drawn in mm, Sweet to Spicy, with an answer key and the reasons.",
   sub=f'Printable A4 worksheets from the <a href="{T2}">Definitions, Properties and Tests</a> teaching tool and its Student Quizzes (<a href="{QU}properties.html">Properties of Triangles and Quadrilaterals</a>, <a href="{QU}tests.html">Tests for Quadrilaterals</a>). Stage 5 Path, <b>MA5-GEO-P-02</b>. A <b>definition</b> is the least we need to say to identify a shape; a <b>property</b> is true of every one and needs a proof; a <b>test</b> is a converse: enough to be sure it is that shape. The definitions are the inclusive ones (a square is a rectangle and a rhombus; a parallelogram is a trapezium).',
   lv="<b>Sweet</b>: one shape at a time, a word bank for the family tree, a reason bank, frames for every proof. <b>Mild</b>: always, sometimes or never, the diagonals, statements half written. <b>Medium</b>: tests to judge and counterexamples to sketch, chains of two or three reasons. <b>Spicy</b>: no frame, name the shape from the diagonals, the reason for every step written.",
   space="<b>Faded by level</b>: at Sweet a frame for every step and a bank of reasons; at Mild boxes; at Medium and Spicy lines for the working, with a reason for every statement.",
   types="The order is the teaching tool's tabs: <b>what is a definition?</b> (A, B, C), <b>prove a property</b> (D), <b>prove a test</b> (E, F), and <b>use what's proven</b> (G, H). Spot the mistake (I) and Fluency (J) are off until ticked.",
   ex="The worked example: a rhombus is a quadrilateral with all sides equal (its definition). Its diagonals are perpendicular and bisect its angles: a property, proved with congruent triangles. If a parallelogram has two adjacent sides equal, it is a rhombus: a test."),
}
BUILD_WS = os.path.exists(os.path.join(HERE, "ws", "common.js"))
if BUILD_WS:
    for name, P in PAGES_WS.items():
        core(P["core"], P["engs"], P["makers"], P["ws"], P["title_core"], name)
        h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
             .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
             .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
             .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS))
        left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
        assert not left, left
        open(os.path.join(ROOT, "tools", "worksheet-frame", "src", name + ".html"), "w", encoding="utf-8").write(h)
if os.environ.get("GCQ_ENGINES"):
    open(os.environ["GCQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values())); sys.exit(0)

# ---------- the quizzes ----------
PYX = open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read()
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + PYX + "\n" + QCSS(TOOLCSS) + "\n" + rd("extra.css"))
css = QCSS(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
JS = {}
for scope in ["prf", "prop", "test", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("congruence-similarity-proofs", "prf", "Congruence and Similarity Proofs",
   "Ten questions on formal proofs with congruent and similar triangles, Sweet to Spicy: find the two triangles, why each fact is true (given, a common side, vertically opposite angles, alternate or corresponding angles), which test the facts make (SSS, SAS, AAS, RHS; AAA, SSS, SAS, RHS for similar), the statement in matching order, a missing reason, write the proof (choosing lines at Sweet and Mild, tapping the figure from Medium), then what? (matching sides and angles), find a length after proving two triangles similar, and spot the flaw."),
  ("properties", "prop", "Properties of Triangles and Quadrilaterals",
   "Ten questions on definitions and properties of triangles and special quadrilaterals, Sweet to Spicy: which is the definition (the least we need to say), always, sometimes or never, which property every one of a shape has, where it sits in the family tree, the reason for each step of a proof of a property (isosceles base angles, the parallelogram, rectangle, rhombus and kite), write the congruence part of the proof, and use what's proven to find an angle or a length with a reason for every step."),
  ("tests", "test", "Tests for Quadrilaterals",
   "Ten questions on tests for quadrilaterals, Sweet to Spicy: drag the shape to try to break a test (always that shape, or a shape that isn't?), which condition is enough to be sure, the extra fact that makes a test true, the reason for each step of a test's proof, write the congruence part of the proof (from Medium), and name the shape from what we know about its sides, angles and diagonals."),
  ("mixed", "mix", "Geometrical Figures C: Mixed",
   "Ten questions mixing congruence and similarity proofs, properties of triangles and quadrilaterals, and tests for quadrilaterals, Sweet to Spicy."),
]
shell = rd("shell.html")
for slug, scope, title, desc in PAGES:
    short = title.replace("Geometrical Figures C: ", "")
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    h = h.replace("<p class=\"sub\" id=\"lvlSub\">Ten questions: " + short + ".</p>", "<p class=\"sub\" id=\"lvlSub\">Ten questions: " + short.lower() + ".</p>")
    boards = "".join(f'<svg id="board-{k}" class="engSvg" role="img" aria-label="The teaching tool\'s model for this question" hidden></svg><div class="bOv" id="bOv-{k}" hidden></div>'
                     + (f'<div class="bStat" id="bStat-{k}" hidden></div>' if k == "dpt" else "") for k in NEEDS[scope])
    h = h.replace("@BOARDS@", boards)
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built", ", ".join(f"quiz-{s}.js {len(j)}" for s, j in JS.items()), "quiz.css", len(css), "+", len(PAGES), "pages", "(worksheets too)" if BUILD_WS else "(no worksheets yet)")
