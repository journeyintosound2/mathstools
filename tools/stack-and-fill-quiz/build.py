#!/usr/bin/env python3
"""Build the four Stack and Fill student quizzes and the bank of the worksheet creator (Stage 4, MA4-VOL-C-01).

    python3 tools/stack-and-fill-quiz/build.py                              (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . volume-and-capacity          (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

The teaching tool gives the solids, the volumes and the models. Its engine is cut from its tool-shell source, from the first
helper after `"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT", plus its HANDS section, and wrapped
in a factory: ENG.saf. The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the
tool) asks the quiz instead (HOOK.hide), so a value reads "?" until the question is checked; its listeners go through HOOK.on, which
only passes them on while the board's step is live. The picture also goes through HOOK.scene, so a question can leave a length off,
or show it as "?".
The tool has no face to click on a solid. The quizzes need one (the student clicks the cross-section before working anything
out), so build.py gives ENG.saf the small helpers that find and choose a face (pickers, below).
A fix in the tool reaches the quizzes and the worksheet the next time this runs.

Each page loads sfq/quiz-<scope>.js (vp, cc, mp, mix) and the shared sfq/quiz.css. The worksheet bank is
tools/worksheet-frame/src/_vac_core.js; its page source comes from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("SFQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space", "stack-and-fill")
ENGD = os.path.join(OUT, "sfq")
BAR = "  /* =====================================================================\n"
TOOLS = {
  "saf": ("stack-and-fill.html", ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "renderOverlay", "tipOf", "declutter", "derive", "makeQ", "okQ", "mini", "paint", "frame", "vs", "isInt", "rx", "money",
            "CTX", "THING", "CONV", "ML", "COMB", "PF", "SL", "PT", "VIEW", "setView", "EYE", "bodyF", "bodyQ", "paperSvg", "paperBox", "colMax", "rowMax", "footOf", "sameViews", "limitsOf", "seesOut", "cubeList", "hiddenOf", "cubesOf", "building", "puzzle", "sumH",
            "inPoly", "pgS", "HATCH", "foldAt", "liveInit", "exTxt", "exVal", "EX", "exMul", "fx", "dpOf", "txW", "RAD", "CUB", "EDG"],
          ['HIDE("v:tot"', 'HIDE("tip:" + id', 'HIDE("v:A"', 'HIDE("v:r"', 'HIDE("v:x"', 'HIDE("v:y"', 'HIDE("v:t"', 'HIDE("v:up"', 'HIDE("v:lit"', 'HIDE("v:min"', 'HIDE("v:cost"', 'HIDE("v:dec"', 'HIDE("v:rr"', 'HIDE("v:cres"', 'HIDE("v:run"', 'HIDE("v:okb"', 'HIDE("v:ck" + n']),
}

def section(t, head, fname):
    a = BAR + "     " + head
    if t.count(a) != 1: sys.exit(f"build.py: {fname} should have one section {head!r}")
    i = t.index(a); j = t.index(BAR, i + len(a))
    return t[t.index("===================================================================== */\n", i) + 72:j]

def pickers():
    """a face of a prism, found and chosen: the cross-section (cap), or one of the sides"""
    return """  S.pick = null; S.hv = null;
  /* the faces of the prism that we can see: the cross-section first, because it is drawn last */
  function facesNow(){ if(!S.R || !S.R.f) return []; const b = prB("so", bodyQ()), F = bodyF(b).filter(f => dot3(f.n, VW[2]) > 1e-6); return F.filter(f => f.cap).concat(F.filter(f => !f.cap)).map((f, i) => ({ id:f.cap ? "cap" : "s" + f.sd, cap:!!f.cap, P:f.P.map(PT) })); }
  function hitLine(p){ G.hit = facesNow(); const pp = [p[0], -p[1]], h = G.hit.find(f => inPoly(f.P.map(q => [q[0], -q[1]]), pp)); return h ? h.id : null; }
  function pickLine(id){ S.pick = id; S.hv = null; draw(); }
  const lineOn = () => atRest() && curId() === "faceq";
  HOOK.on("saf", "boardWrap", "pointerdown", e => { if(e.target.closest(".ov") || !lineOn()) return; const h = hitLine(boardPt(e)); if(h){ e.preventDefault(); pickLine(h); } });
  HOOK.on("saf", "boardWrap", "pointermove", e => { if(!lineOn()) return; const h = !e.target.closest(".ov") ? hitLine(boardPt(e)) : null; $("boardWrap").classList.toggle("pointer", !!h); if(h !== S.hv && !(h == null && S.hv == null)){ S.hv = h; draw(); } });
  HOOK.on("saf", "boardWrap", "pointerleave", () => { if(S.hv){ S.hv = null; draw(); } });
