#!/usr/bin/env python3
"""Build the four Chords and Angles in Circles student quizzes and the bank of the worksheet creator
(Stage 5 Path, MA5-CIR-P-01, "Prove and apply angle and chord properties of circles").

    python3 tools/circle-a-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . chords-and-angles-in-circles        (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

Two teaching tools give the figures, the chains of reasoning, the reasons and the model, each cut from its
tool-shell source, from the first helper after `"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE
STEP TEXT", and wrapped in a factory of its own:
    ENG.ftc = Find the Centre: Chords of a Circle
    ENG.fta = Follow the Arc: Angles in Circles
The saved settings and the page address are replaced with plain stand-ins; each tool's HIDE (identity in the tool)
asks the quiz instead (HOOK.hide), so a value reads "?" until the question is checked. A fix in a tool reaches the
quizzes and the worksheet the next time this runs.

Each page loads ONLY the engines it needs: caq/quiz-<scope>.js is the common parts with that scope's engines and
question makers (chord: ftc; arc and cyc: fta; mix: both). The CSS is shared: caq/quiz.css.
The worksheet bank: tools/worksheet-frame/src/_cca_core.js = both engines, all the makers, ws/common.js, ws/circles.js.
The page source (tools/worksheet-frame/src/chords-and-angles-in-circles.html) comes from the Data page template.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("CAQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "chords-and-angles-in-circles")
ENGD = os.path.join(OUT, "caq")
BAR = "  /* =====================================================================\n"
BOARD = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "tipOf", "declutter", "derive", "makeQ", "makeUse", "proveQ", "RS", "CONF", "clashR", "reasonText", "USE", "FAMS",
         "anglesOf", "onC", "dirV", "add2", "sub2", "mul2", "norm", "vs", "isInt", "PT", "ANG", "NUM", "LV", "DG", "WHY", "UN"]
TOOLS = {
  "ftc": ("find-the-centre.html", ["PARTS", "chordPts", "eqPts", "trip", "make5", "figHalf"] + BOARD, ['HIDE("tip:" + id, NB(tip))', 'HIDE("v:" + key, lab)', 'HIDE("v:" + key, L.whole']),
  "fta": ("follow-the-arc.html", ["makeAsk", "ANGN", "KIND", "ring", "fourAt", "arcs4", "quadA", "makeAlg", "arcNot"] + BOARD, ['HIDE("tip:" + id, NB(tip))', 'HIDE("v:" + key, lab)', 'HIDE("v:" + key, h)'])
}

def engine(key, fname, need, hooks, upto="THE WORKING, THE QUESTION CARD, THE STEP TEXT"):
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
    # nothing is said on top of the board in the quiz (the words are under it), so the circle has the whole board
    for a0, b0 in [("    G.wide = W >= 600;\n", "    G.wide = false; G.u = clamp(Math.min(W / 39, H / 18.5), 12.5, 27);\n"), ("    if(!S.q || !st || G.card) return out;\n", "    return out;\n"),
                   ("    const r = { top:0, right:0, bot:0 }; if(G.card) return r;\n", "    return { top:0, right:0, bot:0 };\n")]:
        if e.count(a0) != 1: sys.exit(f"build.py: {fname}: expected one {a0.strip()!r}")
        e = e.replace(a0, b0)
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
    # the tool counts its questions after the cut
    e = "  let qKey = 0;\n" + e
    names = sorted(names - {"draw"})
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    extra = "      reset(){ lastSvg = \"\"; HOLD.clear(); },\n"
    return (f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n" + e.rstrip() +
            f"\n  return {{\n{extra}{api}\n  }};\n}})(HOOK);\n")

ENGS = {k: engine(k, f, need, hooks) for k, (f, need, hooks) in TOOLS.items()}
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: the maths in HTML and the text on the board
def tool_css(fname):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index("/* ================= Squares on the Sides")
    out = t[a:t.index("/* the calculator, docked beside the board */", a)]
    a = t.index("/* ================= Same Shape, Any Size")
    return out + t[a:t.index("</style>", a)]
TOOLCSS = tool_css("follow-the-arc.html")

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js"]
TAIL = ["c6_plans.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_end.js"]
MAKERS = {"chord": ["m_ch.js"], "arc": ["m_fta.js", "m_ar.js"], "cyc": ["m_fta.js", "m_cy.js"]}
NEEDS = {"chord": ["ftc"], "arc": ["fta"], "cyc": ["fta"], "mix": ["ftc", "fta"]}

def bundle(scope):
    mk = []
    for s in (["chord", "arc", "cyc"] if scope == "mix" else [scope]):
        for f in MAKERS[s]:
            if f not in mk: mk.append(f)
    src = "".join(rd("parts", p) for p in COMMON) + "".join(rd("parts", p) for p in mk) + "".join(rd("parts", p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + "".join(ENGS[k] for k in NEEDS[scope]))

# ---------- the worksheet: its bank, then its page ----------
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
HIDEBLK = C1[C1.index("function hideFor"):C1.index("const HOOK = ")]
C2 = rd("parts", "c2_engine.js")
C2 = C2[C2.index("/* @WS@"):]
body = ("  /* =====================================================================\n"
        "     CHORDS AND ANGLES IN CIRCLES — THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/circle-a-quiz/build.py: the teaching tools' engines, cut from their tool-shell\n"
        "     sources and wrapped (ENG.ftc Find the Centre, ENG.fta Follow the Arc); the quizzes' question\n"
        "     makers; then ws/common.js and ws/circles.js. Change a tool's maths or these files, then re-run\n"
        "     build.py and tools/worksheet-frame/rebuild.py . chords-and-angles-in-circles\n"
        "     ===================================================================== */\n"
        + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, redraw:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS.values()) + WSPRE + C2 + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js")
        + "".join(rd("parts", p) for p in ["m_ch.js", "m_fta.js", "m_ar.js", "m_cy.js"]) + rd("ws", "common.js") + rd("ws", "circles.js"))
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
open(os.path.join(WSRC, "_cca_core.js"), "w", encoding="utf-8").write(body)
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
T1 = "/interactive-tools/stage-5/measurement-space/find-the-centre/"
T2 = "/interactive-tools/stage-5/measurement-space/follow-the-arc/"
QU = "/online-quizzes/stage-5/measurement-space/chords-and-angles-in-circles/"
P = dict(
   title="Chords and Angles in Circles",
   desc="Differentiated A4 worksheets on chords and angles in circles (Stage 5 Path, MA5-CIR-P-01), from the Find the Centre and Follow the Arc teaching tools: name the parts of a circle, the perpendicular from the centre bisects a chord (with Pythagoras' theorem), equal chords, a tangent is perpendicular to the radius, find the centre with a compass, which arc does an angle stand on, the angle at the centre is twice the angle at the circumference, the reflex angle, angles standing on the same arc, the angle in a semicircle, cyclic quadrilaterals and their exterior angles, angles with x, eight fill-the-gap proofs, always, sometimes or never, and spot the mistake. A value and a reason for every step, Sweet to Spicy, with an answer key.",
   sub=f'Printable A4 worksheets from the <a href="{T1}">Find the Centre</a> and <a href="{T2}">Follow the Arc</a> teaching tools and their Student Quizzes (<a href="{QU}chords-and-the-centre.html">Chords and the Centre</a>, <a href="{QU}angles-on-an-arc.html">Angles on an Arc</a>, <a href="{QU}cyclic-quadrilaterals.html">Cyclic Quadrilaterals</a>). Stage 5 Path, <b>MA5-CIR-P-01</b>. One habit runs through the paper: <b>a value, then its reason in brackets</b>, one step at a time. The circles are drawn to scale. Print at 100% (not &ldquo;fit to page&rdquo;) for the constructions.',
   lv="<b>Sweet</b>: one step, the usual diagram, two reasons to choose from. <b>Mild</b>: turned and flipped diagrams, two steps, a bank of reasons. <b>Medium</b>: the reflex angle, crossed chords, extra lines, reasons written. <b>Spicy</b>: a line to draw in, algebra, several facts, lines only.",
   space="<b>Faded by level</b>: at Sweet and Mild a box for each value and a bank of reasons; at Medium each step is named and you write the value and the reason; at Spicy ruled lines. The proofs fade in the same way: a few gaps and a word bank, more gaps, no bank, then whole lines to write.",
   types="The order is the teaching tools' tabs. <b>Find the Centre</b>: A to E. <b>Follow the Arc</b>: F to J. Then proofs (K), always, sometimes or never (L), spot the mistake (M) and fluency (N). E, L and N are off until ticked; J needs Medium or Spicy.",
   ex="The worked example follows the sections you tick: an angle found in three steps with a reason for each, or a chord from its radius and its distance from the centre.")
SETS = ("""          <div class="quick sets">Topic sets:
            <button type="button" data-set="A,B,C,D,E">Chords and the centre</button>
            <button type="button" data-set="F,G,H">Angles on an arc</button>
            <button type="button" data-set="I,J">Cyclic quadrilaterals</button>
            <button type="button" data-set="K">Proofs</button>
            <button type="button" data-set="L,M">Talk about it</button>
            <button type="button" data-set="">A bit of everything</button>
          </div>
