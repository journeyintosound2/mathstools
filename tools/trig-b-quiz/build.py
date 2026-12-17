#!/usr/bin/env python3
"""Build the three Trigonometry B student quizzes and the two worksheet creators' banks (MA5-TRG-C-02).

    python3 tools/trig-b-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . angles-of-elevation-and-depression
    python3 tools/worksheet-frame/rebuild.py . bearings
    node tools/build-pwa.mjs

Two teaching tools are cut from their tool-shell sources, each from the first helper after `"use strict";` to the section
"THE WORKING, THE QUESTION CARD, THE STEP TEXT" (the engine, the state, the steps, the board and the cards on top of the
board), and wrapped in a factory of their own, as the Trigonometry A build does:
    ENG.lul = (function(HOOK){ …Look Up, Look Down… })(HOOK);      angles of elevation and depression
    ENG.wwb = (function(HOOK){ …Which Way? Bearings… })(HOOK);      true and compass bearings
The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks the
quiz instead (HOOK.hide). A fix in a tool reaches the quizzes and the worksheets the next time this runs.

trb/quiz.js  = parts/c1 … c8, with the engines put in at /*@ENGINES@*/ and pics.js (the sighting, the plan and the compass
               rose, shared with the worksheets) at /*@PICS@*/.
trb/quiz.css = the Data quizzes' look (tools/data-quiz/base.css + quiz-extra.css) + Same Angle, Same Shape's board CSS (both
               tools carry it unchanged) + the two tools' own CSS (each board's background scoped to its engine) + extra.css.
The worksheet banks (tools/worksheet-frame/src/_trel_core.js, _trbe_core.js) = the same engines, pics.js, the quizzes'
question makers (parts/c4*), then ws/common.js and ws/el.js or ws/be.js. The page sources come from the Data page template
(tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("TBQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "trigonometry")
ENGD = os.path.join(OUT, "trb")
BAR = "  /* =====================================================================\n"
COMMON = ["makeQ", "derive", "okQ", "PEOPLE", "toDMS", "nearestMin", "angS", "angV", "vs", "fx", "ap4", "calcShow", "numKeys", "angKeys",
          "RAT", "NAME", "FN", "INV", "sinD", "cosD", "tanD", "atanD", "otherRole", "ratioFor", "isInt", "niceIn", "fromAngle", "fromSides",
          "buildSteps", "renderBoard", "layoutBoard", "renderOverlay", "tipOf", "keysHTML", "keysText", "qSig", "cardParts"]
NEED = {
  "lul": COMMON + ["makeQ1", "makeQ2", "makeQ3", "CTX2", "CTX2I", "QROLE", "QW", "LOOKW", "roundAng", "r2", "sideWord", "geo2", "DEFQ"],
  "wwb": COMMON + ["makeQ1", "makeQ2", "makeQ34", "tb", "compOf", "compS", "fromComp", "backB", "vecOf", "QUART", "eqT2C", "eqC2T", "ruleT2C", "offAxis",
                   "CTX1", "CTX2", "CTXP", "CTXB", "CTXD", "clauses", "legB", "AB", "TRIPLES", "n360", "DIRW", "predOpts", "DEFQ", "ctxOf"],
}
HOOKS = {
  "lul": ['HIDE("tip:"', 'HIDE("v:x", xr)', 'HIDE("v:cres", R.cres)', 'HIDE("v:ans", ansR)', 'HIDE("v:rA", rA.s)', 'HIDE("v:dms", R.dmsS)', 'HIDE("v:h1"', 'HIDE("v:h2"', 'HIDE("v:c1"'],
  "wwb": ['HIDE("tip:"', 'HIDE("v:ans", R.cs)', 'HIDE("v:ans", R.ts)', 'HIDE("v:ans", R.bs)', 'HIDE("v:e"', 'HIDE("v:n"', 'HIDE("v:dist"', 'HIDE("v:a"', 'HIDE("v:bear"', 'HIDE("v:ret"'],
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
    if not m: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
    e = e[:i] + stand + "  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    if "localStorage" in e or "location." in e: sys.exit(f"build.py: {fname}: the engine still reads the address or saved settings")
    for n in need:
        if not re.search(r"^  (?:function|const|let)\s+" + re.escape(n) + r"\b", e, re.M) and not re.search(r"^  (?:const|let) .*\b" + re.escape(n) + r"\s*=", e, re.M):
            sys.exit(f"build.py: {fname} has lost {n!r}")
    for bad in ["function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {fname}: the cut went past the engine ({bad})")
    for hk in hooks:
        if hk not in e: sys.exit(f"build.py: {fname} has lost the hook {hk}")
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

engines = ("const ENG = {};\n" + engine("lul", "look-up-look-down.html", NEED["lul"], HOOKS["lul"])
           + engine("wwb", "which-way-bearings.html", NEED["wwb"], HOOKS["wwb"]))
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()
MAKERS = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in ["c4_items.js", "c4a_ed.js", "c4b_br.js"])

def toolcss():
    """Same Angle, Same Shape's board CSS (carried unchanged by both tools), then each tool's own CSS: the board's background
    is scoped to the engine on the board (#boardCard[data-eng]), the rest is shared or the same in both."""
    L = open(os.path.join(SRC, "look-up-look-down.html"), encoding="utf-8").read()
    W = open(os.path.join(SRC, "which-way-bearings.html"), encoding="utf-8").read()
    a = L.index("/* ================= Same Angle, Same Shape"); b = L.index("/* the calculator, docked beside the board */", a)
    sas = L[a:b]
    a2 = W.index("/* ================= Same Angle, Same Shape"); b2 = W.index("/* the calculator, docked beside the board */", a2)
    if W[a2:b2] != sas: sys.exit("build.py: the two tools' board CSS (from Same Angle, Same Shape) no longer match: merge them by hand")
    out = [sas]
    for key, t, head in [("lul", L, "/* ================= Look Up, Look Down"), ("wwb", W, "/* ================= Which Way? Bearings")]:
        c = t.index(head); d = t.index("</style>", c); s = t[c:d]
        if s.count(".boardWrap{") != 1: sys.exit(f"build.py: {key}: the board's background rule changed shape")
        s = s.replace(".boardWrap{", f'#boardCard[data-eng="{key}"] .boardWrap{{')
        s = re.sub(r"\s*@media \(max-width:760px\)\{ \.modeSwitch\{[^}]*\} \}", "", s)
        out.append(s)
    return "\n".join(out)
TOOLCSS = toolcss()

# ---------- the worksheet creators' banks: the engines, the pictures, the quiz's makers, the paper
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
"""
C2 = open(os.path.join(HERE, "parts", "c2_engine.js"), encoding="utf-8").read()
C2 = C2[C2.index("/* @@ENGINE-NAMES@@ */"):]
WSD = os.path.join(HERE, "ws")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + open(os.path.join(WSD, "paper.css"), encoding="utf-8").read()
LULURL = "/interactive-tools/stage-5/measurement-space/look-up-look-down/"
WWBURL = "/interactive-tools/stage-5/measurement-space/which-way-bearings/"
QUIZURL = "/online-quizzes/stage-5/measurement-space/trigonometry/"
PAPERS = [
  dict(name="angles-of-elevation-and-depression", core="trel", part="el.js", title="Angles of Elevation and Depression",
       desc="Differentiated A4 worksheets on angles of elevation and depression (Stage 5, MA5-TRG-C-02), from the Look Up, Look Down teaching tool: which angle is the angle of elevation or depression (from the horizontal, never the vertical), why the angle of depression equals the angle of elevation (alternate angles), sketching the picture from the words, finding a height or a distance with and without the eye height, finding the angle, two sightings that share a side, and spot the mistake. Scenes drawn in mm, Sweet to Spicy, with an answer key and the working.",
       sub=f'Printable A4 worksheets from the <a href="{LULURL}">Look Up, Look Down</a> teaching tool and its Student Quiz (<a href="{QUIZURL}trig-b-elevation-depression.html">Elevation and Depression</a>). Stage 5 Core, <b>MA5-TRG-C-02</b>. One idea runs through the paper: <b>every sighting is a right triangle hiding in a picture</b>, and both angles are measured <b>from the horizontal</b>. Find the triangle, put the angle in it, then solve it as in Trigonometry A. Scenes are drawn to scale in mm.',
       level="<b>Sweet</b>: looking up from the ground, whole-number lengths, the picture drawn, angles to the nearest degree. <b>Mild</b>: looking down too, the eye height, a frame for the working. <b>Medium</b>: words only (sketch it yourself), minutes, two decimal places. <b>Spicy</b>: two sightings that share a side, spot the mistake, the nearest minute.",
       space="<b>Faded by level</b>: at Sweet a frame for every step (the right triangle, the ratio, the equation, the answer); at Mild the equation and the answer; at Medium and Spicy lines for the working. The scene is drawn at Sweet and Mild; at Medium and Spicy a box to sketch it.",
       types="The order is the teaching tool's tabs: <b>up or down</b> (A–B), <b>sketch it</b> (C), <b>find the triangle and solve it</b> (D–F), <b>two sightings</b> (G) and mistakes (H). Fluency (I) is off until ticked.",
       ex="The worked example is a tree: Mia stands 24 m from a tree, her eyes 1.6 m above the ground, and the angle of elevation of the top is 35°. The right triangle starts at her eyes: tan 35° = x ÷ 24, so x = 24 × tan 35° ≈ 16.8 m, and the tree is 16.8 + 1.6 ≈ 18.4 m tall."),
  dict(name="bearings", core="trbe", part="be.js", title="Bearings",
       desc="Differentiated A4 worksheets on true and compass bearings (Stage 5, MA5-TRG-C-02), from the Which Way? teaching tool: read a bearing, draw a bearing on a compass rose, true bearings to compass bearings and back, back bearings with a north line at each point, draw a journey from the words, how far east and how far north, two legs at right angles (the distance, the bearing and the bearing back), and spot the mistake. Compass roses to draw on in mm, Sweet to Spicy, with an answer key and the working.",
       sub=f'Printable A4 worksheets from the <a href="{WWBURL}">Which Way? True and Compass Bearings</a> teaching tool and its Student Quiz (<a href="{QUIZURL}trig-b-bearings.html">Bearings</a>). Stage 5 Core, <b>MA5-TRG-C-02</b>. One idea runs through the paper: <b>every bearing starts at north</b>. Stand at the point the bearing is FROM, face north, and turn clockwise (true) or from north or south towards east or west (compass). Compass roses to draw on are printed in mm.',
       level="<b>Sweet</b>: compass roses marked every 10°, bearings in one quarter at a time, north lines printed. <b>Mild</b>: roses marked every 30°, compass bearings, back bearings. <b>Medium</b>: a north line only (or draw your own), journeys from the words, two legs. <b>Spicy</b>: two legs given as compass bearings, the bearing back, spot the mistake.",
       space="<b>Faded by level</b>: the compass roses lose their marks (every 10°, every 30°, north only, nothing); the frames fade (the angle in the triangle, the ratio, the answer at Sweet; the equation at Mild; lines at Medium and Spicy). Journeys are started for you at Sweet and Mild (the start and its north line); at Medium and Spicy a box to sketch in.",
       types="The order is the teaching tool's tabs: <b>true and compass</b> (A–C), <b>turn around</b> (D), <b>draw it from the words</b> (E), <b>solve it</b> (F–G) and mistakes (H). Fluency (I) is off until ticked.",
       ex="The worked example is a ferry: it travels 12 km on a bearing of 060°, then 5 km on 150°. The legs are at right angles (240° − 150° = 90°), so the distance is √(12² + 5²) = 13 km, the angle at the start is tan⁻¹(5 ÷ 12) ≈ 22.6°, and the bearing of the end from the start is 060° + 22.6° ≈ 083°."),
]
for P in PAPERS:
    wsp = os.path.join(WSD, P["part"])
    if not os.path.exists(wsp): continue
    body = ("  /* =====================================================================\n"
            f"     {P['title'].upper()} — THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/trig-b-quiz/build.py: the two teaching tools' engines, cut from their tool-shell sources\n"
            "     and wrapped as ENG.lul and ENG.wwb; pics.js; the quizzes' question makers (parts/c4*); then ws/common.js\n"
            f"     and ws/{P['part']} (the paper's own makers). Change a tool's maths or these files, then re-run build.py and\n"
            f"     tools/worksheet-frame/rebuild.py . {P['name']}\n"
            "     ===================================================================== */\n"
            "  const HOOK = { $:() => null, hide:(k, s) => s, redraw:() => {} };\n" + engines + PICS + WSPRE + C2 + MAKERS +
            open(os.path.join(WSD, "common.js"), encoding="utf-8").read() + open(wsp, encoding="utf-8").read())
    open(os.path.join(ROOT, "tools", "worksheet-frame", "src", f"_{P['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"])
         .replace("@LEVELNOTE@", P["level"]).replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
         .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS))
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(ROOT, "tools", "worksheet-frame", "src", P["name"] + ".html"), "w", encoding="utf-8").write(h)
if os.environ.get("TBQ_ENGINES"):
    open(os.environ["TBQ_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

PARTS = sorted(p for p in os.listdir(os.path.join(HERE, "parts")) if p.endswith(".js"))
src = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in PARTS)
assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
js = src.replace("/*@ENGINES@*/", engines).replace("/*@PICS@*/", PICS)
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + TOOLCSS + "\n" + open(os.path.join(HERE, "extra.css"), encoding="utf-8").read())
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]

PAGES = [
  ("elevation-depression", "ed", "Elevation and Depression", "Elevation and depression",
   "Ten questions on angles of elevation and depression, Sweet to Spicy: which angle is the angle of elevation or depression (measured from the horizontal, not the vertical), why the angle of depression equals the angle of elevation from below (alternate angles), which sketch matches the words, finding a height or a distance (with the eye height taken off or added back), finding the angle, two sightings that share a side, and spot the mistake."),
  ("bearings", "br", "Bearings", "Bearings",
   "Ten questions on true and compass bearings, Sweet to Spicy: read and set a bearing on a compass rose (drag the pointer or type three digits), true bearings to compass bearings and back, back bearings, which sketch matches the words, how far east and how far north, two legs at right angles (the distance, the bearing and the bearing back), and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing angles of elevation and depression with true and compass bearings, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"')
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, "trig-b-" + slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+", len(PAGES), "pages")
