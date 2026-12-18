#!/usr/bin/env python3
"""Build the four Trigonometry D student quizzes (MA5-TRG-P-02).

    python3 tools/trig-d-quiz/build.py          (from the repo root, or anywhere)
    node tools/build-pwa.mjs

Two teaching tools are cut from their tool-shell sources, each from the first helper after `"use strict";` to the section
"THE WORKING, THE QUESTION CARD, THE STEP TEXT" (the engine, the state, the steps, the board and the cards on top of the
board), and wrapped in a factory of their own, as the Trigonometry A, B and C builds do:
    ENG.ort = (function(HOOK){ …One Ratio, Two Angles… })(HOOK);   exact values, partner angles, the circle, equations
    ENG.any = (function(HOOK){ …Any Triangle… })(HOOK);            its Two answers? tab: the ambiguous case
The saved settings and the page address are replaced with plain stand-ins; the tool's HIDE (identity in the tool) asks the
quiz instead (HOOK.hide). A fix in a tool reaches the quizzes the next time this runs. Unit Circle Applications (the older
tool, a single built file) is NOT read or changed: its code is left as it was (Jeff, 18 Dec 2026).

trd/quiz.js  = parts/d1 … d8, with the engines put in at /*@ENGINES@*/ and pics.js (the unit circle, the graphs, the line
               of a gradient, the special triangles, and the circle with points to click) at /*@PICS@*/.
trd/quiz.css = the Data quizzes' look (tools/data-quiz/base.css + quiz-extra.css) + Same Angle, Same Shape's board CSS (both
               tools carry it unchanged) + the two tools' own CSS (each board's background scoped to its engine) + extra.css.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("TDQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "trigonometry")
ENGD = os.path.join(OUT, "trd")
BAR = "  /* =====================================================================\n"
NEED = {
  "ort": ["makeQ", "makeQ1", "makeQ2", "makeQ3", "makeQ4", "derive", "okQ", "qSig", "DEFQ", "exact", "exVal", "exSame", "exOf", "solveT",
          "related", "quadrant", "isSpecial", "anglePool", "STEPS4", "T4EX", "QUADS", "inQuad", "QW", "FNS", "EXV", "EXB", "mod360", "deg",
          "vs", "fx", "calcShow", "numKeys", "nearestMin", "angS", "roundAng", "sinD", "cosD", "tanD", "asinD", "acosD", "atanD", "FN", "isInt",
          "buildSteps", "renderBoard", "layoutBoard", "renderOverlay", "keysHTML", "keysText", "exH", "exM", "CARDS", "FR", "RAD", "relWork"],
  "any": ["makeQ", "makeQ5", "derive", "okQ", "qSig", "DEFQ", "solveTri", "lettersFor", "ROLES3", "LETTERS", "nice", "r1v", "UNITS", "roundA",
          "vs", "fx", "calcShow", "numKeys", "sinD", "asinD", "buildSteps", "renderBoard", "layoutBoard", "renderOverlay", "keysHTML"],
}
HOOKS = {
  "ort": ['HIDE("tip:"', 'HIDE("v:ans"', 'HIDE("v:ansT"', 'HIDE("v:ansB"', 'HIDE("v:cRes"', 'HIDE("v:relRes"'],
  "any": ['HIDE("tip:"', 'HIDE("v:a1"', 'HIDE("v:a2"', 'HIDE("v:cRes"', 'HIDE("v:cRes2"'],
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

engines = ("const ENG = {};\n" + engine("ort", "one-ratio-two-angles.html", NEED["ort"], HOOKS["ort"])
           + engine("any", "any-triangle.html", NEED["any"], HOOKS["any"]))
PICS = open(os.path.join(HERE, "pics.js"), encoding="utf-8").read()

def toolcss():
    """Same Angle, Same Shape's board CSS (carried unchanged by both tools), then each tool's own CSS: the board's background
    is scoped to the engine on the board (#boardCard[data-eng]), the rest is shared or the same in both."""
    O = open(os.path.join(SRC, "one-ratio-two-angles.html"), encoding="utf-8").read()
    W = open(os.path.join(SRC, "any-triangle.html"), encoding="utf-8").read()
    a = O.index("/* ================= Same Angle, Same Shape"); b = O.index("/* the calculator, docked beside the board */", a)
    sas = O[a:b]
    a2 = W.index("/* ================= Same Angle, Same Shape"); b2 = W.index("/* the calculator, docked beside the board */", a2)
    if W[a2:b2] != sas: sys.exit("build.py: the two tools' board CSS (from Same Angle, Same Shape) no longer match: merge them by hand")
    out = [sas]
    for key, t, head in [("ort", O, "/* ================= One Ratio, Two Angles"), ("any", W, "/* ================= Any Triangle")]:
        c = t.index(head); d = t.index("</style>", c); s = t[c:d]
        n = s.count(".boardWrap{")
        if n < 1: sys.exit(f"build.py: {key}: the board's background rule changed shape")
        s = s.replace(".boardWrap{", f'#boardCard[data-eng="{key}"] .boardWrap{{')
        s = re.sub(r"\s*@media \(max-width:760px\)\{ \.modeSwitch\{[^}]*\} \}", "", s)
        out.append(s)
    return "\n".join(out)
TOOLCSS = toolcss()
if os.environ.get("TDQ_ENGINES"):
    open(os.environ["TDQ_ENGINES"], "w", encoding="utf-8").write(engines + PICS); sys.exit(0)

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
  ("unit-circle-graphs", "uc", "The Unit Circle and Graphs", "the unit circle and the graphs of sin, cos and tan", "true",
   "Ten questions on the unit circle and the graphs of sine, cosine and tangent, Sweet to Spicy: read sin θ, cos θ and tan θ off the point (cos θ, sin θ), the sign in each quadrant, related angles, angles past 360° and negative angles, the graphs of y = sin x, y = cos x and y = tan x from 0° to 360°, sin(180° − A) = sin A and cos(180° − A) = −cos A, and the gradient of a line, m = tan θ."),
  ("exact-values", "ex", "Exact Values", "exact values from the special triangles", "false",
   "Ten questions on exact values, Sweet to Spicy: the special triangles (half a square, half an equilateral triangle), the exact values of sin, cos and tan at 0°, 30°, 45°, 60° and 90°, chosen from cards at Sweet and Mild and typed at Medium and Spicy, then any multiple of 30° or 45° from the related angle and the sign, complementary angles (sin A = cos(90° − A)), and spot the mistake. No calculator."),
  ("equations", "eq", "Trigonometric Equations", "trigonometric equations: one ratio, two angles", "true",
   "Ten questions on trigonometric equations, Sweet to Spicy: click every solution on the unit circle (Sweet and Mild), how many solutions, which quadrants, then solve sin θ = k, cos θ = k and tan θ = k for 0° ≤ θ ≤ 360° exactly and with the calculator, one step first (2 sin θ + 1 = 0), and the sine rule's ambiguous case: two triangles, one or none."),
  ("mixed", "mix", "Mixed", "the unit circle, exact values and trigonometric equations", "true",
   "Ten questions mixing the unit circle and graphs, exact values and trigonometric equations, Sweet to Spicy."),
]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
for slug, scope, title, topic, calc, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", title).replace("@TOPIC@", topic).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@CALC@", calc).replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(js)))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, "trig-d-" + slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css), "+", len(PAGES), "pages")