""")
h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
     .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
     .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
     .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes and a bank of reasons, then lines")
     .replace("Always the frames", "Always the boxes and the bank")
     .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS + "\n" + "/* the tool's own rules above are for a screen; the paper's come last */\n" + rd("ws", "paper.css")))
a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1; h = h.replace(a, SETS + a)
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(WSRC, "chords-and-angles-in-circles.html"), "w", encoding="utf-8").write(h)
if os.environ.get("CAQ_ENGINES"):
    open(os.environ["CAQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values())); sys.exit(0)

# ---------- the quizzes ----------
PYX = open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read()
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + PYX + "\n" + TOOLCSS + "\n" + rd("extra.css"))
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
JS = {}
for scope in ["chord", "arc", "cyc", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("chords-and-the-centre", "chord", "Chords and the Centre",
   "Ten questions on chords of a circle, Sweet to Spicy: name the parts of a circle, the perpendicular from the centre bisects a chord, equal chords (equal angles at the centre, equal distances), a tangent is perpendicular to the radius, chord, radius and distance with Pythagoras' theorem, a polygon in a circle, water in a pipe and an arch, find the centre from perpendicular bisectors, always, sometimes or never, and spot the mistake. The answer and the reason are marked separately."),
  ("angles-on-an-arc", "arc", "Angles on an Arc",
   "Ten questions on angles at the centre and at the circumference, Sweet to Spicy: which arc does an angle stand on, the angle at the centre is twice the angle at the circumference, the reflex angle at the centre, angles standing on the same arc, the angle in a semicircle, several steps with a radius to draw in, angles written with x, always, sometimes or never, and spot the mistake. The answer and the reason are marked separately."),
  ("cyclic-quadrilaterals", "cyc", "Cyclic Quadrilaterals",
   "Ten questions on cyclic quadrilaterals, Sweet to Spicy: is it a cyclic quadrilateral, opposite angles add to 180 degrees, the exterior angle, a cyclic quadrilateral with the centre, are four points on one circle, several steps with a diameter or equal sides, angles written with x, always, sometimes or never, and spot the mistake. The answer and the reason are marked separately."),
  ("chords-and-angles-mixed", "mix", "Chords and Angles in Circles: Mixed",
   "Ten questions mixing chords and the centre, angles on an arc, and cyclic quadrilaterals, Sweet to Spicy. The answer and the reason are marked separately."),
]
shell = rd("shell.html")
for slug, scope, title, desc in PAGES:
    short = "Chords and Angles, Mixed" if scope == "mix" else title
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built", ", ".join(f"quiz-{s}.js {len(j)}" for s, j in JS.items()), "quiz.css", len(css), "+", len(PAGES), "pages")
