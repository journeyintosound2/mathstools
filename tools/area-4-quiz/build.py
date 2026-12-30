#!/usr/bin/env python3
"""Build the Stage 4 Area student quizzes and the worksheet banks (MA4-ARE-C-01).

    python3 tools/area-4-quiz/build.py                    (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . units-and-heights kites-and-composite-shapes        (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

Five teaching tools give the model beside the question: How Big Is a Hectare?, Which Height Goes with It?, How Many Formulas Do You
Need?, How Do You See It? and How Much of the Circle? engines.py cuts them from their sources. A fix in a tool reaches the quizzes and
the worksheets the next time this runs.

THE CARD, THE MARKING AND THE PAGE are the linear family's (tools/linear-quiz/parts) with the lines that the equations family changes
(PATCH in tools/equations-quiz/build.py) and the few in PATCH2, each checked. What is new here is in parts/: shapes with their lengths
written on them (p3_shapes), units (p3_units), a set square that slides along a side (p4_square), a corner to drag on a grid (p5_drag),
shapes made of pieces and the lengths that aren't written on them (p3_comp), cuts drawn by hand (p6_cut), the questions (q_*), the papers and the words (z_*). x_sayok.js is the algebra family's.

The calculator is the site's MMT-100AU, docked, from Medium, on the few questions that need it.

Each page loads arq/quiz-<scope>.js (un, bh, kt, cs, sc, mix) and the shared arq/quiz.css. Mixed asks two questions from each of the
other five (MIX5 in z_plans.js). The worksheets' banks are tools/worksheet-frame/src/_uah_core.js and _kcs_core.js (ws/acom.js is what
they share). All the makers of a bank end up in one function, so no two of them may have the same name: ws/page.py stops if they do.
ARQ_ONLY=un,bh builds only those; ARQ_NOWS=1 leaves the worksheets.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from engines import engines
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ, EQQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("equations-quiz")
OUT = os.environ.get("ARQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space", "area-of-shapes")
ENGD = os.path.join(OUT, "arq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
def swap(name, s, L):
    for a, b in L:
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

# the equations family's changes to the linear family's card, and its way of putting the parts together
_b = open(os.path.join(EQQ, "build.py"), encoding="utf-8").read()
_g = {"os": os, "re": re, "sys": sys, "HERE": EQQ, "ROOT": ROOT, "T_": T_, "LQ": LQ, "NQ": NQ}
exec(compile(_b[_b.index("PATCH = {"):_b.index("COMMON = [")], "tools/equations-quiz/build.py", "exec"), _g)
JOIN = "function joinTip(a, b){ const t = plainT(a).trim(); const u = plainT(b).trim(); return !t ? b : !u ? a : /\\d\\.$/.test(t) && /^[−(]?\\d/.test(u) ? `${String(a).trim().replace(/\\.(<\\/\\w+>)*$/, '$1;')} ${b}` : /[.?!…]$/.test(t) ? `${a} ${b}` : /^\\d+\\.\\s/.test(u) ? `${a}, which is ${b}` : /^\\d/.test(u) ? `${a}, then ${b}` : `${a}. ${b}`; }\n"
# a reason that carries on from the choice that was right ("so it can’t be made …", "it is 23, …") needs that choice in front of it
_s = open(os.path.join(T_("algebra-quiz"), "parts", "x_sayok.js"), encoding="utf-8").read()
# "25 ha. It is 20 ha and 25 ha" compares two areas: say which one is bigger
JOIN += swap("x_sayok.js", _s, [("function sayOk(a, tip){\n", 'function sayOk(a, tip){\n  { const z = a.opts && a.opts.find(x => String(x[0]) === String(a.ok)); if(z && /\\d/.test(z[1]) && /^(Yes: )?it is [\\d.\\s]+(ha|[kcm]*m²) and [\\d.\\s]+(ha|[kcm]*m²)\\.?$/i.test(plainT(a.why[a.ok]))) return `${E.NB(String(z[1]))} is bigger`; }\n')])
# the reason starts with what the line has just said: say it once
JOIN = JOIN.replace("function joinTip(a, b){ ", 'function onceTip(a, b){ const t = plainT(a).trim().replace(/[.:;]$/, ""), u = plainT(b).trim(), c = u.split(/[.:;,](?= |$)/)[0]; if(c.length < 5 || !/\\d/.test(c) || !t.endsWith(c)) return null; if(u === c || u === c + ".") return a; let k = 0; while(k < b.length && plainT(b.slice(0, k)).trim() !== c) k++; const m = /^(?:<[^>]*>)*/.exec(b.slice(k))[0]; if(/<(?!\\/)/.test(m)) return null; return `${String(a).trim().replace(/[.:;]$/, "")}${b.slice(k + m.length)}`; }\nfunction joinTip(a, b){ { const o = onceTip(a, b); if(o) return o; } ')
PATCH2 = {
  "c1_hook.js": [], "c2_engine.js": [("const IT = ENG.it, KL = ENG.kl, WE = ENG.we, TWB = ENG.tw;", "const HBE = ENG.hb, WHE = ENG.wh, HFE = ENG.hf, UNE = ENG.un, HDE = ENG.hd, HME = ENG.hm;"), ("window.__EQQ_DEBUG__", "window.__ARQ_DEBUG__")],
  "c6_paper.js": [("window.__EQQ_DEBUG__", "window.__ARQ_DEBUG__"), ("left[k] = shuffle(PLANS_Q[k][level]);", "left[k] = mixP(k, level);")],
  # the picture's own words end without a full stop: join the answer's reason on properly
  "c7_model.js": [("s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/, (m, a, c) => upX(c))}`;",
    "s.ask.why[s.ask.ok]) tip = joinTip(tip, sayOk(s.ask, tip));"),
    ("function wordsOf(s){", JOIN + "function wordsOf(s){"), ("tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, \"\")", "tip.replace(/ ?(Click|Drag|Slide|Use your finger)\\b[^.?!]*[.?!]/g, \"\")"),
    ("function renderHint(){", "if(window.__ARQ_DEBUG__) window.__ARQ_WORDS__ = () => E ? E.ST.map((s, i) => i ? plainT(stepHTML(i, limitStep(), true)) : \"\").filter(Boolean) : [];\nfunction renderHint(){")],
  # two new answers that are made: a set square to slide (sq) and a corner to drag (dg); a form whose lines are tested together
  "p2_answers.js": [("function markForm(it, s){\n", "function markForm(it, s){\n  if(s.chkF) return markChk(it, s);\n"),
    ('if(s.mode === "bar") return brHTML(it, s); return s.mode === "ord"', 'if(s.mode === "sq") return sqHTML(it, s); if(s.mode === "dg") return dgHTML(it, s); if(s.mode === "cu") return cuHTML(it, s); return s.mode === "ord"'),
    ('if(s.mode === "bar") return bindBr(it, s);\n', 'if(s.mode === "sq") return bindSq(it, s); if(s.mode === "dg") return bindDg(it, s); if(s.mode === "cu") return bindCu(it, s);\n'),
    ('if(s.mode === "bar") return markBr(it, s);\n', 'if(s.mode === "sq") return markSq(it, s); if(s.mode === "dg") return markDg(it, s); if(s.mode === "cu") return markCu(it, s);\n')],
  # a unit of area may be typed after the number; a different one from the one beside the box gets a nudge (unitOff in p3_shapes.js)
  "c3_inputs.js": [("|%|cm|mm|km|kL|", "|%|mm²|cm²|km²|m²|(?:mm|cm|km|m)\\^?2|square (?:kilo|centi|milli)?metres?|(?:kilo|centi|milli)?metres? squared|(?:kilo|centi|milli)metres?|hectares?|ha|cm|mm|km|kL|")],
  "c8_marking.js": [("if(eqv(x, a) && (r.frac || r.dpW <= dp)) return { ok:true };", "if(eqv(x, a) && (r.frac || r.dpW <= dp)) return { ok:true }; if(eqv(x, a)) return { nudge:`Nearly: give it to ${dpWord(dp)}.` };"),   # 190.90 for 190.9
    ('  if(empty(raw)) return { invalid:PARSE_MSG.empty };\n', '  if(empty(raw)) return { invalid:PARSE_MSG.empty };\n  if(f.pi && /π|pi/i.test(raw)) raw = String(raw).replace(/[×*\\s]*(?:π|pi)\\s*(?:(?:cm|m)\\s*(?:²|\\^?2)?)?\\s*$/i, "").trim() || "1";      /* 9π in a box that says π */\n'), ("  const x = r.x, dp = f.dp, a = f.ans;\n", "  { const u = unitOff(f, r); if(u) return { nudge:u }; }\n  const x = r.x, dp = f.dp, a = f.ans;\n")],
  "c9_card.js": [('aria-label="Graph ${L}', 'aria-label="Picture ${L}')],
  "c10_end.js": [('"²":"sq" };', '"²":"sq", "^":"pow" };'), ('replace(/=/g, " =");', 'replace(/\\^/g, " xʸ ").replace(/=/g, " =");'), ("mmt.equationsQuiz.calc", "mmt.areaQuiz.calc"),
    # parts of circles need the π key: some questions at Mild have the calculator too (cal1)
    ("const atLevel = () => allowed && !!Q.levelKey && !lowL(Q.levelKey);", "const atLevel = () => allowed && !!Q.levelKey && (!lowL(Q.levelKey) || Q.items.some(z => z.cal1));"),
    ("Q.items = buildPaper(k); Q.i = 0;", "Q.items = buildPaper(k); if(lowL(k)) Q.items.forEach(z => { z.calc = !!z.cal1; }); Q.i = 0;"), ("window.__EQQ__ = {", "window.__ARQ__ = {"), ('typeof bestW === "undefined" ? null :', "true ? null :")],
  "p1_base.js": [('{ ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };', '{ ok:false, marks:one.map((r, i) => !!(c && c.marks && c.marks[i])), fix:`${c ? (c.say || c) + " " : ""}${s.why()}` };'),
    ("const FX = KL || IT || WE || ENG.eq,", "const FX = ENG.eq,"),
    ('const VIEW = { it:"Is It True?", kl:"Keep It Level", we:"What’s the Equation?", tw:"Two Ways Back" };', 'const VIEW = { hb:"How Big Is a Hectare?", wh:"Which Height Goes with It?", hf:"How Many Formulas Do You Need?", hd:"How Do You See It?", hm:"How Much of the Circle?" };')],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    return swap(name, _g["part"](name), PATCH2.get(name, []))

COMMON = ["p0_head.js", "x_mathbox.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_shapes.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"mix": (["eq", "un", "hb", "wh", "hf", "hd", "hm"], ["p3_units.js", "p4_square.js", "p5_drag.js", "p3_comp.js", "p6_cut.js", "q_un.js", "q_bh.js", "q_kt.js", "q_cs.js", "q_sc.js"]), "cs": (["eq", "hd"], ["p3_comp.js", "p6_cut.js", "q_cs.js"]), "sc": (["eq", "hm"], ["p3_comp.js", "q_sc.js"]), "un": (["eq", "un", "hb"], ["p3_units.js", "q_un.js"]), "bh": (["eq", "wh"], ["p4_square.js", "p5_drag.js", "q_bh.js"]), "kt": (["eq", "hf"], ["p5_drag.js", "q_kt.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("ARQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(FRQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(T_("quiz-frame"), "mathbox", "mathbox.css"), encoding="utf-8").read(), open(os.path.join(EQQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("units-of-area", "un", "units-of-area", "Units of Area", "Units of Area",
   "Ten questions, Sweet to Spicy: what 6 cm² looks like, how many small squares fill a big one, changing mm², cm², m², hectares and km², and choosing a unit with a reason. More than one unit can be right."),
  ("base-height-and-any-side", "bh", "base-height-and-any-side", "Base, Height and Any Side", "Base and Height",
   "Ten questions, Sweet to Spicy: slide a set square to find the height, use any side as the base, choose the lengths that you need, the height outside a triangle, what changes when a shape leans, and working backwards."),
  ("kites-rhombuses-and-trapeziums", "kt", "kites-rhombuses-and-trapeziums", "Kites, Rhombuses and Trapeziums", "Kites and Trapeziums",
   "Ten questions, Sweet to Spicy: a kite is half of its box, the diagonals of a rhombus, the middle width of a trapezium, choosing the lengths that you need, and finding a missing diagonal or a missing top."),
  ("composite-shapes", "cs", "composite-shapes", "Composite Shapes", "Composite Shapes",
   "Ten questions, Sweet to Spicy: match a sum with a cut, find a side that isn’t written, join pieces, take a piece away or move one, and draw your own cuts. Any cut that works is right."),
  ("sectors-and-joined-shapes", "sc", "sectors-and-joined-shapes", "Sectors and Joined Shapes", "Sectors",
   "Ten questions, Sweet to Spicy: what fraction of the circle, half of the arc × the radius, doors with round tops, fields, wipers, and working back to the angle. In terms of π at Spicy."),
  ("area-mixed", "mix", "area-4-mixed", "Area: Mixed", "Area: Mixed",
   "Ten questions, Sweet to Spicy, two from each of the five Stage 4 area quizzes: units, base and height, kites and trapeziums, composite shapes, and sectors."),
]
PAGES = [p for p in PAGES if p[1] in SCOPES]
only = [s for s in os.environ.get("ARQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<path d="M4 42L16 20H40L52 42Z" fill="#dcfce7" stroke="#14532d" stroke-width="2.400" stroke-linejoin="round"/><path d="M28 20V42" stroke="#c2410c" stroke-width="2.600" stroke-dasharray="4 3"/><path d="M4 42H52" stroke="#1d4ed8" stroke-width="3.400" stroke-linecap="round"/><path d="M52 6L62 14L52 30L42 14Z" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.200" stroke-linejoin="round"/>'
for a, b in [("lrq/quiz.css", "arq/quiz.css"), ("lrq/quiz-", "arq/quiz-"), ("window.LRQ", "window.ARQ"), ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ""), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICON)]:
    if shell.count(a) != 1: sys.exit(f"build.py: the page shell has changed: {a[:60]!r} × {shell.count(a)}")
    shell = shell.replace(a, b)
for slug, scope, tool, title, short, desc in PAGES:
    if only and scope not in only: continue
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@TOOL@", tool).replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h); assert not left, left
    p = os.path.join(OUT, slug + ".html"); old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built", ", ".join(f"quiz-{s}.js {len(j)}" for s, j in JS.items()), "quiz.css", len(css))
