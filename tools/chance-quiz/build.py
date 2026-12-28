#!/usr/bin/env python3
"""Build the five Chance Experiments student quizzes and the banks of their two worksheet creators (Stage 4, MA4-PRO-C-01).

    python3 tools/chance-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . chance-and-complements expected-and-observed     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

Four teaching tools give the model beside the question: Are You In?, Which Bag?, Everyone Else and Count It or Try It?
(tools/tool-shell/src/*.html). engines.py cuts them from their sources. A fix in a tool, in tools/chance or in tools/relate reaches the
quizzes the next time this runs.

THE CARD, THE MARKING AND THE FRACTION BOXES ARE THE MULTISTAGE PROBABILITY FAMILY'S (tools/probability-a-quiz, which has them from
tools/fractions-quiz and tools/linear-quiz): this file runs that build's own patches and adds the few in MORE, each checked. What is new here
is in parts/: a class to tap, tables of chances, bars that share 1 (p4), the questions (q_*), and the papers (z_*).

THE CALCULATOR is the site's MMT-100AU, docked by tools/quiz-frame/calc (MMT_DOCK), from Medium.

Each page loads chq/quiz-<scope>.js (ss, so, ce, eo, mix) and the shared chq/quiz.css.  CHQ_ONLY=ss,so builds only those.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.dont_write_bytecode = True
T_ = lambda n: os.path.join(ROOT, "tools", n)
sys.path.insert(0, HERE); sys.path.insert(1, os.path.join(T_("quiz-frame"), "calc"))
from engines import engines
import calc
LQ, NQ, FQ, DQA, PYQ, FRQ, PAQ, PBQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("probability-a-quiz"), T_("probability-b-quiz")
OUT = os.environ.get("CHQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "statistics-probability", "chance-experiments")
ENGD = os.path.join(OUT, "chq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
rf = lambda *p: open(os.path.join(FRQ, *p), encoding="utf-8").read()
ra = lambda *p: open(os.path.join(PAQ, *p), encoding="utf-8").read()

# ---------- the Multistage Probability family's own changes to the parts it shares ----------
_t = ra("build.py"); _a, _b = "# ---------- the fractions family's own changes", "def head():"
if _t.count(_a) != 1 or _t.count(_b) != 1: sys.exit("build.py: tools/probability-a-quiz/build.py has changed: its patches have moved")
_pa = {"os": os, "re": re, "sys": sys, "calc": calc, "HERE": PAQ, "LQ": LQ, "NQ": NQ, "FRQ": FRQ, "rd": ra, "rf": rf}
exec(compile(_t[_t.index(_a):_t.index(_b)], "tools/probability-a-quiz/build.py (patches)", "exec"), _pa)
MORE = {
  "p0_head.js": [("window.PAQ || {}", "window.CHQ || {}"), ('tool:"multistage-probability-mixed-student-quiz", title:"Multistage Probability: Mixed"', 'tool:"chance-experiments-mixed-student-quiz", title:"Chance Experiments: Mixed"'), ('mastery:"multistage-probability-mixed"', 'mastery:"chance-experiments-mixed"'),
                 ('const SETQ = { what:false, tem:false, lev:"mix" };', 'const SETQ = { form:"f", lvl:"b", cmp:false };')],
  "c2_engine.js": [("const TW = ENG.tw, DR = ENG.dr, AL = ENG.al, SN = ENG.sn, CHX = TW || DR || AL || SN;", "const AIY = ENG.ai, WBG = ENG.wg, EVE = ENG.ee, CIT = ENG.ct, CHX = EVE || AIY || WBG || CIT;"), ("window.__PAQ_DEBUG__", "window.__CHQ_DEBUG__")],
  "p1_base.js": [('why:() => L.map(z => z[2]).join(" "), nudge:"Try some numbers', 'why:() => whyN(L.map(z => z[2])), nudge:"Try some numbers')],
  "p2_answers.js": [('return `${done ? "" : `<div class="oT">', 'const nmH = z => z.k === "t" ? `<span class="oW">${z.t}</span>` : FX.nmH(z), nmT = nT; return `${done ? "" : `<div class="oT">'), ('${k === 0 ? s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.big ? "smallest" : "largest" : ""}', '${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}'), ("return bad(`${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`)", "const NH = z => z.k === \"t\" ? `‘${z.t}’` : nmH(z); return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${NH(sq[k - 1])} isn’t less than ${NH(sq[k])}.`)"), ("|| `${nmH(z)} is further to the ${v < z.q.v", "|| `${z.k === \"t\" ? `‘${z.t}’` : nmH(z)} is further to the ${v < z.q.v")],
  "c6_paper.js": [("window.__PAQ_DEBUG__", "window.__CHQ_DEBUG__")],
  "c7_model.js": [('const DROPS = new Set(["call", "play", "live", "race", "bid", "day", "days", "score", "set", "open", "do", "enter", "luck", "peek", "win", "even", "try", "vote", "tem"]);', 'const DROPS = new Set(["call", "live", "in", "str", "lst", "fix", "bld", "who", "ev", "sort", "key", "quick", "pick", "look"]);')],
  "c9_card.js": [('  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;', '  if(it.pic || it.settled && it.pic2) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;'), ('${it.pic ? " withPic" : ""}', '${it.pic || it.settled && it.pic2 ? " withPic" : ""}')],
  "c10_end.js": [("window.__PAQ__ = {", "window.__CHQ__ = {"), ("chF, treePk, gridPk, rowPk, spinPk, crowdFor, ", "chF, rowPk, gridPk, spinPk, clsPk, wordPk, ")],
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

COMMON = ["c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_chance.js", "p4_class.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"ss": (["ai"], ["q_ss.js"]), "so": (["wg"], ["q_so.js"]), "ce": (["ee"], ["q_ce.js"]), "eo": (["ct"], ["q_eo.js"]),
          "mix": (["ai", "wg", "ee", "ct"], ["q_ss.js", "q_so.js", "q_ce.js", "q_eo.js", "q_mx.js"])}
def bundle(scope):
    eng, mk = SCOPES[scope]
    src = head() + "".join(part(p) for p in COMMON) + "".join(part(p) for p in mk) + "".join(part(p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("CHQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rf("extra.css"), ra("extra.css"), rd("extra.css")])
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("sample-space-and-chance", "ss", "sample-space-and-chance", "Sample Space and Chance", "Sample Space and Chance",
   "Ten questions, Sweet to Spicy: list everything that could happen, find who is in, count favourable outcomes, and place events between impossible and certain."),
  ("sharing-out-1", "so", "sharing-out-1", "Sharing Out 1", "Sharing Out 1",
   "Ten questions, Sweet to Spicy: choose the better bag, change a bag to fit a chance, find a missing chance, and decide whether a table of chances can be right."),
  ("complementary-events", "ce", "complementary-events", "Complementary Events", "Complementary Events",
   "Ten questions, Sweet to Spicy: find everyone else, see why two events are or aren’t complementary, and take a chance from 1 as a fraction, a decimal or a percentage."),
  ("expected-and-observed", "eo", "expected-and-observed", "Expected and Observed", "Expected and Observed",
   "Ten questions, Sweet to Spicy: count it or try it, what we expect and what we got, putting results together, fair or biased, and random numbers from a calculator."),
  ("mixed", "mix", "chance-experiments-mixed", "Chance Experiments: Mixed", "Chance Experiments",
   "Ten questions from the whole topic, Sweet to Spicy: sample spaces, sharing out 1, complementary events, and expected and observed probability."),
]
only = [s for s in os.environ.get("CHQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<rect x="6" y="22" width="52" height="18" rx="4" fill="#fff" stroke="#334155" stroke-width="2.4"/><path d="M10 23.200H32V38.800H10a2.800 2.800 0 0 1 -2.800 -2.800V26a2.800 2.800 0 0 1 2.800 -2.800Z" fill="#4ade80"/><path d="M19 22V40M32 22V40M45 22V40" stroke="#334155" stroke-width="2"/><path d="M27 10H37L32 18Z" fill="#c2410c"/>'
for a, b in [("lrq/quiz.css", "chq/quiz.css"), ("lrq/quiz-", "chq/quiz-"), ("window.LRQ", "window.CHQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICON)]:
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
