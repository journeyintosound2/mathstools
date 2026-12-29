#!/usr/bin/env python3
"""Build the Stage 4 Algebraic Techniques student quizzes and the worksheet banks (MA4-ALG-C-01).

    python3 tools/algebra-quiz/build.py                    (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . letters-words-and-patterns laws-multiplying-and-dividing brackets-and-factorising        (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

Five teaching tools give the model beside the question: What Can n Be?, How Would You Say It?, Does the Order Matter?, Groups of What?
and What Goes Into Every Term? engines.py cuts them from their sources. A fix in a tool reaches the quizzes and the worksheets the next time this runs.

THE CARD, THE MARKING AND THE PAGE are the linear family's (tools/linear-quiz/parts) with the lines that the equations family changes
(PATCH in tools/equations-quiz/build.py) and the indices family's own (its joinTip, for one). This file reads them and changes the few
lines in PATCH2, each checked. What is new here is in parts/: expressions and terms as they are written and read (p3), brackets and
factors as answers (p4), the line under a model step (x_sayok), the questions (q_*), the papers and the words (z_*). q_mx has the two
questions that are only in Mixed.

THE MATHS BOX is shared: tools/quiz-frame/mathbox (README there). The calculator is the site's MMT-100AU, docked, from Medium, on the few
questions that need it.

Each page loads atq/quiz-<scope>.js (pn, md, br, fz, mix) and the shared atq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_lwp_core.js, _lmd_core.js and _bfz_core.js. ATQ_ONLY=br,fz builds only those; ATQ_NOWS=1 leaves the worksheets.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from engines import engines
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ, EQQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("equations-quiz")
OUT = os.environ.get("ATQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "algebra", "letters-and-terms")
ENGD = os.path.join(OUT, "atq")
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
JOIN += open(os.path.join(HERE, "parts", "x_sayok.js"), encoding="utf-8").read()
PATCH2 = {
  "c1_hook.js": [], "c2_engine.js": [("const IT = ENG.it, KL = ENG.kl, WE = ENG.we, TWB = ENG.tw;", "const WNE = ENG.wn, HWS = ENG.hw, OMD = ENG.om, GWX = ENG.gw, WGX = ENG.wg, AL = ENG.al;"), ("window.__EQQ_DEBUG__", "window.__ATQ_DEBUG__")],
  "c6_paper.js": [("window.__EQQ_DEBUG__", "window.__ATQ_DEBUG__")],
  # the picture's own words end without a full stop: join the answer's reason on properly
  "c7_model.js": [("s.ask.why[s.ask.ok]) tip = `${tip} ${E.NB(s.ask.why[s.ask.ok]).replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/, (m, a, c) => upX(c))}`;",
    "s.ask.why[s.ask.ok]) tip = joinTip(tip, sayOk(s.ask, tip));"),
    ("function wordsOf(s){", JOIN + "function wordsOf(s){"), ("tip.replace(/ ?(Click|Drag) [^.?!]*[.?!]/g, \"\")", "tip.replace(/ ?(Click|Drag|Slide) [^.?!]*[.?!]/g, \"\")"),
    ("function renderHint(){", "if(window.__ATQ_DEBUG__) window.__ATQ_WORDS__ = () => E ? E.ST.map((s, i) => i ? plainT(stepHTML(i, limitStep(), true)) : \"\").filter(Boolean) : [];\nfunction renderHint(){")],
  "c10_end.js": [('"²":"sq" };', '"²":"sq", "^":"pow" };'), ('replace(/=/g, " =");', 'replace(/\\^/g, " xʸ ").replace(/=/g, " =");'), ("mmt.equationsQuiz.calc", "mmt.algebraQuiz.calc"), ("window.__EQQ__ = {", "window.__ATQ__ = {"), ('typeof bestW === "undefined" ? null :', "true ? null :")],
  "p1_base.js": [('{ ok:false, marks:one.map(() => false), fix:`${c ? c + " " : ""}${s.why()}` };', '{ ok:false, marks:one.map((r, i) => !!(c && c.marks && c.marks[i])), fix:`${c ? (c.say || c) + " " : ""}${s.why()}` };'),
    ("const FX = KL || IT || WE || ENG.eq,", "const FX = ENG.eq,"),
    ('const VIEW = { it:"Is It True?", kl:"Keep It Level", we:"What’s the Equation?", tw:"Two Ways Back" };', 'const VIEW = { wn:"What Can n Be?", hw:"How Would You Say It?", om:"Does the Order Matter?", gw:"Groups of What?", wg:"What Goes Into Every Term?" };')],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    return swap(name, _g["part"](name), PATCH2.get(name, []))

COMMON = ["p0_head.js", "x_mathbox.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_terms.js", "p4_brac.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"pn": (["eq", "al", "wn", "hw"], ["q_pn.js"]), "md": (["eq", "al", "om"], ["q_md.js"]), "br": (["eq", "al", "gw"], ["q_br.js"]), "fz": (["eq", "al", "wg"], ["q_fz.js"]),
  "mix": (["eq", "al", "wn", "hw", "om", "gw", "wg"], ["q_pn.js", "q_md.js", "q_br.js", "q_fz.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("ATQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(FRQ, "extra.css"), encoding="utf-8").read(), open(os.path.join(T_("quiz-frame"), "mathbox", "mathbox.css"), encoding="utf-8").read(), open(os.path.join(EQQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("pronumerals-words-and-patterns", "pn", "pronumerals-words-and-patterns", "Pronumerals, Words and Patterns", "Letters and Words",
   "Ten questions, Sweet to Spicy: what a letter stands for, one value or any value, writing it short, terms and coefficients, words as expressions and back again, which step comes first, and a number pattern from an expression."),
  ("multiplying-dividing-and-mixed-operations", "md", "multiplying-dividing-and-mixed-operations", "Multiplying, Dividing and Mixed Operations", "× and ÷ of Terms",
   "Ten questions, Sweet to Spicy: what can be swapped and grouped, multiplying and dividing terms, 3a × 2a beside 3a + 2a, simple algebraic fractions, what is missing, and which part of a mixed question comes first."),
  ("brackets-and-expanding", "br", "brackets-and-expanding", "Brackets and Expanding", "Brackets",
   "Ten questions, Sweet to Spicy: what the number in front of the brackets multiplies, groups of a sum and of a difference, a letter in front, expanding and then collecting like terms, and using brackets to work out 7 × 98."),
  ("factorising", "fz", "factorising-common-factors", "Factorising", "Factorising",
   "Ten questions, Sweet to Spicy: the factors of a term, equal groups, the highest common factor, a letter in every term, expanding to check, and whether an answer is finished."),
  ("algebraic-techniques-mixed", "mix", "algebraic-techniques-mixed", "Algebraic Techniques: Mixed", "Algebra: Mixed",
   "Ten questions, Sweet to Spicy, from the whole topic: letters and words, multiplying and dividing terms, brackets, factorising, like terms, and putting numbers in for letters."),
]
only = [s for s in os.environ.get("ATQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<g fill="#ede9fe" stroke="#6d28d9" stroke-width="2.200"><rect x="3" y="7" width="17" height="14" rx="3"/><rect x="21" y="7" width="17" height="14" rx="3"/><rect x="39" y="7" width="17" height="14" rx="3"/></g><rect x="3" y="28" width="35" height="14" rx="3" fill="#ccfbf1" stroke="#0f766e" stroke-width="2.200"/><path d="M47 28V42M40 35H54" stroke="#c2410c" stroke-width="3" stroke-linecap="round"/>'
for a, b in [("lrq/quiz.css", "atq/quiz.css"), ("lrq/quiz-", "atq/quiz-"), ("window.LRQ", "window.ATQ"), ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ""), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICON)]:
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
