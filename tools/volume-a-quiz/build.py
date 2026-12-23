#!/usr/bin/env python3
"""Build the three Volume A student quizzes and the bank of the worksheet creator (Stage 5 Core, MA5-VOL-C-01).

    python3 tools/volume-a-quiz/build.py                                       (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . volume-of-composite-solids      (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

The teaching tools give the solids, the volumes and the models, each cut from its tool-shell source, from the first
helper after `"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT", plus its HANDS section (so a
student can click the uniform face, cut it, or sort the jobs on the board), and wrapped in a factory of its own:
    ENG.lbl = Layer by Layer (every page)
    ENG.uri = Unroll It, ENG.oio = Open It Out (Mixed only: surface areas, made by tools/area-a-quiz/parts/m_cyl.js, m_net.js)
The saved settings and the page address are replaced with plain stand-ins; each tool's HIDE (identity in the tool)
asks the quiz instead (HOOK.hide), so a value reads "?" until the question is checked; its listeners go through HOOK.on,
which only passes them on while that engine is on the board and its step is live. Layer by Layer's picture also goes
through HOOK.scene, so a question can shade the uniform face, leave a length off, or show it as "?". A fix in a tool
reaches the quizzes and the worksheet the next time this runs.

Each page loads ONLY the engines it needs: vaq/quiz-<scope>.js (pri, com: lbl; mix: lbl, uri, oio). The CSS is shared:
vaq/quiz.css. The worksheet bank: tools/worksheet-frame/src/_vcs_core.js; its page source comes from the Data page template
(tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
AAQ = os.path.join(ROOT, "tools", "area-a-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("VAQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "volume-of-composite-solids")
ENGD = os.path.join(OUT, "vaq")
BAR = "  /* =====================================================================\n"
BOARD = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "renderOverlay", "tipOf", "declutter", "derive", "makeQ", "okQ", "mini", "vs", "isInt", "rx", "money"]
TOOLS = {
  "lbl": ("layer-by-layer.html", ["faceOf", "PRI", "clipFace", "spans", "farFirst", "SOL", "BASE", "CTX", "HOLD_C", "MAKE_C", "fin5", "frac360", "litres", "coverOK", "groupsOf", "sumOf", "exTxt", "exVal", "EX", "exMul", "piCo", "roomy", "onB", "pgS", "runSlice", "liveInit", "pickFace", "autoWay", "foldAt", "SA0", "MF"] + BOARD,
          ['HIDE("v:A", exTxt(R.A))', 'HIDE("v:tot", exH(R.V))', 'HIDE("v:miss"', 'HIDE("v:p" + i', 'HIDE("v:l"', 'HIDE("v:u"', 'HIDE("v:w"', 'HIDE("v:h"']),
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
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n  const draw = () => HOOK.redraw();\n  const wake = () => HOOK.wake();\n  const buildWork = () => {};\n  const playOn = keys => HOOK.keys(keys);\n  let qKey = 0, storySig = \"\", hintKey = \"\", workFit = \"\";\n", 1)
    i = e.index("  const STORE = ")
    j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S)
    tabs = re.search(r"  const TABS = \[[^\]]*\];\n", e[i:j])
    if not m or not tabs: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = tabs.group(0) + m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
    e = e[:i] + stand + "  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    # the hands: cutting, dragging a face, clicking a surface
    h = section(t, {"lbl": "HANDS ON THE BOARD: choosing a face", "oio": "HANDS ON THE BOARD: clicking an edge", "uri": "HANDS ON THE BOARD: choosing surfaces"}[key], fname)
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
    elif key == "lbl":
        lo = "    /* a slice going through the solid */\n"; hi = "    if(S.settle && now < S.settle) busy = true;\n"
        p0 = t.index(lo); p1 = t.index(hi, p0)
        e += "  function handTick(dt){\n    let busy = false;\n" + t[p0:p1] + "    return busy;\n  }\n  function preDraw(){}\n"
    else: e += "  function handTick(){ return false; }\n  function preDraw(){}\n"
    # the board that grows for a card on a phone belongs to the tool's page; the quiz sizes its own board
    e = re.sub(r'  window\.addEventListener\("resize", \(\) => \{ const w = \$\("boardWrap"\).*\n', "", e)
    # a length on the board goes through HIDE as a number, then gets its unit: a hidden one is only a "?", and a length the question gives is never hidden
    wu = '  const wU = v => vs(v) + (S.R && S.R.u ? " " + S.R.u : "");\n'
    if e.count(wu) != 1: sys.exit(f"build.py: {fname}: wU changed shape")
    e = e.replace(wu, '  const wU = v => typeof v === "string" ? v : vs(v) + (S.R && S.R.u ? " " + S.R.u : "");\n')
    if key == "lbl":
        m0 = "    return declutter(sp);\n  }\n\n  /* while a cut solid turns"
        if e.count(m0) != 1: sys.exit("build.py: layer-by-layer.html: the end of sceneAt changed shape")
        e = e.replace(m0, m0.replace("declutter(sp)", 'declutter(HOOK.scene(sp, v, "lbl"))'))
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
if os.environ.get("VAQ_ENGINES"):
    open(os.environ["VAQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values())); sys.exit(0)
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: the maths in HTML, the board and the cards on it (Layer by Layer's block, then what Unroll It adds)
t = open(os.path.join(SRC, "layer-by-layer.html"), encoding="utf-8").read()
a = t.index("/* ================= Layer by Layer"); css1 = t[a:t.index("</style>", a)]
x = css1.index("/* the calculator, docked beside the board */"); y = css1.index("/* the question card */", x)
z = css1.index("/* five tabs: one row", y); w = css1.index(".cG{", z)
TOOLCSS = css1[:x] + css1[css1.index("/* the working: a small table */", y):z] + css1[w:]

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js"]
TAIL = ["c6_plans.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_end.js"]
MAKERS = {"pri": ["m_pri.js"], "com": ["m_pri.js", "m_com.js"]}
NEEDS = {"pri": ["lbl"], "com": ["lbl"], "mix": ["lbl", "uri", "oio"]}
PICS = open(os.path.join(AAQ, "pics.js"), encoding="utf-8").read()
AREA_MK = "".join(open(os.path.join(AAQ, "parts", f), encoding="utf-8").read() for f in ["m_net.js", "m_cyl.js"])

def bundle(scope):
    mk = rd("parts", "m_pri.js") + rd("parts", "m_com.js") + AREA_MK + rd("parts", "m_mix.js") if scope == "mix" else "".join(rd("parts", p) for p in MAKERS[scope])
    src = "".join(rd("parts", p) for p in COMMON) + mk + "".join(rd("parts", p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
    body = src[:src.index("/*@ENGINES@*/")] + src[src.index("/*@PICS@*/"):]
    names = re.findall(r"^function ([A-Za-z_$][\w$]*)", body, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: two functions called {twice}")
    out = src.replace("/*@ENGINES@*/", "const ENG = {};\n" + "".join(ENGS[k] for k in NEEDS[scope])).replace("/*@PICS@*/", PICS if scope == "mix" else "")
    # the prisms' plans belong to every page that has the prisms' makers; a page only shows its own
    return out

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
HIDEBLK = C1[C1.index("function hideFor"):C1.index("const HOOK = ")]          # with the picture's changes (SCN, sceneFor)
C2 = rd("parts", "c2_engine.js"); C2 = C2[C2.index("/*@PICS@*/") + len("/*@PICS@*/"):]
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
def core(fname, title, name, engs, makers, ws):
    body = ("  /* =====================================================================\n"
            f"     {title} — THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/volume-a-quiz/build.py: the teaching tool's engine, cut from its tool-shell\n"
            f"     source and wrapped ({', '.join('ENG.' + e for e in engs)}); the quizzes' question makers; then ws/common.js\n"
            f"     and ws/{ws}. Change a tool's maths or these files, then re-run build.py and\n"
            f"     tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, scene:(sp, v, e) => sceneFor(sp, v, ENG[e]), redraw:() => {}, wake:() => {}, keys:() => {}, on:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS[e] for e in engs) + WSPRE + C2
            + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js") + "".join(rd("parts", p) for p in makers) + rd("ws", "common.js") + rd("ws", ws))
    open(os.path.join(WSRC, fname), "w", encoding="utf-8").write(body)
core("_vcs_core.js", "VOLUME OF COMPOSITE SOLIDS", "volume-of-composite-solids", ["lbl"], ["m_pri.js", "m_com.js"], "vol.js")

TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
IT = "/interactive-tools/stage-5/measurement-space/"
QU = "/online-quizzes/stage-5/measurement-space/volume-of-composite-solids/"
SPACE = "<b>Faded by level</b>: at Sweet a frame for every step, with a box for each number; at Mild the steps are named and you write the working; at Medium and Spicy ruled lines."
PAGES_WS = {
 "volume-of-composite-solids": dict(title="Volume of Composite Solids",
   desc="Differentiated A4 worksheets on the volumes of prisms, cylinders and composite solids (Stage 5 Core, MA5-VOL-C-01), from the Layer by Layer teaching tool: shade the uniform face, one layer then the height, prisms lying on their side, cylinders, half and quarter cylinders and sectors, two solids joined, holes taken away, cover or fill, litres and millilitres, pools, tanks and troughs, concrete and what it costs, the depth of the water, spot the mistake, back from a volume to a length, and design a container that holds exactly 1 litre. Decimals, and answers in terms of pi from Medium. Solids drawn to scale, Sweet to Spicy, with an answer key and the working.",
   sub=f'Printable A4 worksheets from the <a href="{IT}layer-by-layer/">Layer by Layer</a> teaching tool and its Student Quizzes (<a href="{QU}prisms-cylinders-and-sectors.html">Prisms, Cylinders and Sectors</a>, <a href="{QU}composite-solids-and-capacity.html">Composite Solids and Capacity</a>). Stage 5 Core, <b>MA5-VOL-C-01</b>. One idea runs through the paper: <b>shade the uniform face, find its area, then multiply by the length.</b> Every solid is drawn to scale, but not at its true size.',
   lv="<b>Sweet</b>: the uniform face is shaded, whole numbers. <b>Mild</b>: shade it yourself, prisms on their side, a diameter to halve. <b>Medium</b>: sectors, answers in terms of &pi; mixed in, holes, costs. <b>Spicy</b>: a pool with a sloping floor, the depth of the water, exact answers, backwards.",
   types="The order is the teaching tool's: <b>the uniform face</b> (A), <b>prisms</b> (B, C), <b>cylinders and sectors</b> (D, E), <b>two solids and holes</b> (F, G), then <b>litres</b> (H, I) and <b>in context</b> (J). Then depth of water (K, Medium or Spicy), spot the mistake (L) and backwards (M, Medium or Spicy). <b>Design it</b> (N) asks for a container that holds exactly 1 litre. O (fluency) is off until ticked.",
   ex="The worked example is a half cylinder on a box: shade the uniform face, find its area, then multiply by the length.",
   sets=[("A,B,C", "Uniform face and prisms"), ("D,E", "Cylinders and sectors"), ("F,G", "Composite solids"), ("H,I,J", "Litres and real life"), ("K,L,M", "Think hard"), ("N", "Design it: 1 litre")]),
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
for scope in ["pri", "com", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("prisms-cylinders-and-sectors", "pri", "Prisms, Cylinders and Sectors",
   "Ten questions on the volumes of prisms, cylinders and parts of cylinders, Sweet to Spicy: cubes in a layer, click the uniform face and slice the solid to check, prisms lying on their side, cut the face your own way, cylinders, half and quarter cylinders and sectors, doubling a length, spot the mistake, and back from a volume to a length, a radius or an angle. Answers as decimals, and in terms of pi from Medium."),
  ("composite-solids-and-capacity", "com", "Composite Solids and Capacity",
   "Ten questions on the volumes of composite solids and how much they hold, Sweet to Spicy: cover or fill, two solids joined, holes, millilitres, litres and kilolitres, fish tanks, troughs and a pool with a sloping floor, concrete and what it costs, the depth of the water, half as deep, spot the mistake, and back from a volume to a height or a radius. Answers as decimals, and in terms of pi from Medium."),
  ("mixed", "mix", "Volume: Mixed",
   "Ten questions mixing prisms, cylinders, sectors, composite solids and capacity with some surface area, Sweet to Spicy: decide first whether each job covers a surface or fills a space."),
]
shell = rd("shell.html")
for slug, scope, title, desc in PAGES:
    short = "Volume, Mixed" if scope == "mix" else title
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
