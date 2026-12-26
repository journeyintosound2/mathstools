#!/usr/bin/env python3
"""Build the four Percentages student quizzes and the bank of the Working with Percentages worksheet creator (Stage 4, MA4-FRC-C-01).

    python3 tools/percentages-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . working-with-percentages     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tool 100% of What? (tools/tool-shell/src/percent-of-what.html) gives the numbers, the words and the model beside the question:
engines.py cuts it from its source. A fix in the tool reaches the quizzes and the worksheets the next time this runs.

THE CARD, THE MARKING, THE FORM AND THE FRACTION BOXES ARE THE FRACTIONS AND DECIMALS FAMILY'S (tools/fractions-quiz, which takes them from
tools/linear-quiz): this file reads that build's own patches and adds the few in MORE, each checked. What is new here is in parts/: pictures
of percentages and an answer that is dragged (p3), the questions (q_*), the papers and the words (z_*).

THE CALCULATOR is the site's MMT-100AU (calculator/index.html?embed=1), docked, from Medium: the rule for every quiz and tool from 26 Dec 2026.

Each page loads pcq/quiz-<scope>.js (pp, ud, gp, mix) and the shared pcq/quiz.css. The Mixed quiz is the whole outcome, so it has the
fractions family's questions and its four engines as well. The worksheet's bank is tools/worksheet-frame/src/_wwp_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from engines import engines
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz")
OUT = os.environ.get("PCQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "number", "percentages")
ENGD = os.path.join(OUT, "pcq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
rf = lambda *p: open(os.path.join(FRQ, *p), encoding="utf-8").read()

# ---------- the fractions family's own changes to the linear family's parts ----------
_t = rf("build.py"); _a, _b = "PATCH = {\n", "COMMON = ["
if _t.count(_a) != 1 or _t.count(_b) != 1: sys.exit("build.py: tools/fractions-quiz/build.py has changed: PATCH or COMMON has moved")
_ns = {"os": os, "re": re, "sys": sys, "HERE": FRQ, "LQ": LQ, "NQ": NQ, "rd": rf}
exec(compile(_t[_t.index(_a):_t.index(_b)], "tools/fractions-quiz/build.py (patches)", "exec"), _ns)

MORE = {
  "p0_head.js": [("window.FRQ || {}", "window.PCQ || {}"), ('tool:"fractions-and-decimals-mixed-student-quiz", title:"Fractions and Decimals: Mixed"', 'tool:"percentages-mixed-student-quiz", title:"Fractions, Decimals and Percentages: Mixed"'), ('mastery:"fractions-and-decimals-mixed"', 'mastery:"percentages-mixed"')],
  "c2_engine.js": [("const WB = ENG.wb, HM = ENG.hm, MXE = ENG.mx, EOE = ENG.eo;", "const WB = ENG.wb, HM = ENG.hm, MXE = ENG.mx, EOE = ENG.eo, PW = ENG.pw;"), ("window.__FRQ_DEBUG__", "window.__PCQ_DEBUG__")],
  "c4_items.js": [("pic2:o.pic2 || null,", "pic2:o.pic2 || null, keys:o.keys || null,")],
  "p1_base.js": [("const FX = WB || HM || MXE || EOE;", "const FX = WB || HM || MXE || EOE || PW;")],
  # cards with words on them (30% of 80) can be put in order as well
  "p2_answers.js": [('aria-label="${esc(nmT(s.L[i]))}${k != null', 'aria-label="${esc(plainT(cdH(s.L[i])))}${k != null'), ("take it back` : \"\"}\">${nmH(s.L[i])}</button>`", "take it back` : \"\"}\">${cdH(s.L[i])}</button>`"), ('`<span class="oC gone">${nmH(z)}</span>`', '`<span class="oC gone">${cdH(z)}</span>`'), ("return bad(`${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`)", "return bad(`${cdH(sq[k - 1])} isn’t less than ${cdH(sq[k])}.`)"), ("function ordHTML(s){", 'const cdH = z => z.k === "t" ? z.t : nmH(z);\nfunction ordHTML(s){')],
  "c6_paper.js": [("window.__FRQ_DEBUG__", "window.__PCQ_DEBUG__"), ('(it.steps[0].mode ? JSON.stringify(', '(it.steps[0].t === "end" ? String(it.steps[0].sol) : it.steps[0].mode ? JSON.stringify(')],
  "c8_marking.js": [('  if(s.t === "bd") return markBd(it, s);\n', '  if(s.t === "bd") return markBd(it, s);\n  if(s.t === "end") return markEnd(it, s);\n')],
  "c9_card.js": [
    ('  if(s.t === "bd") return bdHTML(it, s);\n', '  if(s.t === "bd") return bdHTML(it, s);\n  if(s.t === "end") return endHTML(it, s);\n'),
    ('  if(s.t === "bd" && !isDone(s)) bindBd(s);\n', '  if(s.t === "bd" && !isDone(s)) bindBd(s);\n  if(s.t === "end" && !isDone(s)) bindEnd(s);\n  card.querySelectorAll("[data-keys]").forEach(b => b.addEventListener("click", () => Calc.play(b.dataset.keys.split(","))));\n'),
    ('${s.t === "plot" || s.t === "bd" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}', '${s.t === "plot" || s.t === "bd" || s.t === "end" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : s.t === "end" ? " isBd m-end" : ""}'),
    # once it is checked: the keys of this question, pressed on the MMT-100AU
    ('<span>Calculator</span></button>` : "") + `</div>`;', '<span>Calculator</span></button>` : "") + (it.keys && it.calc && isDone(s) && Calc.atLevel() ? `<button class="calcInline keysB" type="button" data-keys="${keyList(it.keys)}" title="Watch the MMT-100AU press these keys">${CALC_ICO}<span>Press <b>${keyShow(it.keys)}</b></span></button>` : "") + `</div>`;'),
  ],
  "c10_end.js": [
    ("mmt.fractionsQuiz.calc", "mmt.percentagesQuiz.calc"), ("window.__FRQ__ = {", "window.__PCQ__ = {"),
    ("const CALC_KEY =", 'const KEY_ = { "*":"mul", "/":"div", "+":"add", "-":"sub", "(":"po", ")":"pc", ".":"dot", "=":"eq" };\nconst keyList = k => [...k].map(c => KEY_[c] || c).join(","), keyShow = k => k.replace(/\\*/g, " × ").replace(/\\//g, " ÷ ").replace(/([\\d)])-/g, "$1 − ").replace(/\\+/g, " + ").replace(/=/g, " =");\nconst CALC_KEY ='),
    ("  function putInAnswer(){\n", "  /* a question's keys, pressed on this calculator; an answer that comes out as a fraction is then turned into a decimal with S⇔D */\n  function play(keys){ if(!allowed || !may) return; if(!open) toggle(true); let n = 0; const go = () => { const c = api(); if(c){ Promise.resolve(c.play(keys, { clear:true, gap:380 })).then(ok => { if(!ok) return; let f = ''; try{ f = frame().contentDocument.getElementById('stHint').textContent; } catch(e){} if(f.includes('S⇔D for')) c.play(['sd'], { clear:false, delay:600, gap:380 }); }); return; } if(++n < 60) setTimeout(go, 100); }; go(); }\n  function putInAnswer(){\n"),
    ("  return { build, toggle, paint, allowed, sync, atLevel,", "  return { build, toggle, paint, play, allowed, sync, atLevel,"),
    ("FX, markF, bdH, lineB, barB, rectB, lineSpots, ", "FX, markF, bdH, lineB, barB, rectB, lineSpots, endV, howOf, howPc, "),
  ],
}
def part(name):
    if os.path.exists(os.path.join(HERE, "parts", name)): return rd("parts", name)
    s = _ns["part"](name)
    for a, b in MORE.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s
def head():
    s = part("p0_head.js"); return rd("parts", "p0_head.txt") + s[s.index("(() => {"):]
# the fractions family's papers and names, for the Mixed quiz
def fplans():
    s = rf("parts", "z_plans.js"); a, b = "const PLANS_Q = {", "/* Mixed: from all three papers"
    if s.count(a) != 1 or s.count(b) != 1: sys.exit("build.py: tools/fractions-quiz/parts/z_plans.js has changed")
    n = rf("parts", "z_names.js"); c, d = "const CAT_NAMES = {", "const SUB = {"
    if n.count(c) != 1 or n.count(d) != 1: sys.exit("build.py: tools/fractions-quiz/parts/z_names.js has changed")
    return s[s.index(a):s.index(b)].replace("const PLANS_Q =", "const PLANS_F =") + n[n.index(c):n.index(d)].replace("const CAT_NAMES =", "const CAT_F =")

COMMON = ["c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_pct.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"pp": (["pw"], ["q_pp.js"]), "ud": (["pw"], ["q_ud.js"]), "gp": (["pw"], ["q_gp.js"]),
          "mix": (["pw", "wb", "hm", "mx", "eo"], ["q_pp.js", "q_ud.js", "q_gp.js", "q_px.js", "q_cm.js", "q_mn.js", "q_md.js", "q_mx.js"])}
def bundle(scope):
    eng, mk = SCOPES[scope]
    src = head() + "".join(part(p) for p in COMMON) + "".join(part(p) for p in mk) + (fplans() if scope == "mix" else "") + "".join(part(p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheet: its bank, then its page ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("PCQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rf("extra.css"), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("parts-and-percentages", "pp", "percentages-parts-and-percentages", "Percentages: Parts and Percentages", "Parts and Percentages",
   "Ten questions, Sweet to Spicy: what 100% is, a percentage, fraction or decimal of an amount, one amount as a percentage of another in the same units, and a percentage of a part."),
  ("up-down-and-back-to-the-start", "ud", "percentages-up-down-and-back", "Percentages: Up, Down and Back to the Start", "Up, Down and Back",
   "Ten questions, Sweet to Spicy: percentage increase and decrease, a change as one multiplication, finding the percentage change, two changes in a row, and working back to the amount before."),
  ("gst-profit-and-loss", "gp", "percentages-gst-profit-and-loss", "Percentages: GST, Profit and Loss", "GST, Profit and Loss",
   "Ten questions, Sweet to Spicy: add GST and take it out of a price, profit and loss as a percentage of the cost or of the selling price, and setting a price."),
  ("mixed", "mix", "percentages-mixed", "Fractions, Decimals and Percentages: Mixed", "Fractions, Decimals and Percentages",
   "Ten questions from the whole topic, Sweet to Spicy: comparing and calculating with fractions and decimals, percentages of amounts, percentage change, GST, profit and loss, and percentages in other topics."),
]
only = [s for s in os.environ.get("PCQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "pcq/quiz.css"), ("lrq/quiz-", "pcq/quiz-"), ("window.LRQ", "window.PCQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<rect x="9" y="10" width="46" height="8" rx="2" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.200"/><path d="M20.500 10v4M32 10v5.500M43.500 10v4" stroke="#6d28d9" stroke-width="1.800"/><rect x="9" y="24" width="46" height="16" rx="2" fill="#fff" stroke="#334155" stroke-width="2.4"/><rect x="9" y="24" width="29" height="16" rx="2" fill="#93c5fd" stroke="#1d4ed8" stroke-width="2.4"/>')]:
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
