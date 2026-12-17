#!/usr/bin/env python3
"""Build the four Trigonometry A student quizzes and the Right-Angled Trigonometry worksheet creator's bank (MA5-TRG-C-01).

    python3 tools/trig-a-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . right-angled-trigonometry
    node tools/build-pwa.mjs

The teaching tool Same Angle, Same Shape is cut from its tool-shell source, from the first helper after `"use strict";`
to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT" (the right-triangle engine, the state, the steps, the board
and the cards on top of the board), and wrapped in a factory of its own, as the Data builds do:
    ENG.tr = (function(HOOK){ …the tool's engine…; return { get makeQ(){…}, … }; })(HOOK);
The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks the
quiz instead (HOOK.hide); the board's link to the Unit Circle tool is made absolute. A fix in the tool reaches the quizzes
and the worksheet the next time this runs.

tra/quiz.js  = parts/c1 … c8, with the engine put in at /*@ENGINES@*/ and pics.js (the triangles on the card, shared with
               the worksheet) at /*@PICS@*/.
tra/quiz.css = the Data quizzes' look (tools/data-quiz/base.css + quiz-extra.css) + the tool's own CSS (its board and
               cards, copied from its source) + extra.css.
The worksheet bank (tools/worksheet-frame/src/_trra_core.js) = the same engine, pics.js, the quizzes' question makers
(parts/c4*), then ws/common.js and ws/tr.js. The page source (tools/worksheet-frame/src/right-angled-trigonometry.html)
comes from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("TRQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "trigonometry")
ENGD = os.path.join(OUT, "tra")
BAR = "  /* =====================================================================\n"
NEED = ["makeQ", "derive", "okQ", "CTX", "CTXI", "corners", "ORIS", "orient", "fromAngle", "fromSides", "oneTri", "toDMS", "nearestMin",
        "angS", "angV", "roundAng", "vs", "fx", "ap4", "calcShow", "numKeys", "angKeys", "TRIPLE", "LETTERS", "RAT", "NAME", "ROLES",
        "FN", "INV", "sinD", "cosD", "tanD", "otherRole", "ratioFor", "ROLEOF", "isInt"]
NEED_BOARD = ["buildSteps", "sceneAt", "renderBoard", "layoutBoard", "renderOverlay", "tipOf", "keysHTML"]

def engine(key, fname, need, upto="THE WORKING, THE QUESTION CARD, THE STEP TEXT"):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n', t.index("<script>\n(function(){"))
    a = t.index("\n", a) + 1
    end = BAR + "     " + upto
    if t.count(end) != 1: sys.exit(f"build.py: {fname} should have one {upto} section")
    e = t[a:t.index(end)]
    if not e.startswith("  const $ = id => document.getElementById(id);\n"): sys.exit(f"build.py: {fname}: the first helper should be $")
    e = e.replace("  const $ = id => document.getElementById(id);\n", "  const $ = HOOK.$;\n  const draw = () => HOOK.redraw();\n", 1)
    link = 'href="../unit-circle-trig-ratios/" target="_self"'
    if link not in e: sys.exit(f"build.py: {fname}: the Unit Circle link changed shape")
    e = e.replace(link, 'href="/interactive-tools/stage-5/measurement-space/unit-circle-trig-ratios/" target="_blank" rel="noopener"')
    i = e.index("  const STORE = ")
    j = e.index("  const HIDE = (k, s) => s;\n")
    m = re.search(r"  const S = \{.*?\n(?=  try \{)", e[i:j], re.S)
    if not m: sys.exit(f"build.py: {fname}: the state section changed shape")
    stand = m.group(0) + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n"
    e = e[:i] + stand + "  const HIDE = (k, s) => HOOK.hide(k, s);\n" + e[j + len("  const HIDE = (k, s) => s;\n"):]
    if "localStorage" in e or "location." in e: sys.exit(f"build.py: {fname}: the engine still reads the address or saved settings")
    for n in need:
        if not re.search(r"^  (?:function|const|let)\s+" + n + r"\b", e, re.M) and not re.search(r"^  (?:const|let) .*\b" + n + r"\s*=", e, re.M):
            sys.exit(f"build.py: {fname} has lost {n!r}")
    for bad in ["function setQuestion", "function renderWork", "MMTShell("]:
        if bad in e: sys.exit(f"build.py: {fname}: the cut went past the engine ({bad})")
    for hk in ['HIDE("v:sw"', 'HIDE("v:cres", R.cres)', 'HIDE("v:ans", R.cres)', 'HIDE("v:dms", R.dmsS)', 'HIDE("v:sc", calcShow', 'HIDE("v:" + key']:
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

engines = "const ENG = {};\n" + engine("tr", "same-angle-same-shape.html", NEED + NEED_BOARD)
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()
MAKERS = "".join(open(os.path.join(HERE, "parts", p), encoding="utf-8").read() for p in ["c4_items.js", "c4a_ns.js", "c4b_side.js", "c4c_ang.js"])
TSRC = open(os.path.join(SRC, "same-angle-same-shape.html"), encoding="utf-8").read()
a = TSRC.index("/* ================= Same Angle, Same Shape")
TOOLCSS = TSRC[a:TSRC.index("/* the calculator, docked beside the board */", a)]

# ---------- the worksheet creator's bank: the tool's engine, the pictures, the quiz's makers, the paper
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
"""
C2 = open(os.path.join(HERE, "parts", "c2_engine.js"), encoding="utf-8").read()
C2 = C2[C2.index("const TR = ENG.tr"):]
WSD = os.path.join(HERE, "ws")
body = ("  /* =====================================================================\n"
        "     RIGHT-ANGLED TRIGONOMETRY — THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/trig-a-quiz/build.py: the teaching tool's engine, cut from its tool-shell source and\n"
        "     wrapped as ENG.tr; pics.js; the quizzes' question makers (parts/c4*); then ws/common.js and ws/tr.js\n"
        "     (the paper's own makers). Change the tool's maths or these files, then re-run build.py and\n"
        "     tools/worksheet-frame/rebuild.py . right-angled-trigonometry\n"
        "     ===================================================================== */\n"
        "  const HOOK = { $:() => null, hide:(k, s) => s, redraw:() => {} };\n" + engines + PICS + WSPRE + C2 + MAKERS +
        open(os.path.join(WSD, "common.js"), encoding="utf-8").read() + open(os.path.join(WSD, "tr.js"), encoding="utf-8").read())
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "_trra_core.js"), "w", encoding="utf-8").write(body)

