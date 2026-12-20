#!/usr/bin/env python3
"""Build the five Properties of Geometrical Figures B student quizzes and the banks of its two worksheet creators
(Stage 5 Path, MA5-GEO-P-01).

    python3 tools/geo-b-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . congruent-similar-triangles     (FROM THE REPO ROOT)
    python3 tools/worksheet-frame/rebuild.py . angles-in-polygons             (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

Three teaching tools give the models, each cut from its tool-shell source, from the first helper after
`"use strict";` to the section "THE WORKING, THE QUESTION CARD, THE STEP TEXT", and wrapped in a factory of its own
(as the A family's build does for one tool):
    ENG.etb = Enough to Be Sure (congruent and similar triangles)
    ENG.ss  = Same Shape, Any Size (its Areas and volumes tab)
    ENG.awr = All the Way Round (angles in polygons)
The saved settings and the page address are replaced with plain stand-ins; each tool's HIDE (identity in the tool)
asks the quiz instead (HOOK.hide). A fix in a tool reaches the quizzes and the worksheets the next time this runs.

Each page loads ONLY the engines it needs: gbq/quiz-<scope>.js is the common parts with that scope's engines and
question makers (cong and simt: etb; av: ss; poly: awr; mix: all three). The CSS is shared: gbq/quiz.css.
The worksheet banks:
    tools/worksheet-frame/src/_csq_core.js = etb + ss engines, the makers for cong, simt and av, ws/common.js, ws/tri.js
    tools/worksheet-frame/src/_aip_core.js = awr engine, the makers for poly, ws/common.js, ws/poly.js
The page sources (tools/worksheet-frame/src/<name>.html) come from the Data page template (tools/data-quiz/ws/page.html).
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("GBQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "geometrical-figures-b")
ENGD = os.path.join(OUT, "gbq")
BAR = "  /* =====================================================================\n"
BOARD = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "renderOverlay", "tipOf", "declutter"]
TOOLS = {
  "etb": ("enough-to-be-sure.html", ["makeQ", "makeQ1", "makeQ2", "makeQ3", "makeQ4", "makeQ5", "derive", "derive5", "okQ", "DEFQ", "triForCase", "build", "movesOf",
          "triFromSides", "triData", "TESTS_C", "NOTS_C", "TESTS_S", "NOTS_S", "CASE_NAME", "CASE_NAME_S", "factsOf", "gen5", "LETTERS3", "QUADS", "sideNm", "angNm",
          "anglesOf", "sidesOf", "orient", "vs", "isInt", "rx", "RAT", "kText"] + BOARD, ['HIDE("tip:" + id, tip)']),
  "ss": ("same-shape-any-size.html", ["makeQ6", "derive", "DEFQ", "RAT", "vs", "isInt", "gcd", "kText"] + BOARD, ['HIDE("tip:" + id, tip)', 'HIDE("v:ans", R.ansT)']),
  "awr": ("all-the-way-round.html", ["makeQ", "makeFam", "derive", "DEFQ", "polyGen", "regPts", "angSum", "polyName", "aPoly", "RS", "CONF", "reasonText", "FAMS",
          "FAM_NAME", "LET", "vs", "isInt", "canNo", "REG_FWD", "REG_BACK", "shownAngles"] + BOARD,
          ['HIDE("tip:" + id, tip)', 'HIDE("v:a" + i,', 'HIDE("v:e" + i,', 'HIDE("v:S",', 'HIDE("v:n",', 'HIDE("v:int",'])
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

ENGS = {k: engine(k, f, need, hooks) for k, (f, need, hooks) in TOOLS.items()}
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

# the tools' own CSS: the shared Squares on the Sides block (the board, its cards, the overlay box), then each tool's own block
def tool_css(fname):
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index("/* ================= Squares on the Sides")
    out = t[a:t.index("/* the calculator, docked beside the board */", a)]
    a = t.index("/* ================= Same Shape, Any Size")
    return out + t[a:t.index("</style>", a)]
ss_src = open(os.path.join(SRC, "same-shape-any-size.html"), encoding="utf-8").read()
TOOLCSS = tool_css("same-shape-any-size.html")
etb = open(os.path.join(SRC, "enough-to-be-sure.html"), encoding="utf-8").read()
a = etb.index("/* ================= Enough to Be Sure"); TOOLCSS += etb[a:etb.index("</style>", a)]
awr = open(os.path.join(SRC, "all-the-way-round.html"), encoding="utf-8").read()
a = awr.index("/* ================= All the Way Round"); AWRCSS = awr[a:awr.index("</style>", a)]
# All the Way Round's table and its "why" are its own: kept to its board, so they never restyle Enough to Be Sure's
AWRCSS = re.sub(r"(^|\n)(\s*)\.(tt|why)\b", lambda m: f"{m.group(1)}{m.group(2)}.engAwr .{m.group(3)}", AWRCSS)
AWRCSS = AWRCSS.replace(".bHint .why, .ovCard .why", ".engAwr .bHint .why, .engAwr .ovCard .why")
TOOLCSS += AWRCSS

COMMON = ["c1_head.js", "c2_engine.js", "c3_inputs.js", "c4_items.js"]
TAIL = ["c6_plans.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_end.js"]
MAKERS = {"cong": ["m_tri.js", "m_cong.js"], "simt": ["m_tri.js", "m_simt.js"], "av": ["m_av.js"], "poly": ["m_poly.js"]}
NEEDS = {"cong": ["etb"], "simt": ["etb"], "av": ["ss"], "poly": ["awr"], "mix": ["etb", "ss", "awr"]}
PICS = rd("pics.js")

def bundle(scope):
    engs = NEEDS[scope]
    mk = []
    for s in (["cong", "simt", "av", "poly"] if scope == "mix" else [scope]):
        for f in MAKERS[s]:
            if f not in mk: mk.append(f)
    src = "".join(rd("parts", p) for p in COMMON) + "".join(rd("parts", p) for p in mk) + "".join(rd("parts", p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1 and src.count("/*@PICS@*/") == 1
    engines = "const ENG = {};\n" + "".join(ENGS[k] for k in engs)
    return src.replace("/*@ENGINES@*/", engines).replace("/*@PICS@*/", PICS)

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
HIDEBLK = C1[C1.index("const TIPFIX"):C1.index("const HOOK = ")]
C2 = rd("parts", "c2_engine.js")
C2 = C2[C2.index("/* @WS@"):]
C3 = rd("parts", "c3_inputs.js")
C4 = rd("parts", "c4_items.js")
def core(name, engs, makers, ws, title):
    body = ("  /* =====================================================================\n"
            f"     {title} — THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/geo-b-quiz/build.py: the teaching tools' engines, cut from their tool-shell\n"
            "     sources and wrapped (ENG.etb, ENG.ss, ENG.awr); pics.js; the quizzes' question makers; then\n"
            "     ws/common.js and the paper's own makers. Change a tool's maths or these files, then re-run\n"
            f"     build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, redraw:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS[k] for k in engs) + PICS + WSPRE + C2 + C3 + C4
            + "".join(rd("parts", p) for p in makers) + rd("ws", "common.js") + rd("ws", ws))
    open(os.path.join(ROOT, "tools", "worksheet-frame", "src", name.replace("congruent-similar-triangles", "_csq_core.js").replace("angles-in-polygons", "_aip_core.js")), "w", encoding="utf-8").write(body)
core("congruent-similar-triangles", ["etb", "ss"], ["m_tri.js", "m_cong.js", "m_simt.js", "m_av.js"], "tri.js", "CONGRUENT AND SIMILAR TRIANGLES")
core("angles-in-polygons", ["awr"], ["m_poly.js"], "poly.js", "ANGLES IN POLYGONS")

TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + rd("ws", "paper.css")
T1 = "/interactive-tools/stage-5/measurement-space/enough-to-be-sure/"
T2 = "/interactive-tools/stage-5/measurement-space/all-the-way-round/"
QU = "/online-quizzes/stage-5/measurement-space/geometrical-figures-b/"
PAGES_WS = {
 "congruent-similar-triangles": dict(
   title="Congruent and Similar Triangles",
   desc="Differentiated A4 worksheets on congruent and similar triangles (Stage 5 Path, MA5-GEO-P-01), from the Enough to Be Sure teaching tool: cut out a copy and move it on top (slide, turn, flip), congruent or a look-alike, match the corners and write the statement in matching order, construct triangles from three facts with a ruler, protractor and compass to see which facts are enough (SSS, SAS, AAS, RHS; SSA and AAA are not), which test shows two triangles are congruent, the tests for similar triangles (AAA, SSS, SAS, RHS) with the scale factor, pick the congruent pair, find a side or an angle, spot the mistake, and areas and volumes of similar figures. Figures drawn in mm, Sweet to Spicy, with an answer key and the reasons.",
   sub=f'Printable A4 worksheets from the <a href="{T1}">Enough to Be Sure</a> teaching tool and its Student Quizzes (<a href="{QU}congruent-triangles.html">Congruent Triangles</a>, <a href="{QU}similar-triangles.html">Similar Triangles</a>, <a href="{QU}areas-and-volumes.html">Areas and Volumes of Similar Figures</a>). Stage 5 Path, <b>MA5-GEO-P-01</b>. One idea runs through the paper: <b>a test is the least we need to know to be sure.</b> Congruent: the same shape and size (SSS, SAS, AAS, RHS). Similar: the same shape, sides in the same ratio (AAA, SSS, SAS, RHS). Print at 100% (not &ldquo;fit to page&rdquo;) so the constructions and the cut-outs are true size.',
   lv="<b>Sweet</b>: every part marked, figures the same way round, the test named in words, frames for each step. <b>Mild</b>: figures turned and flipped, statements in matching order, SSA and AAA. <b>Medium</b>: a common side, crossing lines, one triangle inside another, pick the pair, k as a fraction. <b>Spicy</b>: no help with what the figure tells us, two steps, working backwards, mistakes.",
   space="<b>Faded by level</b>: at Sweet a frame for every step (the test, the statement, the matching side); at Mild boxes for the answers; at Medium and Spicy lines for the working, with a reason for every statement.",
   types="The order is the teaching tool's tabs: <b>move it on top</b> (A, cut-outs), <b>match and name</b> (B), <b>enough for congruent?</b> (C, constructions), <b>which test?</b> (D), <b>similar triangles</b> (E), <b>find a side or an angle</b> (F), <b>pick the pair</b> (G) and <b>spot the mistake</b> (H). <b>Areas and volumes</b> (I) and Fluency (J) are off until ticked.",
   ex="The worked example is two triangles that share a side: in a kite ABCD, AB = CB and AD = CD. BD is in both triangles (a common side), so △ABD ≡ △CBD (SSS), and ∠BAD = ∠BCD (matching angles of congruent triangles)."),
 "angles-in-polygons": dict(
   title="Angles in Polygons",
   desc="Differentiated A4 worksheets on angles in polygons (Stage 5 Path, MA5-GEO-P-01), from the All the Way Round teaching tool: cut a polygon into triangles from one corner, the angle sum (n − 2) × 180°, a missing interior angle, exterior angles measured with a protractor and added (360°), a missing exterior angle, interior + exterior = 180°, regular polygons (each exterior angle 360° ÷ n, each interior angle), how many sides from an angle, can a regular polygon have angles of 130°?, unknown angles found one step at a time with a reason for every step, and spot the mistake. Figures drawn to scale in mm, Sweet to Spicy, with an answer key and the reasons.",
   sub=f'Printable A4 worksheets from the <a href="{T2}">All the Way Round</a> teaching tool and its <a href="{QU}angles-in-polygons.html">Angles in Polygons</a> Student Quiz. Stage 5 Path, <b>MA5-GEO-P-01</b>. One idea runs through the paper: <b>cut it into triangles, or walk all the way round.</b> The angles of a polygon add to (n − 2) × 180°, and its exterior angles add to 360°. The polygons are drawn to scale: print at 100% to measure them with a protractor.',
   lv="<b>Sweet</b>: quadrilaterals to octagons, diagonals to draw, frames for each step, a reason bank. <b>Mild</b>: exterior angles, regular polygons forwards, a reason bank. <b>Medium</b>: backwards to the number of sides, three-step reasoning, the reasons written. <b>Spicy</b>: can it?, longer chains, polygons sharing a side, mistakes.",
   space="<b>Faded by level</b>: at Sweet a frame for every step (n − 2 = ☐ triangles, ☐ × 180° = ☐°); at Mild boxes for the answers; at Medium and Spicy lines for the working, with a reason for every step.",
   types="The order is the teaching tool's tabs: <b>cut it into triangles</b> (A–C), <b>exterior angles</b> (D–E), <b>regular polygons</b> (F–G), <b>reason it out</b> (H) and <b>spot the mistake</b> (I). Fluency (J) is off until ticked.",
   ex="The worked example is a pentagon with four angles given (100°, 115°, 95°, 120°): its angles add to (5 − 2) × 180° = 540° (angle sum of a pentagon), so x = 540° − (100° + 115° + 95° + 120°) = 110°."),
}
for name, P in PAGES_WS.items():
    h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
         .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
         .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS))
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(ROOT, "tools", "worksheet-frame", "src", name + ".html"), "w", encoding="utf-8").write(h)
if os.environ.get("GBQ_ENGINES"):
    open(os.environ["GBQ_ENGINES"], "w", encoding="utf-8").write("const ENG = {};\n" + "".join(ENGS.values()) + PICS); sys.exit(0)

# ---------- the quizzes ----------
PYX = open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read()
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + PYX + "\n" + TOOLCSS + "\n" + rd("extra.css"))
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
JS = {}
for scope in ["cong", "simt", "av", "poly", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("congruent-triangles", "cong", "Congruent Triangles",
   "Ten questions on congruent figures and the tests for congruent triangles, Sweet to Spicy: which moves (slide, turn, flip) put one figure exactly on top of another, congruent or a look-alike, congruent circles (equal radii), match the corners and write the congruence statement in matching order, matching sides and angles, which facts are enough to be sure (SSS, SAS, AAS, RHS; SSA and AAA are not), which test shows two triangles are congruent (apart, sharing a side, crossing lines), pick the congruent pair from three, find a side or an angle, and spot the mistake."),
  ("similar-triangles", "simt", "Similar Triangles",
   "Ten questions on the tests for similar triangles, Sweet to Spicy: compare matching sides (the same ratio?), the third angle from two, which facts are enough to be sure two triangles are similar (AAA, SSS, SAS, RHS; SSA is not), are these two triangles similar?, which test shows they are similar (apart, crossing lines with parallel lines, one triangle inside another), the similarity statement in matching order, the scale factor, find a side or an angle, congruent or similar?, and spot the mistake."),
  ("areas-and-volumes", "av", "Areas and Volumes of Similar Figures",
   "Ten questions on the areas and volumes of similar figures, Sweet to Spicy: lengths × k, areas × k², volumes × k³; the area or volume of an enlargement, the ratios a : b, a² : b² and a³ : b³, the scale factor from two areas (a square root) or two volumes (a cube root) and then a length, surface area and capacity in contexts, and spot the mistake."),
  ("angles-in-polygons", "poly", "Angles in Polygons",
   "Ten questions on angles in polygons, Sweet to Spicy: how many triangles from one corner, the angle sum (n − 2) × 180°, a missing interior angle, exterior angles add to 360°, a missing exterior angle, interior + exterior = 180°, each exterior and interior angle of a regular polygon, the number of sides from an angle, can a regular polygon have this angle?, unknown angles found one step at a time with a reason chosen for every step, and spot the mistake."),
  ("mixed", "mix", "Geometrical Figures B: Mixed",
   "Ten questions mixing congruent triangles, similar triangles, the areas and volumes of similar figures, and angles in polygons, Sweet to Spicy."),
]
shell = rd("shell.html")
for slug, scope, title, desc in PAGES:
    short = title.replace("Geometrical Figures B: ", "")
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    h = h.replace("<p class=\"sub\" id=\"lvlSub\">Ten questions: " + short + ".</p>", "<p class=\"sub\" id=\"lvlSub\">Ten questions: " + short.lower() + ".</p>")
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
