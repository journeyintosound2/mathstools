#!/usr/bin/env python3
"""Build the three Volume B student quizzes and the bank of the worksheet creator (Stage 5 Path, MA5-VOL-P-01).

    python3 tools/volume-b-quiz/build.py                                                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . volume-of-pyramids-cones-and-spheres       (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

The teaching tools give the solids, the volumes and the models, each cut from its tool-shell source, from the first
helper after `"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT", plus its HANDS section, and
wrapped in a factory of its own:
    ENG.ont = One Third (every page)
    ENG.slh = Slant Heights (Mixed only: the surface areas of the same solids, made by tools/area-b-quiz/parts/m_*.js)
The saved settings and the page address are replaced with plain stand-ins; each tool's HIDE (identity in the tool)
asks the quiz instead (HOOK.hide), so a value reads "?" until the question is checked; its listeners go through HOOK.on,
which only passes them on while that engine is on the board and its step is live. The picture also goes through HOOK.scene,
so a question can leave a length off, or show it as "?".
One Third has no line to click on a solid. The quizzes need one (the student clicks the perpendicular height before
working anything out), so build.py gives ENG.ont the two small helpers that find and choose a line, copied from Slant
Heights (the lines themselves are drawn by the code both tools share).
A fix in a tool reaches the quizzes and the worksheet the next time this runs.

Each page loads ONLY the engines it needs: vbq/quiz-<scope>.js (tip, bal: ont; mix: ont, slh). The CSS is shared:
vbq/quiz.css. The worksheet bank: tools/worksheet-frame/src/_vpc_core.js; its page source comes from the Data page template
(tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
ABQ = os.path.join(ROOT, "tools", "area-b-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("VBQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "volume-of-pyramids-cones-and-spheres")
ENGD = os.path.join(OUT, "vbq")
BAR = "  /* =====================================================================\n"
BOARD = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "renderOverlay", "tipOf", "declutter", "derive", "makeQ", "okQ", "mini", "vs", "isInt", "rx", "money"]
TOOLS = {
  "slh": ("slant-heights.html", ["LEN", "LV", "lt", "lk", "RT", "T_W", "T_D", "T_R", "T_RD", "trip", "CTX", "S5", "NMT", "DEFQ", "reorder", "cam", "VIEWS", "HATCH", "pickLine", "hitLine", "foldAt", "liveInit", "baseLab", "valLab", "linesSp", "coneAt", "pyrFaces", "X1", "exTxt", "exVal", "EX", "exMul", "exAdd", "fx", "dpOf", "HXN", "txW"] + BOARD,
          ['HIDE("v:tot", valT())', 'HIDE("tip:" + id', 'HIDE("v:l"', 'HIDE("v:a" + i', 'HIDE("v:S"', 'HIDE("v:H"', 'HIDE("v:C"', 'HIDE("v:c"', 'HIDE("v:fr"', 'HIDE("ask:line"']),
  "ont": ("one-third.html", ["LEN", "LV", "lt", "lk", "RT", "T_W", "T_D", "trip", "CTX", "S4", "S5", "SOL", "SOLof", "VOL", "TRIO", "SPK", "tipLvl", "upLvl", "capLvl", "canG", "tipG", "fillS", "ballG", "ballW", "comp", "hDim", "volT", "cam", "VIEWS", "HATCH", "foldAt", "liveInit", "baseLab", "valLab", "linesSp", "dimOf", "ringPts", "fitWorld", "FOT", "X1", "exTxt", "exVal", "EX", "exMul", "exAdd", "fx", "dpOf", "HXN", "txW", "RAD", "money"] + [x for x in BOARD if x != "money"],
          ['HIDE("v:tot", valT())', 'HIDE("tip:" + id', 'HIDE("v:l"', 'HIDE("v:l2"', 'HIDE("v:half"', 'HIDE("v:A"', 'HIDE("v:P"', 'HIDE("v:S"', 'HIDE("v:W"', 'HIDE("v:H"', 'HIDE("v:a" + i', 'HIDE("v:r"', 'HIDE("v:dec"', 'HIDE("v:lit"', 'HIDE("v:n"', 'HIDE("v:N"', 'HIDE("v:cb"'])
}

def section(t, head, fname):
    a = BAR + "     " + head
    if t.count(a) != 1: sys.exit(f"build.py: {fname} should have one section {head!r}")
    i = t.index(a); j = t.index(BAR, i + len(a))
    return t[t.index("===================================================================== */\n", i) + 72:j]

def pickers():
    """a line on the solid, found and chosen: from Slant Heights' hands"""
    t = open(os.path.join(SRC, "slant-heights.html"), encoding="utf-8").read()
    m = re.search(r"  function hitLine\(p\)\{.*\}\n  function pickLine\(id\)\{.*\}\n", t)
    if not m: sys.exit("build.py: slant-heights.html: hitLine and pickLine changed shape")
    return "  S.pick = null; S.hv = null;\n" + m.group(0) + """  const lineOn = () => atRest() && curId() === "lineq";
  HOOK.on("ont", "boardWrap", "pointerdown", e => { if(e.target.closest(".ov") || !lineOn()) return; const h = hitLine(boardPt(e)); if(h){ e.preventDefault(); pickLine(h); } });
  HOOK.on("ont", "boardWrap", "pointermove", e => { const h = lineOn() && !e.target.closest(".ov") ? hitLine(boardPt(e)) : null; $("boardWrap").classList.toggle("pointer", !!h); if(h !== S.hv && !(h == null && S.hv == null)){ S.hv = h; draw(); } });
  HOOK.on("ont", "boardWrap", "pointerleave", () => { if(S.hv){ S.hv = null; draw(); } });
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
    h = section(t, {"slh": "HANDS ON THE BOARD: choosing a line", "ont": "HANDS ON THE BOARD: dragging the point"}[key], fname)
    h = re.sub(r'\$\("(boardWrap|bOv|workIn)"\)\.addEventListener\(', lambda k: f'HOOK.on("{key}", "{k.group(1)}", ', h)
    h = re.sub(r"  \$\(\"workIn\"\).*\n", "", h)
    if "addEventListener" in h: sys.exit(f"build.py: {fname}: a listener in HANDS doesn't go through HOOK.on")
    e += h
    # what moves by hand (folding, turning, a face gliding into place) is part of the tool's own loop: one function here
    lo, hi = {"slh": ("    /* a solid opening out */\n", "    if(S.settle && now < S.settle) busy = true;\n"), "ont": ("    /* pouring, sliding, pulling apart */\n", "    if(S.settle && now < S.settle) busy = true;\n")}[key]
    p0 = t.index(lo); p1 = t.index(hi, p0)
    auto = re.search(r"  const AUTO = \{.*?\};\n", t)
    e += ((auto.group(0) if key == "ont" and auto else "") + "  function handTick(dt){\n    let busy = false;\n" + t[p0:p1] + "    return busy;\n  }\n  function preDraw(){}\n")
    if key == "ont":
        e += pickers()
        # what the board asks while a line is being chosen (Slant Heights has the same card)
        r1 = '    if(id === "radq") top("radq", '
        if e.count(r1) != 1: sys.exit("build.py: one-third.html: ovFor changed shape")
        e = e.replace(r1, """    if(id === "lineq") top("lineq", `<div class="ovRow"><span class="ovAsk">${S.pick ? HIDE("ask:next", "") : HIDE("ask:line", "Click the height")}</span></div>`);\n    else """ + r1.strip() + " ")
    # the board that grows for a card on a phone belongs to the tool's page; the quiz sizes its own board
    e = re.sub(r'  window\.addEventListener\("resize", \(\) => \{ const w = \$\("boardWrap"\).*\n', "", e)
    # a length on the board goes through HIDE as a number, then gets its unit: a hidden one is only a "?", and a length the question gives is never hidden
    wu = '  const wU = v => vs(v) + (S.R && S.R.u ? " " + S.R.u : "");\n'
    if e.count(wu) != 1: sys.exit(f"build.py: {fname}: wU changed shape")
    e = e.replace(wu, '  const wU = v => typeof v === "string" ? v : vs(v) + (S.R && S.R.u ? " " + S.R.u : "");\n')
    if key in ("slh", "ont"):
        m0 = "    SC[v.st](sp, boxAt(k, margOf(v)), v, k); cam(S.cz, S.ce);\n    return declutter(sp);\n  }\n"
        if e.count(m0) != 1: sys.exit(f"build.py: {fname}: the end of sceneAt changed shape")
        # a picture on a card has no cards on top of it, so it keeps no room for them
        r0 = "  function resFor(k){\n"
        if e.count(r0) != 1: sys.exit(f"build.py: {fname}: resFor changed shape")
        e = e.replace(r0, r0 + "    if(G.card) return { top:0, right:0, bot:0 };\n")
        e = e.replace(m0, m0.replace(" cam(S.cz, S.ce);\n    return declutter(sp)", f' const sq = HOOK.scene(sp, v, "{key}", k); cam(S.cz, S.ce);\n    return declutter(sq)'))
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
if os.environ.get("VBQ_ENGINES"):
    open(os.environ["VBQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values())); sys.exit(0)
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: the maths in HTML, the board and the cards on it (One Third's block)
t = open(os.path.join(SRC, "one-third.html"), encoding="utf-8").read()
a = t.index("/* ================= One Third"); css1 = t[a:t.index("</style>", a)]
x = css1.index("/* the calculator, docked beside the board */"); y = css1.index("/* the question card */", x)
z = css1.index("/* five tabs: one row", y); w = css1.index(".cG{", z)
TOOLCSS = css1[:x] + css1[css1.index("/* the working: a small table */", y):z] + css1[w:]

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js"]
TAIL = ["c6_plans.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_end.js"]
MAKERS = {"tip": ["m_tip.js"], "bal": ["m_tip.js", "m_bal.js"], "mix": ["m_tip.js", "m_bal.js", "m_mix.js"]}
NEEDS = {"tip": ["ont"], "bal": ["ont"], "mix": ["ont", "slh"]}
# the surface areas on the Mixed page: the Area B quizzes' own question makers, with Slant Heights' engine
AREA_MK = "".join(open(os.path.join(ABQ, "parts", f), encoding="utf-8").read() for f in ["m_sla.js", "m_pyc.js", "m_sph.js"])

def bundle(scope):
    mk = "".join(rd("parts", p) for p in MAKERS[scope][:2]) + (AREA_MK + rd("parts", "m_mix.js") if scope == "mix" else "")
    src = "".join(rd("parts", p) for p in COMMON) + mk + "".join(rd("parts", p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
    body = src[:src.index("/*@ENGINES@*/")] + src[src.index("/*@PICS@*/"):]
    names = re.findall(r"^function ([A-Za-z_$][\w$]*)", body, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: two functions called {twice}")
    out = src.replace("/*@ENGINES@*/", "const ENG = {};\n" + "".join(ENGS[k] for k in NEEDS[scope])).replace("/*@PICS@*/", "")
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
            "     Written by tools/volume-b-quiz/build.py: the teaching tool's engine, cut from its tool-shell\n"
            f"     source and wrapped ({', '.join('ENG.' + e for e in engs)}); the quizzes' question makers; then ws/common.js\n"
            f"     and ws/{ws}. Change a tool's maths or these files, then re-run build.py and\n"
            f"     tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, scene:(sp, v, e, k) => sceneFor(sp, v, ENG[e], k), redraw:() => {}, wake:() => {}, keys:() => {}, on:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS[e] for e in engs) + WSPRE + C2
            + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js") + "".join(rd("parts", p) for p in makers) + rd("ws", "common.js") + rd("ws", ws))
    open(os.path.join(WSRC, fname), "w", encoding="utf-8").write(body)
WS_ON = os.path.exists(os.path.join(HERE, "ws", "vpc.js"))
if WS_ON: core("_vpc_core.js", "VOLUME OF PYRAMIDS, CONES AND SPHERES", "volume-of-pyramids-cones-and-spheres", ["ont"], ["m_tip.js", "m_bal.js"], "vpc.js")

TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
IT = "/interactive-tools/stage-5/measurement-space/"
QU = "/online-quizzes/stage-5/measurement-space/volume-of-pyramids-cones-and-spheres/"
SPACE = "<b>Faded by level</b>: at Sweet a frame for every step, with a box for each number; at Mild the steps are named and you write the working; at Medium and Spicy ruled lines."
PAGES_WS = {
 "volume-of-pyramids-cones-and-spheres": dict(title="Volume of Pyramids, Cones and Spheres",
   desc="Differentiated A4 worksheets on the volumes of pyramids, cones, spheres and composite solids (Stage 5 Path, MA5-VOL-P-01), from the One Third teaching tool: draw how far the water comes up the can, the area of the base given, square and rectangular pyramids, cones, the height from the slant height, part of the way up, spheres and half spheres, solids joined and cut out, which formula for each piece, litres, trips and cups, melted and made into something else, cover or fill, spot the mistake, and back from a volume to a length. Decimals, and answers in terms of pi from Medium. One page to cut out and make at its true size: a cone and the can that three of them fill. Sweet to Spicy, with an answer key and the working.",
   sub=f'Printable A4 worksheets from the <a href="{IT}one-third/">One Third</a> teaching tool and its Student Quizzes (<a href="{QU}pyramids-and-cones.html">Pyramids and Cones</a>, <a href="{QU}spheres-and-composite-solids.html">Spheres and Composite Solids</a>). Stage 5 Path, <b>MA5-VOL-P-01</b>. One idea runs through the paper: <b>a pyramid or a cone holds one third of the box or the can around it, so use the perpendicular height, not the slant height.</b> Every solid is drawn to scale, but only the page to cut out is at its true size.',
   lv="<b>Sweet</b>: whole numbers, and the area of the base is given in section B. <b>Mild</b>: the area of the base first, diameters. <b>Medium</b>: the height from the slant height, answers in terms of &pi; mixed in, contexts. <b>Spicy</b>: square roots, several steps, exact answers, and back from a volume to a length.",
   types="The order is the teaching tool's: <b>one third of the can</b> (A, B), <b>pyramids and cones</b> (C, D), <b>the height from the slant height</b> (E), <b>part of the way up</b> (F), <b>spheres</b> (G), <b>composite solids</b> (H, I), then <b>in context</b> (J) and <b>melt it, make it again</b> (K, Medium or Spicy). Then cover or fill (L), spot the mistake (M) and backwards (N, Medium or Spicy). <b>Make it</b> (O) prints a cone and its can at their true size, to fill with rice. P (fluency) is off until ticked.",
   ex="The worked example is a square pyramid with both heights marked: use the perpendicular one, find the box, then take one third.",
   sets=[("A,B", "One third"), ("C,D,E", "Pyramids and cones"), ("G,H,I", "Spheres and composite solids"), ("J,K", "In context"), ("F,L,M,N", "Think hard"), ("O", "Make it: a cone and its can")]),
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
for scope in ["tip", "bal", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("pyramids-and-cones", "tip", "Volume of Pyramids and Cones",
   "Ten questions on the volumes of pyramids and cones, Sweet to Spicy: three cones fill the can, click the perpendicular height before you calculate, the area of the base given and then found first, the height from the slant height, a cup filled part of the way up, tents, candles and piles of sand, trips and cups to count, which working, spot the mistake, longer lengths, and back from a volume to a height, a radius, a side or a slant height. Answers as decimals, and in terms of pi from Medium."),
  ("spheres-and-composite-solids", "bal", "Volume of Spheres and Composite Solids",
   "Ten questions on the volumes of spheres, half spheres and composite solids, Sweet to Spicy: a ball in its can, which formula each piece needs, add or take away, solids joined together and solids with a piece cut out, millilitres and litres, cups of soup, a longer radius, metal melted into cones and balls, which working, spot the mistake, and back from a volume to a radius or a length. Answers as decimals, and in terms of pi from Medium."),
  ("mixed", "mix", "Volume of Pyramids, Cones and Spheres: Mixed",
   "Ten questions mixing the volumes of pyramids, cones, spheres and composite solids with surface areas of the same solids, Sweet to Spicy: decide first whether a job covers a surface or fills a space, and which height it needs."),
]
shell = rd("shell.html")
for slug, scope, title, desc in PAGES:
    short = "Volume of Pyramids, Cones and Spheres, Mixed" if scope == "mix" else title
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
