#!/usr/bin/env python3
"""Build two Stage 4 student quizzes: Area of a Circle (MA4-ARE-C-01) and Unit Conversion (MA4-LEN-C-01, MA4-RAT-C-01, MA4-ARE-C-01).

    python3 tools/measurement-quiz/build.py                    (from the repo root, or anywhere)
    node tools/build-links.mjs --page <page>                   (for each page: its Explore more menu)
    node tools/build-pwa.mjs

Both teaching tools are older pages whose drawing code belongs to their own screens, so the quizzes draw their models themselves
(parts/e_circ.js, parts/e_line.js) on the parts of the tools that hold the mathematics, which are CUT OUT OF THE TOOLS HERE:
  * Area of a Circle (the published page is its source): the geometry of the hinged slices (geo, chain, arcPt, arrange), so the slices
    unroll and fit together exactly as they do in the tool;
  * Unit Conversion, Double Number Line (tools/tool-shell/src): the units, the exact arithmetic (round9, fmt, dp) and the
    zoom of the line (maxFor, tickStepFor).
A fix to those parts in a tool reaches the quiz the next time this runs. The build stops if a tool has lost one of them.

Each page loads its own <slug>-quiz/quiz.js and quiz.css.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
OUT = os.environ.get("MSQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

def cut(t, a, b, what):
    for m in (a, b):
        if t.count(m) < 1: sys.exit(f"build.py: {what}: no {m[:70]!r}")
    i = t.index(a); return t[i:t.index(b, i + len(a))]
def need(t, names, what):
    for n in names:
        if not re.search(r"^  (?:function|const|let)\s+" + n + r"\b", t, re.M): sys.exit(f"build.py: {what} has lost {n!r}")

# ---------- the slices of Area of a Circle ----------
t = open(os.path.join(ROOT, "interactive-tools", "stage-4", "measurement-space", "area-of-a-circle", "index.html"), encoding="utf-8").read()
geo = re.search(r"  const D_GAP = [^;]+;[^\n]*\n", t).group(0) + cut(t, "  /* ------------------------------------------------------------ geometry (radius 1) */\n", "  /* ------------------------------------------------------------ the steps */\n", "area-of-a-circle")
need(geo, ["D_GAP", "gCache", "geo", "chain", "arcPt", "arrange"], "area-of-a-circle")
# ---------- the units and the arithmetic of Unit Conversion ----------
t = open(os.path.join(SRC, "unit-conversion-number-line.html"), encoding="utf-8").read()
num = cut(t, "  const FAMILIES = {\n", "  /* ============================================================\n     STATE\n", "unit-conversion-number-line") \
    + re.search(r"  function maxFor\(lam\)\{[^\n]*\n", t).group(0) + cut(t, "  function tickStepFor(max){\n", "  /* ============================================================\n     VIEWS", "unit-conversion-number-line")
need(num, ["FAMILIES", "round9", "mulK", "fmt", "dp", "maxFor", "tickStepFor"], "unit-conversion-number-line")
for bad in ("document.", "state.", "localStorage", "S.set"):
    if bad in geo or bad in num: sys.exit(f"build.py: the cut has page code in it ({bad})")

# the maths in HTML (roots, fractions, the board's text), from Stack and Fill's own CSS
t = open(os.path.join(SRC, "stack-and-fill.html"), encoding="utf-8").read()
a = t.index("/* ================= Stack and Fill"); css1 = t[a:t.index("</style>", a)]
x = css1.index("/* the calculator, docked beside the board */"); y = css1.index("/* the question card */", x)
z = css1.index("/* five tabs: one row", y); w = css1.index(".cG{", z)
TOOLCSS = css1[:x] + css1[css1.index("/* the working: a small table */", y):z] + css1[w:]
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read() + "\n" + TOOLCSS + "\n" + rd("extra.css"))

TAIL = ["c6_plans.js", "c7_model.js", "c8_marking.js", "c9_card.js", "c10_end.js"]
PARTS = {"ca": (["e_circ.js"], ["m_circ.js"]), "cv": (["e_line.js"], ["m_conv.js"])}
def bundle(scope):
    eng, mk = PARTS[scope]
    src = "".join(rd("parts", p) for p in ["c1_head.js", "e_draw.js"] + eng + ["c2_base.js", "c3_inputs.js", "c4_items.js"] + mk + TAIL)
    src = src.replace("  /*@AOC_GEO@*/\n", geo).replace("  /*@UC_NUM@*/\n", num)
    if "/*@" in src: sys.exit("build.py: a part was not put in")
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: two things called {twice}")
    return src

GATE = {
 "ca": '<svg viewBox="0 0 64 48" aria-hidden="true"><circle cx="22" cy="25" r="17" fill="rgba(22,163,74,.2)" stroke="#16a34a" stroke-width="2"/><path d="M22 25V8H39V25Z" fill="rgba(234,88,12,.16)" stroke="#ea580c" stroke-width="2"/><path d="M22 25H39" stroke="#ea580c" stroke-width="2.600"/><text x="52" y="30" font-size="17" font-weight="800" fill="#db2777" text-anchor="middle">?</text></svg>',
 "cv": '<svg viewBox="0 0 64 48" aria-hidden="true"><path d="M5 25H60M5 19V31M20 19V31M44 19V31" stroke="#0f172a" stroke-width="2.600" stroke-linecap="round" fill="none"/><path d="M20 13Q32 2 43 12" stroke="#ea580c" stroke-width="2.200" fill="none"/><path d="M44 13l-5-2 3-4z" fill="#ea580c"/><text x="20" y="43" font-size="10" font-weight="800" fill="#2563eb" text-anchor="middle">1000</text><text x="45" y="44" font-size="14" font-weight="800" fill="#db2777" text-anchor="middle">?</text></svg>'}
PAGES = [
  ("area-of-a-circle", "ca", "Area of a Circle", "Area of a Circle",
   "Ten questions on the area of a circle, Sweet to Spicy (Stage 4, MA4-ARE-C-01): what the slices of a circle become, squares on the radius, the area from the radius and from the diameter, semicircles, quarter circles and sectors, rings, cut-outs and windows, which pizza is bigger, back from the area to the radius, which working, spot the mistake, and problems in context."),
  ("unit-conversion", "cv", "Unit Conversion", "Unit Conversion",
   "Ten questions on converting metric units, Sweet to Spicy (Stage 4): length, mass and capacity in both directions, how many in one, multiply or divide, amounts to put on a double number line, choose the unit, compare amounts in different units, two units together like 3 m 25 cm, spot the mistake, problems in context, and units of area at Spicy: square metres, square centimetres and hectares."),
]
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
shell = rd("shell.html"); done = []
for slug, scope, title, short, desc in PAGES:
    js = bundle(scope); d = os.path.join(OUT, slug + "-quiz"); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, "quiz.js"), "w", encoding="utf-8").write(js); open(os.path.join(d, "quiz.css"), "w", encoding="utf-8").write(css)
    h = shell
    for k, x in {"TITLE": title, "SHORT": short, "SCOPE": scope, "SLUG": slug, "DESC": desc, "DIR": slug + "-quiz", "GATEICO": GATE[scope], "CSSV": v(css), "JSV": v(js)}.items(): h = h.replace(f"@{k}@", x)
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h); assert not left, left
    p = os.path.join(OUT, slug + ".html"); old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->"); h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h); done.append(f"{slug} {len(js)}")
print("built", ", ".join(done), "quiz.css", len(css))
