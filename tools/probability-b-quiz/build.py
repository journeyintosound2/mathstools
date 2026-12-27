#!/usr/bin/env python3
"""Build the five Venn Diagrams, Two-way Tables and Claims student quizzes and the banks of their two worksheet creators (Stage 5 Path, MA5-PRO-P-01).

    python3 tools/probability-b-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . venn-diagrams-and-two-way-tables conditions-and-claims     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

Five teaching tools give the model beside the question: Venn Diagrams: Guess My Rules, Same People, Two Pictures, This, That or Both?,
Who Is It? and Says Who? (tools/tool-shell/src/*.html). engines.py cuts them from their sources. A fix in a tool, in tools/chance or in
tools/relate reaches the quizzes the next time this runs.

THE CARD, THE MARKING AND THE FRACTION BOXES ARE THE MULTISTAGE PROBABILITY FAMILY'S (tools/probability-a-quiz, which has them from
tools/fractions-quiz and tools/linear-quiz): this file runs that build's own patches and adds the few in MORE, each checked. What is new here
is in parts/: Venn diagrams and two-way tables to read, to tap and to type on (p4), the questions (q_*), and the papers (z_*).

THE CALCULATOR is the site's MMT-100AU, docked by tools/quiz-frame/calc (MMT_DOCK), from Medium.

Each page loads pbq/quiz-<scope>.js (vn, tw, ao, gv, mix) and the shared pbq/quiz.css.  PBQ_ONLY=vn,tw builds only those.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.dont_write_bytecode = True
T_ = lambda n: os.path.join(ROOT, "tools", n)
sys.path.insert(0, HERE); sys.path.insert(1, os.path.join(T_("quiz-frame"), "calc"))
from engines import engines
import calc
LQ, NQ, FQ, DQA, PYQ, FRQ, PAQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("probability-a-quiz")
OUT = os.environ.get("PBQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "statistics-probability", "venn-diagrams-tables-and-claims")
ENGD = os.path.join(OUT, "pbq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
rf = lambda *p: open(os.path.join(FRQ, *p), encoding="utf-8").read()
ra = lambda *p: open(os.path.join(PAQ, *p), encoding="utf-8").read()

# ---------- the Multistage Probability family's own changes to the parts it shares ----------
_t = ra("build.py"); _a, _b = "# ---------- the fractions family's own changes", "def head():"
if _t.count(_a) != 1 or _t.count(_b) != 1: sys.exit("build.py: tools/probability-a-quiz/build.py has changed: its patches have moved")
_pa = {"os": os, "re": re, "sys": sys, "calc": calc, "HERE": PAQ, "LQ": LQ, "NQ": NQ, "FRQ": FRQ, "rd": ra, "rf": rf}
exec(compile(_t[_t.index(_a):_t.index(_b)], "tools/probability-a-quiz/build.py (patches)", "exec"), _pa)
MORE = {
  "p0_head.js": [("window.PAQ || {}", "window.PBQ || {}"), ('tool:"multistage-probability-mixed-student-quiz", title:"Multistage Probability: Mixed"', 'tool:"venn-diagrams-tables-and-claims-mixed-student-quiz", title:"Venn Diagrams, Tables and Claims: Mixed"'), ('mastery:"multistage-probability-mixed"', 'mastery:"venn-diagrams-tables-and-claims-mixed"')],
  "c2_engine.js": [("const TW = ENG.tw, DR = ENG.dr, AL = ENG.al, SN = ENG.sn, CHX = TW || DR || AL || SN;", "const VD = ENG.vd, SP = ENG.sp, TO = ENG.to, WI = ENG.wi, SW = ENG.sw, CHX = SP || TO || WI || SW || VD;"), ("window.__PAQ_DEBUG__", "window.__PBQ_DEBUG__")],
  "c6_paper.js": [("window.__PAQ_DEBUG__", "window.__PBQ_DEBUG__")],
  "p1_base.js": [('why:() => L.map(z => z[2]).join(" "), nudge:"Try some numbers', 'why:() => whyN(L.map(z => z[2])), nudge:"Try some numbers')],
  "c10_end.js": [("window.__PAQ__ = {", "window.__PBQ__ = {"), ("chF, treePk, gridPk, rowPk, spinPk, crowdFor, ", "chF, rowPk, vennPk, tabPk, vennQ, tabQ, circG, crw, ")],
}
def part(name):
    if os.path.exists(os.path.join(HERE, "parts", name)): return rd("parts", name)
    s = _pa["part"](name)
    for a, b in MORE.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s
def head():
    s = part("p0_head.js"); return rd("parts", "p0_head.txt") + s[s.index("(() => {"):]

COMMON = ["c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_chance.js", "p4_people.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"vn": (["vd", "sp"], ["q_vn.js"]), "tw": (["sp"], ["q_tw.js"]), "ao": (["to"], ["q_ao.js"]), "gv": (["wi", "sw"], ["q_gv.js"]),
          "mix": (["vd", "sp", "to", "wi", "sw"], ["q_vn.js", "q_tw.js", "q_ao.js", "q_gv.js", "q_mx.js"])}
def bundle(scope):
    eng, mk = SCOPES[scope]
    src = head() + "".join(part(p) for p in COMMON) + "".join(part(p) for p in mk) + "".join(part(p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("PBQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rf("extra.css"), ra("extra.css"), rd("extra.css")])
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("venn-diagrams-and-sets", "vn", "venn-diagrams-and-sets", "Venn Diagrams and Sets", "Venn Diagrams and Sets",
   "Ten questions, Sweet to Spicy: put a number where it belongs, count a region, fill in a Venn diagram, choose the picture that tells the truth, and read ∩, ∪ and the complement."),
  ("two-way-tables", "tw", "two-way-tables", "Two-way Tables", "Two-way Tables",
   "Ten questions, Sweet to Spicy: read a box and a total, fill in what is missing, change a table into a Venn diagram and back, and find the number that is wrong."),
  ("and-or-not", "ao", "and-or-not", "And, Or, Not", "And, Or, Not",
   "Ten questions, Sweet to Spicy: who fits the words, what is counted twice, mutually exclusive and complementary events, and the chance of this or that."),
  ("given-that", "gv", "given-that", "Given That", "Given That",
   "Ten questions, Sweet to Spicy: who is still in, a chance when we know something, sentences that say the same and sentences turned round, and claims that are valid, not valid or need more information."),
  ("mixed", "mix", "venn-diagrams-tables-and-claims-mixed", "Venn Diagrams, Tables and Claims: Mixed", "Venn Diagrams, Tables and Claims",
   "Ten questions from the whole topic, Sweet to Spicy: Venn diagrams, two-way tables, and, or, not, conditions and claims."),
]
only = [s for s in os.environ.get("PBQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<rect x="7" y="7" width="50" height="35" rx="4" fill="#fff" stroke="#334155" stroke-width="2.4"/><circle cx="25" cy="24.500" r="13" fill="#dbeafe" stroke="#1d4ed8" stroke-width="2.4"/><circle cx="39" cy="24.500" r="13" fill="#ffedd5" fill-opacity=".85" stroke="#c2410c" stroke-width="2.4"/><path d="M32 13.550a13 13 0 0 1 0 21.900a13 13 0 0 1 0 -21.900z" fill="#bbf7d0" stroke="#15803d" stroke-width="1.600"/>'
for a, b in [("lrq/quiz.css", "pbq/quiz.css"), ("lrq/quiz-", "pbq/quiz-"), ("window.LRQ", "window.PBQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICON)]:
    if shell.count(a) != 1: sys.exit(f"build.py: the page shell has changed: {a[:60]!r} × {shell.count(a)}")
    shell = shell.replace(a, b)
a, b = "  <!-- calculator: the site's MMT-100AU, docked -->\n", "\n  </section>"
i = shell.find(a); j = shell.find(b, i)
if i < 0 or j < 0: sys.exit("build.py: the calculator has moved in tools/linear-quiz/shell.html")
old = shell[i:j + len(b)]; nt = re.search(r'<p class="calcNote">(.*?)</p>', old, re.S)
shell = calc.html(shell[:i] + "  <!--@CALC@-->" + shell[j + len(b):], nt.group(1) if nt else "")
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
