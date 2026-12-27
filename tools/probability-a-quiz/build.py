#!/usr/bin/env python3
"""Build the five Multistage Probability student quizzes and the banks of their two worksheet creators (Stage 5 Core, MA5-PRO-C-01).

    python3 tools/probability-a-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . multistage-experiments plan-run-and-judge-a-simulation     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

Four teaching tools give the model beside the question: Two Shots, Does It Remember?, At Least One and Stand-In (tools/tool-shell/src/*.html).
engines.py cuts them from their sources. A fix in a tool, in tools/chance or in tools/relate reaches the quizzes the next time this runs.

THE CARD, THE MARKING, THE FORM AND THE FRACTION BOXES ARE THE FRACTIONS AND DECIMALS FAMILY'S (tools/fractions-quiz, which takes them from
tools/linear-quiz): this file reads that build's own patches and adds the few in MORE, each checked. What is new here is in parts/: pictures
of outcomes, trees, bags and crowds, an answer that is tapped and one that is typed on a tree (p3), the questions (q_*), and the papers (z_*).

THE CALCULATOR is the site's MMT-100AU, docked by tools/quiz-frame/calc (MMT_DOCK), from Medium.

Each page loads paq/quiz-<scope>.js (eo, ss, al, sm, mix) and the shared paq/quiz.css.  PAQ_ONLY=eo,ss builds only those.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.dont_write_bytecode = True
T_ = lambda n: os.path.join(ROOT, "tools", n)
sys.path.insert(0, HERE); sys.path.insert(1, os.path.join(T_("quiz-frame"), "calc"))
from engines import engines
import calc
LQ, NQ, FQ, DQA, PYQ, FRQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz")
OUT = os.environ.get("PAQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "statistics-probability", "multistage-probability")
ENGD = os.path.join(OUT, "paq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
rf = lambda *p: open(os.path.join(FRQ, *p), encoding="utf-8").read()

# ---------- the fractions family's own changes to the linear family's parts ----------
_t = rf("build.py"); _a, _b = "PATCH = {\n", "COMMON = ["
if _t.count(_a) != 1 or _t.count(_b) != 1: sys.exit("build.py: tools/fractions-quiz/build.py has changed: PATCH or COMMON has moved")
_ns = {"os": os, "re": re, "sys": sys, "HERE": FRQ, "LQ": LQ, "NQ": NQ, "rd": rf}
exec(compile(_t[_t.index(_a):_t.index(_b)], "tools/fractions-quiz/build.py (patches)", "exec"), _ns)

# the docked calculator, and what this family adds to it: only from Medium, and only on the questions that need it
CALC = r'''/*@DOCK@*/
const Calc = (() => {
  let may = false;
  const D = MMT_DOCK({ key:"mmt.probabilityQuiz.calc", input:() => lastInput, opened:() => { if(Q.levelKey) Q.calcUsed = true; },
    put:(inp, t) => { const it = cur(); if(!it) return false; const s = it.steps[0]; if(inp.dataset.fr != null){ const A = [...$("qCard").querySelectorAll(`[data-fr="${inp.dataset.fr}"]`)]; A.forEach(e => { e.value = ""; }); A[0].value = t; s.vals[+inp.dataset.fr] = t; lastInput = A[0]; } else { inp.value = t; s.vals[+inp.dataset.v] = t; } } });
  const atLevel = () => D.allowed && !!Q.levelKey && !lowL(Q.levelKey), no = () => { const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt("No calculator for this one. Fractions are quicker here.", "warn"); };
  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $("calcBtn"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle("off", !may); b.setAttribute("aria-disabled", String(!may)); b.title = may ? "Calculator on or off (C)" : "No calculator for this one"; if(D.open && !may) D.toggle(false, true); }
  function build(){
    /* the dock's own button and C key wait for these two */
    $("calcBtn").addEventListener("click", e => { if(!may && !D.open){ e.stopImmediatePropagation(); no(); } }, true);
    document.addEventListener("keydown", e => { if((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !may && !D.open && !/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName || "")){ e.stopImmediatePropagation(); no(); } }, true);
    D.build(); if(D.open) D.toggle(false, true); $("calcBtn").hidden = true;
  }
  return { build, toggle:on => { if(on && !may) return no(); D.toggle(on); }, paint:D.paint, allowed:D.allowed, sync, atLevel, keepOnScreen:D.keepOnScreen, get open(){ return D.open; }, get api(){ return D.api; } };
})();
'''
MORE = {
  "p0_head.js": [("window.FRQ || {}", "window.PAQ || {}"), ('tool:"fractions-and-decimals-mixed-student-quiz", title:"Fractions and Decimals: Mixed"', 'tool:"multistage-probability-mixed-student-quiz", title:"Multistage Probability: Mixed"'), ('mastery:"fractions-and-decimals-mixed"', 'mastery:"multistage-probability-mixed"')],
  "c2_engine.js": [("const WB = ENG.wb, HM = ENG.hm, MXE = ENG.mx, EOE = ENG.eo;", "const TW = ENG.tw, DR = ENG.dr, AL = ENG.al, SN = ENG.sn, CHX = TW || DR || AL || SN;"), ("window.__FRQ_DEBUG__", "window.__PAQ_DEBUG__"), ('const plainT = h => String(h).replace(/<[^>]+>/g, "");', 'const plainT = h => String(h).replace(/<span class="fd">/g, "/").replace(/<[^>]+>/g, "");   /* 1/5, not 15 */')],
  "p1_base.js": [("const FX = WB || HM || MXE || EOE;", "const FX = CHX;")],
  "p2_answers.js": [("y:40, w, h:u * s.H, Ht:50 + u * s.H + 8", "y:s.fr ? 54 : 40, w, h:u * s.H, Ht:(s.fr ? 64 : 50) + u * s.H + 8"), ("B.y - 18, fm[1], 19", "B.y - (s.fr ? 27 : 18), fm[1], 19")],
  "c6_paper.js": [("window.__FRQ_DEBUG__", "window.__PAQ_DEBUG__")],
  "c7_model.js": [('const DROPS = new Set(["live", "try", "vote", "tem"]);', 'const DROPS = new Set(["call", "play", "live", "race", "bid", "day", "days", "score", "set", "open", "do", "enter", "luck", "peek", "win", "even", "try", "vote", "tem"]);')],
  "c8_marking.js": [('s.gph ? "Choose a graph first." : "Choose an answer first."', '"Choose an answer first."'), ('  if(s.t === "bd") return markBd(it, s);\n', '  if(s.t === "bd") return markBd(it, s);\n  if(s.t === "pk") return markPk(it, s);\n')],
  "c9_card.js": [
    ('  return s.tpl.split("|").map(L =>', '  if(s.over) return overH(s, box);\n  return s.tpl.split("|").map(L => L.includes("<") ? L : L.replace(/[A-Za-z][A-Za-z ]{2,}/g, m => m.replace(/^(.*?)( *)$/, \'<span class="uw">$1</span>$2\'))).map(L =>'),
    ('aria-label="Graph ${L}', 'aria-label="Choice ${L}'),
    ('  if(s.t === "bd") return bdHTML(it, s);\n', '  if(s.t === "bd") return bdHTML(it, s);\n  if(s.t === "pk") return pkHTML(it, s);\n'),
    ('  if(s.t === "bd" && !isDone(s)) bindBd(s);\n', '  if(s.t === "bd" && !isDone(s)) bindBd(s);\n  if(s.t === "pk" && !isDone(s)) bindPk(s);\n'),
    ('${s.t === "plot" || s.t === "bd" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}', '${s.t === "plot" || s.t === "bd" || s.t === "pk" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : s.t === "pk" ? " isBd m-pk" : s.over ? " isOv" : ""}'),
  ],
  "c10_end.js": [("window.__FRQ__ = {", "window.__PAQ__ = {"), ('topic:"number"', 'topic:"statistics-probability"'), ("FX, markF, bdH, lineB, barB, rectB, lineSpots, ", "FX, markF, bdH, lineB, barB, rectB, lineSpots, chF, treePk, gridPk, rowPk, spinPk, crowdFor, ")],
}
def part(name):
    if os.path.exists(os.path.join(HERE, "parts", name)): return rd("parts", name).replace("stand-in", "stand\u2060-\u2060in") if name != "z_names.js" else rd("parts", name)   # never broken at its hyphen; the names are saved, so they stay plain
    s = _ns["part"](name)
    for a, b in MORE.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    if name == "c10_end.js":
        a, b = "const CALC_KEY = ", "/* =====================================================================\n   SCORES, CERTIFICATE, SAVE"
        i, j = s.find(a), s.find(b); ico = re.search(r"^const CALC_ICO = .*\n", s, re.M)
        if i < 0 or j < i or not ico: sys.exit("build.py: the calculator in tools/linear-quiz/parts/c10_end.js has moved")
        s = s[:i] + ico.group(0) + calc.js(CALC) + "\n" + s[j:]
    if name == "p1_base.js":
        s, n = re.subn(r"^const VIEW = \{.*\};", "const VIEW = {};", s, count=1, flags=re.M)
        if n != 1: sys.exit("build.py: VIEW has moved in tools/fractions-quiz/parts/p1_base.js")
        s, n = re.subn(r"^const wbQ = .*\n", "", s, count=1, flags=re.M)
        if n != 1: sys.exit("build.py: wbQ has moved in tools/fractions-quiz/parts/p1_base.js")
    return s
def head():
    s = part("p0_head.js"); return rd("parts", "p0_head.txt") + s[s.index("(() => {"):]

COMMON = ["c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_chance.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"eo": (["tw", "dr"], ["q_eo.js"]), "ss": (["tw", "dr"], ["q_ss.js"]), "al": (["al"], ["q_al.js"]), "sm": (["sn"], ["q_sm.js"]),
          "mix": (["tw", "dr", "al", "sn"], ["q_eo.js", "q_ss.js", "q_al.js", "q_sm.js", "q_mx.js"])}
def bundle(scope):
    eng, mk = SCOPES[scope]
    src = head() + "".join(part(p) for p in COMMON) + "".join(part(p) for p in mk) + "".join(part(p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("PAQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rf("extra.css"), rd("extra.css")])
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("every-outcome", "eo", "multistage-probability-every-outcome", "Multistage Probability: Every Outcome", "Every Outcome",
   "Ten questions, Sweet to Spicy: list every outcome on a list, a grid or a tree, tap the ones that win, and see what changes when the first counter is kept."),
  ("a-share-of-a-share", "ss", "multistage-probability-a-share-of-a-share", "Multistage Probability: A Share of a Share", "A Share of a Share",
   "Ten questions, Sweet to Spicy: people on a tree, the chance of both and of exactly one, put back or keep, independent and dependent events, and a price that breaks even."),
  ("at-least-one", "al", "multistage-probability-at-least-one", "Multistage Probability: At Least One", "At Least One",
   "Ten questions, Sweet to Spicy: what at least and at most mean, the opposite of an event, who is left, how many goes you need, and at least two of three."),
  ("simulations", "sm", "multistage-probability-simulations", "Multistage Probability: Simulations", "Simulations",
   "Ten questions, Sweet to Spicy: choose a stand-in with the same chance, decide what one go is, read random digits, estimate and predict, and find what is wrong with a plan."),
  ("mixed", "mix", "multistage-probability-mixed", "Multistage Probability: Mixed", "Multistage Probability",
   "Ten questions from the whole topic, Sweet to Spicy: every outcome, trees, at least one, simulations, and chance with area, money and algebra."),
]
only = [s for s in os.environ.get("PAQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<rect x="8" y="8" width="48" height="33" rx="3" fill="#fff" stroke="#334155" stroke-width="2.4"/><path d="M8 24.500h48M32 8v33" stroke="#334155" stroke-width="2"/><rect x="33" y="9" width="22" height="14.500" fill="#bbf7d0"/><path d="M13 16h12M13 33h12M38 33h12" stroke="#94a3b8" stroke-width="2.600" stroke-linecap="round"/><path d="M39 16.500l4 4 8-8.500" fill="none" stroke="#15803d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'
for a, b in [("lrq/quiz.css", "paq/quiz.css"), ("lrq/quiz-", "paq/quiz-"), ("window.LRQ", "window.PAQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICON)]:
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
