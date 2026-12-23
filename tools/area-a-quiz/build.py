#!/usr/bin/env python3
"""Build the four Area and Surface Area A student quizzes and the banks of its two worksheet creators
(Stage 5 Core, MA5-ARE-C-01).

    python3 tools/area-a-quiz/build.py                                         (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . composite-areas                 (FROM THE REPO ROOT)
    python3 tools/worksheet-frame/rebuild.py . nets-and-surface-area           (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

Three teaching tools give the figures, the areas and the models, each cut from its tool-shell source, from the first
helper after `"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT", plus its HANDS section (so a
student can cut a shape, drag a face or click a surface on the board), and wrapped in a factory of its own:
    ENG.ciu = Cut It Up (areas of composite shapes)
    ENG.oio = Open It Out (nets and surface area)
    ENG.uri = Unroll It (cylinders and composite solids)
The saved settings and the page address are replaced with plain stand-ins; each tool's HIDE (identity in the tool)
asks the quiz instead (HOOK.hide), so a value reads "?" until the question is checked; its listeners go through HOOK.on,
which only passes them on while that engine is on the board and its step is live. A fix in a tool reaches the quizzes and
the worksheets the next time this runs.

Each page loads ONLY the engines it needs: aaq/quiz-<scope>.js is the common parts with that scope's engines and
question makers (comp: ciu; net: oio; cyl: uri; mix: all three). The CSS is shared: aaq/quiz.css.
The worksheet banks: tools/worksheet-frame/src/_cpa_core.js (ciu) and _nsa_core.js (oio + uri); their page sources come
from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("AAQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "area-and-surface-area")
ENGD = os.path.join(OUT, "aaq")
BAR = "  /* =====================================================================\n"
BOARD = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "renderOverlay", "tipOf", "declutter", "derive", "makeQ", "okQ", "mini", "vs", "isInt", "rx", "money"]
TOOLS = {
  "ciu": ("cut-it-up.html", ["modelS", "modelC", "modelT", "buildS", "wayOf", "FAM", "CIR", "TAKE", "parS", "parC", "parT", "okS", "groupsOf", "sumOf", "exTxt", "exVal", "EX", "simple", "cutUp", "openCuts", "fmT", "fmH", "SHN", "FACT", "PC"] + BOARD,
          ['HIDE("v:" + id, a)', 'HIDE("v:tot", exTxt(W.tot))', 'HIDE("v:miss", vs(m.v))']),
  "oio": ("open-it-out.html", ["makeSol", "layNet", "foldNet", "checkNet", "stripTree", "docksFor", "allNets", "netKey", "rndNet", "makeNet", "mkS", "okSolid", "rndSolid", "finC", "CTX", "CS", "stripOf", "rndStrip", "groupsOf", "markStrip", "lenEdge", "flatOK", "netRatio", "bbox", "cenOf", "poseNet"] + BOARD,
          ['HIDE("v:g", vs(g.tot))', 'HIDE("v:sa", vs(R.sa))', 'HIDE("v:len"']),
  "uri": ("unroll-it.html", ["partsOf", "SOLID", "CTX", "TYPES", "saOf", "sumA", "lowOf", "upOf", "wholeOf", "groupsOf", "finC", "mkS", "dimsOK", "exTxt", "exVal", "exAdd", "exMul", "EX", "exKeys", "outline", "polyArea"] + BOARD,
          ['HIDE("v:g", exTxt(g.a))', 'HIDE("v:tot", exH(R.tot))', 'HIDE("v:len"'])
}

def section(t, head, fname):
    a = BAR + "     " + head
    if t.count(a) != 1: sys.exit(f"build.py: {fname} should have one section {head!r}")
    i = t.index(a); j = t.index(BAR, i + len(a))
    return t[t.index("===================================================================== */\n", i) + 72:j]

def engine(key, fname, need, hooks, upto="THE WORKING, THE QUESTION CARD, THE STEP TEXT"):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){"))
    a = t.index("\n", a) + 1
    end = BAR + "     " + upto
    if t.count(end) != 1: sys.exit(f"build.py: {fname} should have one {upto} section")
    e = t[a:t.index(end)]
    if not e.startswith("  const $ = id => document.getElementById(id);\n"): sys.exit(f"build.py: {fname}: the first helper should be $")
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n  const draw = () => HOOK.redraw();\n  const wake = () => HOOK.wake();\n  const buildWork = () => {};\n  const playOn = keys => HOOK.keys(keys);\n  let qKey = 0, storySig = \"\", hintKey = \"\";\n", 1)
    i = e.index("  const STORE = ")
    j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S)
    tabs = re.search(r"  const TABS = \[[^\]]*\];\n", e[i:j])
    if not m or not tabs: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = tabs.group(0) + m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
    e = e[:i] + stand + "  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    # the hands: cutting, dragging a face, clicking a surface
    h = section(t, {"ciu": "HANDS ON THE BOARD: cutting", "oio": "HANDS ON THE BOARD: clicking an edge", "uri": "HANDS ON THE BOARD: choosing surfaces"}[key], fname)
    h = re.sub(r'\$\("(boardWrap|bOv|workIn)"\)\.addEventListener\(', lambda k: f'HOOK.on("{key}", "{k.group(1)}", ', h)
    h = re.sub(r"  \$\(\"workIn\"\).*\n", "", h)
    if "addEventListener" in h: sys.exit(f"build.py: {fname}: a listener in HANDS doesn't go through HOOK.on")
    e += h
    # what moves by hand (folding, turning, a face gliding into place) is part of the tool's own loop: one function here
    if key == "oio":
        lo = "    /* folding and opening by hand */\n"; hi = "    if(S.settle && now < S.settle) busy = true;\n"
        p0 = t.index(lo); p1 = t.index(hi, p0)
        e += "  function handTick(dt){\n    let busy = false;\n" + t[p0:p1] + "    return busy;\n  }\n"
        lo = "    /* a wrong net is folded towards the side"; p0 = t.index(lo); p1 = t.index("    renderIntro();", p0)
        e += "  function preDraw(){\n" + t[p0:p1] + "  }\n"
    else: e += "  function handTick(){ return false; }\n  function preDraw(){}\n"
    # the board that grows for a card on a phone belongs to the tool's page; the quiz sizes its own board
    e = re.sub(r'  window\.addEventListener\("resize", \(\) => \{ const w = \$\("boardWrap"\).*\n', "", e)
    # a length on the board goes through HIDE as a number, then gets its unit: a hidden one is only a "?", and a length the question gives is never hidden
    wu = '  const wU = v => vs(v) + (S.R && S.R.u ? " " + S.R.u : "");\n'
    if e.count(wu) != 1: sys.exit(f"build.py: {fname}: wU changed shape")
    e = e.replace(wu, '  const wU = v => typeof v === "string" ? v : vs(v) + (S.R && S.R.u ? " " + S.R.u : "");\n')
    if key == "ciu":
        m0 = 'miss && !v.found ? "?" : wU(HIDE("v:miss", m.v))'
        if e.count(m0) != 1: sys.exit("build.py: cut-it-up.html: the labels of the parts changed shape")
        e = e.replace(m0, 'miss && !v.found ? "?" : miss ? wU(HIDE("v:miss", m.v)) : wU(m.v)')
    if "window.addEventListener" in e: sys.exit(f"build.py: {fname}: the engine still listens to the window")
    if "localStorage" in e or "location." in e: sys.exit(f"build.py: {fname}: the engine still reads the address or saved settings")
    for n in need:
        if not re.search(r"^  (?:function|const|let)\s+" + n + r"\b", e, re.M) and not re.search(r"^  (?:const|let) .*\b" + n + r"\s*=", e, re.M):
            sys.exit(f"build.py: {fname} has lost {n!r}")
    for bad in ["function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {fname}: the cut went past the engine ({bad})")
    for hk in hooks:
        if hk not in e: sys.exit(f"build.py: {fname} has lost the hook {hk}")
    names = set(re.findall(r"^  (?:function|const|let)\s+([A-Za-z_$][\w$]*)", e, re.M))
    for m in re.finditer(r"^  (?:const|let) (.*);(?:\s*/\*.*\*/)?$", e, re.M):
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
            mm = re.match(r"\s*([A-Za-z_$][\w$]*)\s*=(?!=)", part)
            if mm: names.add(mm.group(1))
    names = sorted(names - {"draw", "wake", "buildWork", "playOn", "HOOK"})
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    extra = "      reset(){ lastSvg = \"\"; Object.keys(OVS).forEach(k => { OVS[k].remove(); delete OVS[k]; }); },\n"
    return (f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n" + e.rstrip() +
            f"\n  return {{\n{extra}{api}\n  }};\n}})(HOOK);\n")

ENGS = {k: engine(k, f, need, hooks) for k, (f, need, hooks) in TOOLS.items()}
if os.environ.get("AAQ_ENGINES"):
    open(os.environ["AAQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values())); sys.exit(0)
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: the maths in HTML, the board and the cards on it (Unroll It's block holds the other two's)
t = open(os.path.join(SRC, "unroll-it.html"), encoding="utf-8").read()
a = t.index("/* ================= Unroll It"); css1 = t[a:t.index("</style>", a)]
x = css1.index("/* the calculator, docked beside the board */"); y = css1.index("/* the question card */", x)
z = css1.index("/* five tabs: one row", y); w = css1.index(".cG{", z)
TOOLCSS = css1[:x] + css1[css1.index("/* the working: a small table */", y):z] + css1[w:]

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js"]
TAIL = ["c6_plans.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_end.js"]
MAKERS = {"comp": ["m_comp.js"], "net": ["m_net.js"], "cyl": ["m_cyl.js"]}
NEEDS = {"comp": ["ciu"], "net": ["oio"], "cyl": ["uri"], "mix": ["ciu", "oio", "uri"]}
PICS = rd("pics.js")

def bundle(scope):
    mk = []
    for s in (["comp", "net", "cyl"] if scope == "mix" else [scope]): mk += MAKERS[s]
    src = "".join(rd("parts", p) for p in COMMON) + "".join(rd("parts", p) for p in mk) + "".join(rd("parts", p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + "".join(ENGS[k] for k in NEEDS[scope])).replace("/*@PICS@*/", PICS)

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
HIDEBLK = C1[C1.index("function hideFor"):C1.index("const HOOK = ")]
C2 = rd("parts", "c2_engine.js"); C2 = C2[C2.index("/*@PICS@*/") + len("/*@PICS@*/"):]
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
def core(fname, title, name, engs, makers, ws):
    body = ("  /* =====================================================================\n"
            f"     {title} — THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/area-a-quiz/build.py: the teaching tools' engines, cut from their tool-shell\n"
            f"     sources and wrapped ({', '.join('ENG.' + e for e in engs)}); pics.js; the quizzes' question makers; then ws/common.js\n"
            f"     and ws/{ws}. Change a tool's maths or these files, then re-run build.py and\n"
            f"     tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, redraw:() => {}, wake:() => {}, keys:() => {}, on:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS[e] for e in engs) + PICS + WSPRE + C2
            + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js") + "".join(rd("parts", p) for p in makers) + rd("ws", "common.js") + rd("ws", ws))
    open(os.path.join(WSRC, fname), "w", encoding="utf-8").write(body)
core("_cpa_core.js", "COMPOSITE AREAS", "composite-areas", ["ciu"], ["m_comp.js"], "comp.js")
core("_nsa_core.js", "NETS AND SURFACE AREA", "nets-and-surface-area", ["oio", "uri"], ["m_net.js", "m_cyl.js"], "nets.js")

TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
IT = "/interactive-tools/stage-5/measurement-space/"
QU = "/online-quizzes/stage-5/measurement-space/area-and-surface-area/"
SPACE = "<b>Faded by level</b>: at Sweet a frame for every step, with a box for each number; at Mild the steps are named and you write the working; at Medium and Spicy ruled lines."
PAGES_WS = {
 "composite-areas": dict(title="Composite Areas",
   desc="Differentiated A4 worksheets on the areas of composite shapes (Stage 5 Core, MA5-ARE-C-01), from the Cut It Up teaching tool: missing lengths, cut a shape into rectangles, triangles and trapeziums and add, semicircles, quarter circles and sectors, shapes with curves, shaded areas, paths and borders, plans and costs, which working gives the area, spot the mistake, back from an area to a length, and design a shape with a given area on a centimetre grid. Decimals, and answers in terms of pi from Medium. Shapes drawn to scale, Sweet to Spicy, with an answer key and the working.",
   sub=f'Printable A4 worksheets from the <a href="{IT}cut-it-up/">Cut It Up</a> teaching tool and its <a href="{QU}composite-areas.html">Composite Areas</a> Student Quiz. Stage 5 Core, <b>MA5-ARE-C-01</b>. One idea runs through the paper: <b>cut it into shapes you know, then add them up or take a part away.</b> Every shape is drawn to scale, but not at its true size.',
   lv="<b>Sweet</b>: two pieces, whole numbers, the cuts drawn. <b>Mild</b>: draw your own cuts, a diameter to halve, rings, paths, decimals. <b>Medium</b>: trapeziums, sectors, answers in terms of &pi; mixed in, costs. <b>Spicy</b>: a leaf, a flower, several steps, exact answers.",
   types="The order is the teaching tool's: <b>missing lengths</b> (A), <b>cut and add</b> (B), <b>curves</b> (C, D), <b>take a part away</b> (E, F) and <b>plans</b> (G). Then spot the mistake (I) and backwards (J, Medium or Spicy). H, K and L are off until ticked.",
   ex="The worked example is a rectangle with a semicircle on top: cut it, find each part, then add.",
   sets=[("A,B", "Cut and add"), ("C,D", "Curves"), ("E,F", "Take a part away"), ("G,I", "Real life"), ("H,I,J", "Think hard"), ("K", "Design it")]),
 "nets-and-surface-area": dict(title="Nets and Surface Area",
   desc="Differentiated A4 worksheets on nets and surface area (Stage 5 Core, MA5-ARE-C-01), from the Open It Out and Unroll It teaching tools: lengths on a net, is it a net, finish the net on a grid, the surface area of prisms face by face, one strip and two ends, the label of a can, the surface area of closed, open and half cylinders, joined solids, pipes and holes, fish tanks, tents, pools and cakes, spot the mistake, back from a surface area to a length, and four true-size nets with glue tabs to cut out and fold (cube, box, triangular prism, cylinder). Sweet to Spicy, with an answer key and the working.",
   sub=f'Printable A4 worksheets from the <a href="{IT}open-it-out/">Open It Out</a> and <a href="{IT}unroll-it/">Unroll It</a> teaching tools and their Student Quizzes (<a href="{QU}nets-and-prisms.html">Nets and Prisms</a>, <a href="{QU}cylinders-and-composite-solids.html">Cylinders and Composite Solids</a>). Stage 5 Core, <b>MA5-ARE-C-01</b>. One idea runs through the paper: <b>open the solid out flat, then add the areas of all its faces.</b> Print at 100% (not &ldquo;fit to page&rdquo;) for the true-size nets.',
   lv="<b>Sweet</b>: cubes, boxes and right triangles, whole numbers, a radius. <b>Mild</b>: more prisms, a diameter to halve, half cylinders. <b>Medium</b>: a slope to find first, answers in terms of &pi; mixed in, pipes, costs. <b>Spicy</b>: L-shaped and pentagonal prisms, joined solids, exact answers.",
   types="The order is the teaching tools'. <b>Open It Out</b>: nets and prisms (A to E). <b>Unroll It</b>: cylinders and joined solids (F to I). Then <b>in context</b> (J), spot the mistake (K) and backwards (L). I and L need Medium or Spicy. <b>Make it</b> (M) prints four true-size nets, a page each; M and N are off until ticked.",
   ex="The worked example follows the sections you tick: a rectangular prism, or a closed cylinder.",
   sets=[("A,B,C", "Nets"), ("D,E", "Prisms"), ("F,G", "Cylinders"), ("H,I", "Joined solids and pipes"), ("J", "Real life"), ("K,L", "Think hard"), ("M", "Make it: true-size nets")]),
}
for name, P in PAGES_WS.items():
    sets = '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{a}">{b}</button>\n' for a, b in P["sets"] + [("", "A bit of everything")]) + "          </div>\n"
    h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
         .replace("@SPACENOTE@", SPACE).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
         .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS + "\n" + "/* the tools' own rules above are for a screen; the paper's come last */\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1; h = h.replace(a, sets + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)

# ---------- the quizzes ----------
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read() + "\n" + TOOLCSS + "\n" + rd("extra.css"))
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
JS = {}
for scope in ["comp", "net", "cyl", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("composite-areas", "comp", "Composite Areas",
   "Ten questions on the areas of composite shapes, Sweet to Spicy: find the missing lengths, cut a shape your own way on the board, add the parts or take a part away, semicircles, quarter circles and sectors, shapes with curves, shaded areas and paths, plans and costs, spot the mistake, and back from an area to a length. Answers as decimals, and in terms of pi from Medium."),
  ("nets-and-prisms", "net", "Nets and Prisms",
   "Ten questions on nets and the surface areas of prisms, Sweet to Spicy: count the faces, lengths on a net, is it a net, choose the net, drag a face until it folds up, which edges join, surface areas from nets, the strip and two ends, click the faces that aren't needed, tents, tanks and sheds with costs, spot the mistake, and back from a surface area to a length."),
  ("cylinders-and-composite-solids", "cyl", "Cylinders and Composite Solids",
   "Ten questions on the surface areas of cylinders and composite solids, Sweet to Spicy: how long is the label, the curved surface, closed, open and half cylinders, joined solids and what is hidden, pipes and boxes with a hole, click the surfaces that aren't needed, tanks, pools, rollers and pipes, spot the mistake, and back from a surface area to a height. Answers as decimals, and in terms of pi from Medium."),
  ("mixed", "mix", "Area and Surface Area: Mixed",
   "Ten questions mixing composite areas, nets and prisms, and cylinders and composite solids, Sweet to Spicy."),
]
shell = rd("shell.html")
for slug, scope, title, desc in PAGES:
    short = "Area and Surface Area, Mixed" if scope == "mix" else title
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