"""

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
    h = section(t, "HANDS ON THE BOARD: building with cubes", fname)
    h = re.sub(r'\$\("(boardWrap|bOv|workIn)"\)\.addEventListener\(', lambda k: f'HOOK.on("{key}", "{k.group(1)}", ', h)
    h = re.sub(r"  \$\(\"workIn\"\).*\n", "", h)
    if "addEventListener" in h: sys.exit(f"build.py: {fname}: a listener in HANDS doesn't go through HOOK.on")
    e += h
    # what moves by hand (folding, turning, a face gliding into place) is part of the tool's own loop: one function here
    lo, hi = "    /* pouring, sliding, pulling apart */\n", "    if(S.settle && now < S.settle) busy = true;\n"
    p0 = t.index(lo); p1 = t.index(hi, p0)
    auto = re.search(r"  const AUTO = \{.*?\};\n", t)
    e += ((auto.group(0) if auto else "") + "  function handTick(dt){\n    let busy = false;\n" + t[p0:p1] + "    return busy;\n  }\n  function preDraw(){}\n")
    e += pickers()
    # what the board asks while a face is being chosen
    r1 = '    if(id === "rightq") top(id, '
    if e.count(r1) != 1: sys.exit(f"build.py: {fname}: ovFor changed shape")
    e = e.replace(r1, """    if(id === "faceq") top("faceq", `<div class="ovRow"><span class="ovAsk">${S.pick ? HIDE("ask:next", "") : HIDE("ask:face", "Click a face")}</span></div>`);\n    else """ + r1.strip() + " ")
    # the board that grows for a card on a phone belongs to the tool's page; the quiz sizes its own board
    e = re.sub(r'  window\.addEventListener\("resize", \(\) => \{ const w = \$\("boardWrap"\).*\n', "", e)
    # a length on the board goes through HIDE as a number, then gets its unit: a hidden one is only a "?", and a length the question gives is never hidden
    wu = '  const wU = v => vs(v) + (S.R && S.R.u ? " " + S.R.u : "");\n'
    if e.count(wu) != 1: sys.exit(f"build.py: {fname}: wU changed shape")
    e = e.replace(wu, '  const wU = v => typeof v === "string" ? v : vs(v) + (S.R && S.R.u ? " " + S.R.u : "");\n')
    m0 = "    SC[v.st](sp, v, k); return declutter(sp);\n  }\n"
    if e.count(m0) != 1: sys.exit(f"build.py: {fname}: the end of sceneAt changed shape")
    e = e.replace(m0, f'    SC[v.st](sp, v, k); return declutter(HOOK.scene(sp, v, "{key}", k));\n  }}\n')
    # a picture on a card has no cards on top of it, so it keeps no room for them
    r0 = "  function resFor(k){\n"
    if e.count(r0) != 1: sys.exit(f"build.py: {fname}: resFor changed shape")
    e = e.replace(r0, r0 + "    if(G.card) return { top:0, right:0, bot:0 };\n")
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
if os.environ.get("SFQ_ENGINES"):
    open(os.environ["SFQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values())); sys.exit(0)
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: the maths in HTML, the board and the cards on it (its own block)
t = open(os.path.join(SRC, "stack-and-fill.html"), encoding="utf-8").read()
a = t.index("/* ================= Stack and Fill"); css1 = t[a:t.index("</style>", a)]
x = css1.index("/* the calculator, docked beside the board */"); y = css1.index("/* the question card */", x)
z = css1.index("/* five tabs: one row", y); w = css1.index(".cG{", z)
TOOLCSS = css1[:x] + css1[css1.index("/* the working: a small table */", y):z] + css1[w:]

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "m_base.js"]
TAIL = ["c6_plans.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_end.js"]
MK = ["m_view.js", "m_pris.js", "m_cyl.js", "m_unit.js", "m_miss.js", "m_ctx.js"]
MAKERS = {"vp": MK[:2], "cc": MK[2:4], "mp": MK[4:], "mix": MK}
SCOPES = ["vp", "cc", "mp", "mix"]

def bundle(scope):
    mk = "".join(rd("parts", p) for p in MAKERS[scope])
    src = "".join(rd("parts", p) for p in COMMON) + mk + "".join(rd("parts", p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
    body = src[:src.index("/*@ENGINES@*/")] + src[src.index("/*@PICS@*/"):]
    names = re.findall(r"^function ([A-Za-z_$][\w$]*)", body, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: two functions called {twice}")
    out = src.replace("/*@ENGINES@*/", "const ENG = {};\n" + "".join(ENGS.values())).replace("/*@PICS@*/", "")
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
            "     Written by tools/stack-and-fill-quiz/build.py: the teaching tool's engine, cut from its tool-shell\n"
            f"     source and wrapped ({', '.join('ENG.' + e for e in engs)}); the quizzes' question makers; then ws/common.js\n"
            f"     and ws/{ws}. Change a tool's maths or these files, then re-run build.py and\n"
            f"     tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, scene:(sp, v, e, k) => sceneFor(sp, v, ENG[e], k), redraw:() => {}, wake:() => {}, keys:() => {}, on:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS[e] for e in engs) + WSPRE + C2
            + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js") + rd("parts", "m_base.js") + "".join(rd("parts", p) for p in makers) + rd("ws", "common.js") + rd("ws", ws))
    open(os.path.join(WSRC, fname), "w", encoding="utf-8").write(body)
WS_ON = os.path.exists(os.path.join(HERE, "ws", "saf.js"))
if WS_ON: core("_vac_core.js", "VOLUME AND CAPACITY", "volume-and-capacity", ["saf"], MK, "saf.js")

TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
IT = "/interactive-tools/stage-4/measurement-space/"
QU = "/online-quizzes/stage-4/measurement-space/stack-and-fill/"
SPACE = "<b>Faded by level</b>: at Sweet a frame for every step, with a box for each number; at Mild the steps are named and you write the working; at Medium and Spicy ruled lines."
PAGES_WS = {
 "volume-and-capacity": dict(title="Volume and Capacity",
   desc="Differentiated A4 worksheets on volume and capacity (Stage 4, MA4-VOL-C-01), from the Stack and Fill teaching tool: name and draw the front, right-hand and top views of a building of cubes, plans with the height of each stack, count the hidden cubes, the most and the fewest cubes that fit three views, which solids have a uniform cross-section, layers and slices, triangular, trapezoidal, parallelogram and L-shaped prisms, cylinders, cubic millimetres to cubic metres, millilitres to megalitres, choose the unit, litres in a tank and glasses to fill, missing heights, lengths, areas and radii, contexts to sketch, spot the mistake, doubled lengths, and one sheet of A4 paper rolled two ways. Sweet to Spicy, with an answer key and the working.",
   sub=f'Printable A4 worksheets from the <a href="{IT}stack-and-fill/">Stack and Fill</a> teaching tool and its Student Quizzes (<a href="{QU}views-and-prisms.html">Views and Prisms</a>, <a href="{QU}cylinders-and-capacity.html">Cylinders and Capacity</a>, <a href="{QU}missing-lengths-and-problems.html">Missing Lengths and Problems</a>). Stage 4, <b>MA4-VOL-C-01</b>. One idea runs through the paper: <b>find one layer, then count the layers.</b> Every solid is drawn to scale, but not at its true size.',
   lv="<b>Sweet</b>: whole numbers, views to name, and a box for every number. <b>Mild</b>: views to draw, the radius from the diameter, and the steps are named. <b>Medium</b>: decimals, every kind of prism, contexts to sketch. <b>Spicy</b>: views from behind, mixed units, and working backwards.",
   types="The order is the teaching tool's: <b>views</b> (A to D), <b>slices and prisms</b> (E, F, G), <b>cylinders</b> (H), <b>units and capacity</b> (I, J), <b>the missing length</b> (K) and <b>in context</b> (L). Then spot the mistake (M), and doubled and reshaped (N, Medium or Spicy). <b>Roll it</b> (O) is a hands-on page: two sheets of A4 paper, two tubes, and rice to compare them. P (fluency) is off until ticked.",
   ex="The worked example is a triangular prism: the area of the cross-section, one slice, then all of the slices.",
   sets=[("A,B,C,D", "Views"), ("E,F,G", "Prisms"), ("H", "Cylinders"), ("I,J", "Units and capacity"), ("K,L", "Missing lengths and problems"), ("M,N", "Think hard"), ("O", "Hands-on: roll it")]),
}
for name, P in (PAGES_WS if WS_ON else {}).items():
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
for scope in SCOPES:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("views-and-prisms", "vp", "Volume: Views and Prisms",
   "Ten questions on views of solids and the volumes of prisms, Sweet to Spicy: choose the front, right-hand or top view of a building of cubes, then draw it by clicking squares, count the cubes that are hidden, build a solid from its three views, find the cross-section by clicking it, layers of cubes, rectangular, triangular, trapezoidal, parallelogram and L-shaped prisms, which working, spot the mistake, and doubled lengths."),
  ("cylinders-and-capacity", "cc", "Volume: Cylinders and Capacity",
   "Ten questions on the volumes of cylinders and on units of volume and capacity, Sweet to Spicy: how many boxes fill a cylinder, the area of the circle given and then found first, the radius from the diameter, which cylinder holds more, one sheet of paper rolled two ways, cubic millimetres to cubic metres, millilitres to megalitres, choose the unit, the capacity of cans and tanks, glasses to fill, which working and spot the mistake."),
  ("missing-lengths-and-problems", "mp", "Volume: Missing Lengths and Problems",
   "Ten questions that work backwards from a volume, and volume problems in context, Sweet to Spicy: a missing height, length or area, the edge of a cube, the height and the radius of a cylinder, fish tanks, concrete slabs, rain on a roof, a rock lowered into water, pouring from one container into another, filling a pool, which working and spot the mistake."),
  ("mixed", "mix", "Volume and Capacity: Mixed",
   "Ten questions mixing views, prisms, cylinders, units of volume and capacity, missing lengths and problems in context, Sweet to Spicy."),
]
shell = rd("shell.html")
for slug, scope, title, desc in PAGES:
    short = {"vp":"Views and Prisms", "cc":"Cylinders and Capacity", "mp":"Missing Lengths and Problems", "mix":"Volume and Capacity, Mixed"}[scope]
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
