#!/usr/bin/env python3
"""Build the four Trigonometry C student quizzes and the two worksheet creators' banks (MA5-TRG-P-01).

    python3 tools/trig-c-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . trigonometry-in-3d sine-cosine-and-area-rules
    node tools/build-pwa.mjs

Two teaching tools are cut from their tool-shell sources, each from the first helper after `"use strict";` to the section
"THE WORKING, THE QUESTION CARD, THE STEP TEXT" (the engine, the state, the steps, the board and the cards on top of the
board), and wrapped in a factory of their own, as the Trigonometry A and B builds do:
    ENG.itb = (function(HOOK){ …Inside the Box… })(HOOK);       trigonometry in 3D
    ENG.any = (function(HOOK){ …Any Triangle… })(HOOK);         the sine, cosine and area rules
The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks the
quiz instead (HOOK.hide). A fix in a tool reaches the quizzes and the worksheets the next time this runs.

trc/quiz.js  = parts/c1 … c8, with the engines put in at /*@ENGINES@*/ and pics.js (the solid with corners to click and the
               labelled triangle, shared with the worksheets) at /*@PICS@*/.
trc/quiz.css = the Data quizzes' look (tools/data-quiz/base.css + quiz-extra.css) + Same Angle, Same Shape's board CSS (both
               tools carry it unchanged) + the two tools' own CSS (each board's background scoped to its engine) + extra.css.
The worksheet banks (tools/worksheet-frame/src/_trtd_core.js, _trsc_core.js) = the same engines, pics.js, the quizzes'
question makers (parts/c4*), then ws/common.js and ws/td.js or ws/sc.js. The page sources come from the Data page template
(tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("TCQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "trigonometry")
ENGD = os.path.join(OUT, "trc")
BAR = "  /* =====================================================================\n"
COMMON = ["makeQ", "derive", "okQ", "toDMS", "nearestMin", "angS", "angV", "vs", "fx", "ap4", "calcShow", "numKeys", "angKeys",
          "RAT", "NAME", "FN", "INV", "sinD", "cosD", "tanD", "asinD", "acosD", "atanD", "isInt", "roundAng",
          "buildSteps", "renderBoard", "layoutBoard", "renderOverlay", "tipOf", "keysHTML", "keysText", "qSig", "DEFQ"]
NEED = {
  "itb": COMMON + ["makeQ1", "makeQ23", "makeQ4", "V3", "VIEWS", "camOf", "mkSolid", "boxSolid", "pyrSolid", "tentSolid", "CTXBOX", "CTXPYR", "CTXTENT",
                   "CTXTWR", "CTXS", "SOLOF", "ctxOf", "dimsFor", "QUADS", "evalTri", "ex", "PEOPLE", "tb", "compS", "cardParts"],
  "any": COMMON + ["makeQ1", "makeQ2", "makeQ3", "makeQ4", "makeQ5", "CTX4", "solveTri", "placeTri", "lettersFor", "planSolve", "ROLES3", "LETTERS",
                   "nice", "r1v", "UNITS", "areaFrom", "roundA", "byLetter", "noObtuse"],
}
HOOKS = {
  "itb": ['HIDE("tip:"', 'HIDE("v:ans"', 'HIDE("v:c"', 'HIDE("v:h"', 'HIDE("v:bf"', 'HIDE("v:ab"', 'HIDE("v:be"', 'HIDE("v:br"'],
  "any": ['HIDE("tip:"', 'HIDE("v:ans"', 'HIDE("v:ansS"', 'HIDE("v:ansT"', 'HIDE("v:cRes"'],
}

def engine(key, fname, need, hooks, upto="THE WORKING, THE QUESTION CARD, THE STEP TEXT"):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n', re.search(r"<script>\s*\(function\(\)\{", t).start())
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
    stand2 = ""
    if not re.search(r"^  let qKey\b", e, re.M): stand2 += "  let qKey = 0;\n"
    if not re.search(r"^  (?:function|const) curStep\b", e, re.M): stand2 += "  const curStep = () => ST[S.step] || {};\n"
    if not re.search(r"^  (?:function|const) wake\b", e, re.M): stand2 += "  const wake = () => {};\n"
    e = e.rstrip() + "\n" + stand2
    names = sorted(names - {"draw"})
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in names)
    extra = "      reset(){ lastSvg = \"\"; },\n" if "let lastSvg" in e else ""
    return (f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n" + e.rstrip() +
            f"\n  return {{\n{extra}{api}\n  }};\n}})(HOOK);\n")

engines = ("const ENG = {};\n" + engine("itb", "inside-the-box.html", NEED["itb"], HOOKS["itb"])
           + engine("any", "any-triangle.html", NEED["any"], HOOKS["any"]))
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()
MAKERS = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in ["c4_items.js", "c4a_td.js", "c4b_sc.js", "c4c_ar.js"])

def toolcss():
    """Same Angle, Same Shape's board CSS (carried unchanged by both tools), then each tool's own CSS: the board's background
    is scoped to the engine on the board (#boardCard[data-eng]), the rest is shared or the same in both."""
    L = open(os.path.join(SRC, "inside-the-box.html"), encoding="utf-8").read()
    W = open(os.path.join(SRC, "any-triangle.html"), encoding="utf-8").read()
    a = L.index("/* ================= Same Angle, Same Shape"); b = L.index("/* the calculator, docked beside the board */", a)
    sas = L[a:b]
    a2 = W.index("/* ================= Same Angle, Same Shape"); b2 = W.index("/* the calculator, docked beside the board */", a2)
    if W[a2:b2] != sas: sys.exit("build.py: the two tools' board CSS (from Same Angle, Same Shape) no longer match: merge them by hand")
    out = [sas]
    for key, t, head in [("itb", L, "/* ================= Which Way? Bearings"), ("any", W, "/* ================= Any Triangle")]:
        c = t.index(head); d = t.index("</style>", c); s = t[c:d]
        n = s.count(".boardWrap{")
        if n < 1: sys.exit(f"build.py: {key}: the board's background rule changed shape")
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
ITBURL = "/interactive-tools/stage-5/measurement-space/inside-the-box/"
ANYURL = "/interactive-tools/stage-5/measurement-space/any-triangle/"
QUIZURL = "/online-quizzes/stage-5/measurement-space/trigonometry/"
PAPERS = [
  dict(name="trigonometry-in-3d", core="trtd", part="td.js", title="Trigonometry in 3D",
       desc="Differentiated A4 worksheets on trigonometry in three dimensions (Stage 5 Path, MA5-TRG-P-01), from the Inside the Box teaching tool: find the right triangle inside a box, a square pyramid or a triangular prism (and say where its right angle is), the first length squared kept exact, two steps with Pythagoras (corner to corner, a pyramid's height and sloping edge, across a tent's roof), the angle a line or a face makes with the floor, towers seen from two places with angles of elevation and bearings, and spot the mistake. Solids drawn in mm, Sweet to Spicy, with an answer key and the working.",
       sub=f'Printable A4 worksheets from the <a href="{ITBURL}">Inside the Box</a> teaching tool and its Student Quiz (<a href="{QUIZURL}trig-c-3d.html">Trigonometry in 3D</a>). Stage 5 Path, <b>MA5-TRG-P-01</b>. One idea runs through the paper: <b>find the right triangle, lift it out, lay it flat</b>. A line standing straight up meets every line on the floor through its foot at 90°, so the right angle is in the solid even when it doesn\'t look like one. Solids are drawn in mm.',
       level="<b>Sweet</b>: boxes and tents, whole-number answers where they can be, the triangle to shade first, angles to the nearest degree. <b>Mild</b>: pyramids too, one decimal place, the triangle to name. <b>Medium</b>: two decimal places, minutes, towers and angles of elevation. <b>Spicy</b>: bearings from a tower, mistakes, the nearest minute.",
       space="<b>Faded by level</b>: at Sweet a frame for every step (the triangle, the first length squared kept exact, the second triangle, the answer); at Mild the two equations and the answer; at Medium and Spicy lines for the working.",
       types="The order is the teaching tool's tabs: <b>find the triangle</b> (A–B), <b>two steps</b> (C–D), <b>angles in 3D</b> (E), <b>towers and bearings</b> (F) and mistakes (G). Fluency (H) is off until ticked.",
       ex="The worked example is a shoebox 30 cm long, 20 cm wide and 12 cm tall. The floor diagonal AC comes first and stays exact: AC² = 30² + 20² = 1300. Then triangle ACG stands up on it, with its right angle at C: AG = √(1300 + 12²) = √1444 = 38 cm. The angle AG makes with the floor is at A: tan θ = 12 ÷ √1300, θ ≈ 18°."),
  dict(name="sine-cosine-and-area-rules", core="trsc", part="sc.js", title="Sine, Cosine and Area Rules",
       desc="Differentiated A4 worksheets on the sine, cosine and area rules (Stage 5 Path, MA5-TRG-P-01), from the Any Triangle teaching tool: name the sides from the angles they face, full pairs, the sine rule for a side and for an acute angle, the cosine rule for a side and for an angle (acute or obtuse from three sides), the area rule, which rule to use (right-angle trigonometry, the sine rule, the cosine rule or the area rule), problems in words, working backwards from an area, and spot the mistake. Triangles drawn in mm, Sweet to Spicy, with an answer key and the working.",
       sub=f'Printable A4 worksheets from the <a href="{ANYURL}">Any Triangle</a> teaching tool and its Student Quizzes (<a href="{QUIZURL}trig-c-sine-cosine.html">Sine and Cosine Rules</a>, <a href="{QUIZURL}trig-c-area-which-rule.html">Area Rule and Which Rule?</a>). Stage 5 Path, <b>MA5-TRG-P-01</b>. One idea runs through the paper: <b>side a faces angle A</b>. A side with its angle is a full pair (the sine rule); two sides and the angle between them is the cosine rule (or the area rule); three sides is the cosine rule for an angle. Triangles are drawn in mm.',
       level="<b>Sweet</b>: every angle acute, a full pair given, frames with the rule written in, angles to the nearest degree. <b>Mild</b>: the third angle first, two decimal places sometimes, the equation to write. <b>Medium</b>: obtuse angles in the cosine and area rules, minutes, problems in words. <b>Spicy</b>: choose the rule from the words, the side from the area, mistakes.",
       space="<b>Faded by level</b>: at Sweet a frame for each rule with its boxes (the pairs, the rule, the answer); at Mild the equation and the answer; at Medium and Spicy lines for the working.",
       types="The order is the teaching tool's tabs: <b>sides and angles</b> (A), <b>the sine rule</b> (B–C), <b>the cosine rule</b> (D–E), <b>the area rule</b> (F), <b>which rule?</b> (G–H) and mistakes (I). Fluency (J) is off until ticked.",
       ex="The worked example: in triangle ABC, a = 9.5 cm, A = 42° and B = 71°. Side b faces angle B, and a with A is a full pair, so b ÷ sin 71° = 9.5 ÷ sin 42° and b = 9.5 × sin 71° ÷ sin 42° ≈ 13.4 cm. Check: the bigger angle, B, faces the longer side, b."),
]
for P in PAPERS:
    wsp = os.path.join(WSD, P["part"])
    if not os.path.exists(wsp): continue
    body = ("  /* =====================================================================\n"
            f"     {P['title'].upper()} — THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/trig-c-quiz/build.py: the two teaching tools' engines, cut from their tool-shell sources\n"
            "     and wrapped as ENG.itb and ENG.any; pics.js; the quizzes' question makers (parts/c4*); then ws/common.js\n"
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
if os.environ.get("TCQ_ENGINES"):
    open(os.environ["TCQ_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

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
  ("3d", "td", "Trigonometry in 3D", "trigonometry in 3D: right triangles inside boxes, pyramids, tents and towers",
   "Ten questions on trigonometry in three dimensions, Sweet to Spicy: click the corners of the right triangle inside a box, a square pyramid or a tent (Sweet and Mild), the first length squared kept exact, two steps with Pythagoras (corner to corner, a pyramid's height and sloping edge, across a tent's roof), the angle a line or a face makes with the floor, towers seen from two places with angles of elevation and bearings, and spot the mistake."),
  ("sine-cosine", "sc", "Sine and Cosine Rules", "the sine rule and the cosine rule",
   "Ten questions on the sine and cosine rules, Sweet to Spicy: which side faces which angle, full pairs, the sine rule for a side and for an acute angle, the cosine rule for a side and for an angle (acute, right or obtuse from three sides), which equation finds x, problems in words, and spot the mistake. Obtuse angles in the cosine rule from Medium."),
  ("area-which-rule", "ar", "Area Rule and Which Rule?", "the area rule and choosing the rule",
   "Ten questions on the area rule and choosing the rule, Sweet to Spicy: which angle goes in ½ab sin C, the area of a triangle from two sides and the angle between them, which rule finds x (right-angle trigonometry, the sine rule, the cosine rule or the area rule), problems in words, a side from the area, and spot the mistake. Obtuse angles from Medium."),
  ("mixed", "mix", "Mixed", "trigonometry in 3D and the sine, cosine and area rules",
   "Ten questions mixing trigonometry in 3D with the sine, cosine and area rules, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, topic, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", title).replace("@TOPIC@", topic).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, "trig-c-" + slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+", len(PAGES), "pages")