TOOLURL = "/interactive-tools/stage-5/measurement-space/same-angle-same-shape/"
QUIZURL = "/online-quizzes/stage-5/measurement-space/trigonometry/"
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + open(os.path.join(WSD, "paper.css"), encoding="utf-8").read()
h = (TPL.replace("@TITLE@", "Right-Angled Trigonometry")
     .replace("@DESC@", "Differentiated A4 worksheets on the trigonometric ratios in right-angled triangles (Stage 5, MA5-TRG-C-01), from the Same Angle, Same Shape teaching tool: naming the hypotenuse, opposite and adjacent sides in any orientation, sin, cos and tan as fractions, the same ratios in similar triangles, values from the calculator, which ratio to use, finding a side (the unknown on top or underneath), finding an angle to the nearest degree or minute, degrees and minutes, problems in context and spot the mistake. Triangles drawn in mm, Sweet to Spicy, with an answer key and the working.")
     .replace("@SUBTITLE@", f'Printable A4 worksheets from the <a href="{TOOLURL}">Same Angle, Same Shape</a> teaching tool and its Student Quizzes (<a href="{QUIZURL}trig-a-name-the-sides.html">Name the Sides and Ratios</a>, <a href="{QUIZURL}trig-a-find-a-side.html">Find a Side</a>, <a href="{QUIZURL}trig-a-find-an-angle.html">Find an Angle</a>). Stage 5 Core, <b>MA5-TRG-C-01</b>. One idea runs through the paper: <b>the same angle gives the same shape, so the same ratios.</b> Name the sides from the angle, choose the ratio that uses the two sides you have, then scale or undo it. Every triangle is drawn to scale in mm.')
     .replace("@LEVELNOTE@", "<b>Sweet</b>: triangles the usual way round, whole-number sides, the unknown on top, angles to the nearest degree. <b>Mild</b>: any orientation, the triangle's letters, the unknown underneath, degrees and minutes begin. <b>Medium</b>: from the other angle, a missing side by Pythagoras first, two decimal places, minutes. <b>Spicy</b>: one ratio from another, both sides of a triangle, contexts to sketch, spot the mistake.")
     .replace("@SPACENOTE@", "<b>Faded by level</b>: at Sweet a frame for every step (name the sides, the ratio, the equation, the answer); at Mild the equation and the answer; at Medium and Spicy lines for the working. Context questions have their picture drawn at Sweet and Mild; at Medium and Spicy a box to sketch it.")
     .replace("@TYPENOTE@", "The order is the teaching tool's tabs: <b>name the sides</b> (A), <b>the ratios</b> (B–D), then <b>which ratio?</b> (E), <b>find a side</b> (F–G), <b>find an angle</b> (H–I), <b>in context</b> (J) and mistakes (K). Fluency (L) is off until ticked.")
     .replace("@EXNOTE@", "The worked example is the ladder: 6 m long at 70° to the ground. From the 70° angle, 6 m is the hypotenuse and the height is the opposite side, so sin 70° = x ÷ 6 and x = 6 × sin 70° ≈ 5.6 m; then the angle back from the two sides.")
     .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
     .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS))
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(ROOT, "tools", "worksheet-frame", "src", "right-angled-trigonometry.html"), "w", encoding="utf-8").write(h)
if os.environ.get("TRQ_ENGINES"):
    open(os.environ["TRQ_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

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
  ("name-the-sides", "ns", "Name the Sides and Ratios", "Name the sides and ratios",
   "Ten questions on the sides and ratios of a right-angled triangle, Sweet to Spicy: name the hypotenuse, opposite and adjacent sides from the marked angle in any orientation (click a side to name it), which side is which in a triangle's letters, sin, cos and tan as fractions, the same ratio in similar triangles, which ratio uses two sides, values from the calculator, and spot the mistake."),
  ("find-a-side", "side", "Find a Side", "Find a side",
   "Ten questions finding a side of a right-angled triangle, Sweet to Spicy: the unknown on top (multiply) or underneath (divide), sin, cos and tan, angles in degrees and minutes, ladders, ramps, kites and trees, which equation finds x, and spot the mistake."),
  ("find-an-angle", "ang", "Find an Angle", "Find an angle",
   "Ten questions finding an angle of a right-angled triangle, Sweet to Spicy: undo a ratio with sin⁻¹, cos⁻¹ and tan⁻¹, two sides to an angle to the nearest degree or the nearest minute (two boxes), degrees and minutes, ladders, ramps and roofs, the other angle, and spot the mistake."),
  ("mixed", "mix", "Mixed", "Mixed",
   "Ten questions mixing naming the sides and ratios, finding a side and finding an angle, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, short, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short.lower()).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    h = h.replace('short:"' + short.lower() + '"', 'short:"' + short + '"')
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, "trig-a-" + slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+", len(PAGES), "pages")
