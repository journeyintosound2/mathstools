#!/usr/bin/env python3
"""Build the student quiz and the worksheet bank Parallel Lines: Slide, Turn, Explain (Stage 4, MA4-ANG-C-01).

    python3 tools/parallel-lines-quiz/build.py              (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . parallel-lines-slide-turn-explain        (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tool is Slide It or Turn It? Angles on Parallel Lines (interactive-tools/stage-4/measurement-space/angles-parallel-lines/). It proves
each relationship by a move: slide an angle along the transversal, give it a half-turn about the middle, or slide it beside its partner
to make a straight line. It is an older page with its own drawing code, so the quiz draws the figure itself, with the tool's moves, words
and colours (parts/m1_lines.js), and gives the student the tracing to move (parts/m2_board.js).

THE CARD, THE MARKING AND THE PAGE are the linear family's (tools/linear-quiz/parts) with the lines that the fractions and decimals family
changes (PATCH in tools/fractions-quiz/build.py). The few lines in PATCH2 are this quiz's own, each checked. The small driver that makes a
drawing into a model is tools/see-it-quiz's (mkEng).

The page loads parallel-lines-slide-turn-explain-quiz/quiz.js and quiz.css beside it. PLQ_NOWS=1 leaves the worksheet.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.dont_write_bytecode = True
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ, SIQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("see-it-quiz")
OUT = os.environ.get("PLQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space")
SLUG = "parallel-lines-slide-turn-explain"
rd = lambda *p: open(os.path.join(*p), encoding="utf-8").read()
def swap(name, s, L):
    for a, b in L:
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s
def cut(s, a, b, what):
    """from a up to b (b is not taken)"""
    if s.count(a) != 1: sys.exit(f"build.py: {what} has moved: {a[:60]!r} × {s.count(a)}")
    i = s.index(a); j = s.find(b, i + len(a))
    if j < 0: sys.exit(f"build.py: the end of {what} has moved: {b[:60]!r}")
    return s[i:j]

# ---------- the engine of How Many Fit? (its words and exact numbers), cut by the fractions family's engines.py ----------
import importlib.util
_s = importlib.util.spec_from_file_location("fractions_engines", os.path.join(FRQ, "engines.py")); FE = importlib.util.module_from_spec(_s); _s.loader.exec_module(FE)
# ---------- the fractions family's changes to the linear family's card ----------
_b = rd(FRQ, "build.py")
_g = {"os": os, "re": re, "sys": sys, "HERE": FRQ, "ROOT": ROOT, "LQ": LQ, "NQ": NQ, "rd": lambda *p: rd(FRQ, *p)}
exec(compile(_b[_b.index("PATCH = {"):_b.index("COMMON = [")], "tools/fractions-quiz/build.py", "exec"), _g)

PATCH2 = {
  "c2_engine.js": [("window.__FRQ_DEBUG__", "window.__PLQ_DEBUG__")],
  # the model of another one of the same kind, then this question's own once it is checked
  "c4_items.js": [("mq:o.mq || null, stop:", 'mq:o.mq || null, mq2:o.mq2 || null, view2:o.view2 || "", sig:o.sig || "", stop:')],
  "c6_paper.js": [("window.__FRQ_DEBUG__", "window.__PLQ_DEBUG__"), ('+ "|" + (it.pic || "").length;', '+ "|" + (it.sig || "") + "|" + (it.pic || "").length;'), ("function buildPaper(level){\n", "function buildPaper(level){\n  usedM = [];\n")],
  "c7_model.js": [("  const S = E.S; S.set.tab = it.mq.tab;", "  const mq = it.settled && it.mq2 || it.mq, S = E.S; S.set.tab = mq.tab;"), ("  S.q = it.mq; S.R = E.derive(it.mq);", "  S.q = mq; S.R = E.derive(mq);"),
    ('it && it.mq ? (it.view || "The model") : "The model"', 'it && it.mq ? (it.after && !it.settled ? "The model" : it.settled && it.view2 || it.view || "The model") : "The model"')],
  "c8_marking.js": [("  if(s.t === \"bd\") return markBd(it, s);\n", "  if(s.t === \"bd\") return markBd(it, s);\n  if(s.t === \"an\") return markAn(it, s);\n")],
  "c9_card.js": [('  if(s.t === "bd") return bdHTML(it, s);\n', '  if(s.t === "bd") return bdHTML(it, s);\n  if(s.t === "an") return anHTML(it, s);\n'),
    ('  if(s.t === "bd" && !isDone(s)) bindBd(s);\n', '  if(s.t === "bd" && !isDone(s)) bindBd(s);\n  if(s.t === "an" && !isDone(s)) bindAn(it, s);\n'),
    ('s.t === "plot" || s.t === "bd" ? " isPlot"', 's.t === "plot" || s.t === "bd" || s.t === "an" ? " isPlot"'), ('aria-label="Graph ${L}', 'aria-label="Picture ${L}')],
  # a size may be typed with its degree sign
  "c3_inputs.js": [("|°\\s*[CF]|%|", "|°\\s*[CF]|°|deg|degrees?|%|")],
  "c10_end.js": [('topic:"number"', 'topic:"measurement-space"'), ("mmt.fractionsQuiz.calc", "mmt.parallelLinesQuiz.calc"), ("window.__FRQ__ = {", "window.__PLQ__ = { run:window.__PLQ_DEBUG__ ? c => eval(c) : null,"),
    ("Q.items = buildPaper(k);", 'Q.items = buildPaper(k); if(k === "spicy") Q.items.forEach(z => { if(z.view2) z.after = true; });')],
}
def part(name):
    if name == "p0_tail":  # the small helpers after the first lines of the head
        s = rd(FRQ, "parts", "p0_head.js"); a = "const QUIZ_N = 10;"
        if s.count(a) != 1: sys.exit("build.py: the head of the fractions family has changed")
        return s[s.index(a):]
    if name == "mkEng": return cut(rd(SIQ, "parts", "e_vp.js"), "/* ---------- an engine with the same handles", "ENG.vp = mkEng({", "the model's driver in tools/see-it-quiz")
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return rd(p)
    return swap(name, _g["part"](name), PATCH2.get(name, []))

PARTS = ["p0_head.js", "p0_tail", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "mkEng", "m1_lines.js", "m2_board.js", "q_pl.js",
         "z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
js = "".join(part(p) for p in PARTS); assert js.count("/*@ENGINES@*/") == 1
names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", js, re.M); twice = sorted({n for n in names if names.count(n) > 1})
if twice: sys.exit(f"build.py: two things called {twice}")
js = js.replace("/*@ENGINES@*/", "const ENG = {};\n" + FE.engines(["hm"]))
# ---------- the worksheet: its bank, then its page ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("PLQ_NOWS"):
    exec(compile(rd(HERE, "ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))
# ---------- the quiz ----------
nx = rd(NQ, "extra.css"); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([rd(DQA, "base.css"), rd(DQA, "quiz-extra.css"), rd(PYQ, "extra.css"), rd(LQ, "extra.css"), nx, rd(FQ, "extra.css"), rd(FRQ, "extra.css"), rd(HERE, "extra.css")])
d = os.path.join(OUT, SLUG + "-quiz"); os.makedirs(d, exist_ok=True)
open(os.path.join(d, "quiz.js"), "w", encoding="utf-8").write(js); open(os.path.join(d, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
ICO = '<path d="M22 34L30.500 17A19 19 0 0 1 41 34Z" fill="#bfdbfe" stroke="#2563eb" stroke-width="2.200" stroke-linejoin="round"/><path d="M4 12H60M4 34H60" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/><path d="M14 50L41 -2" stroke="#475569" stroke-width="3" stroke-linecap="round"/>'
h = swap("the page shell", rd(LQ, "shell.html"), [("lrq/quiz.css", f"{SLUG}-quiz/quiz.css"), ("lrq/quiz-@SCOPE@.js", f"{SLUG}-quiz/quiz.js"), ("window.LRQ", "window.PLQ"),
    ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ""),
    ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICO)])
DESC = "Ten questions, Sweet to Spicy, on why angles on parallel lines are equal or add to 180°: move a tracing of an angle onto its partner, slide it, turn it, see when it doesn’t fit, turn a line until two lines are parallel, and give reasons."
h = h.replace("@TITLE@", "Parallel Lines: Slide, Turn, Explain").replace("@SHORT@", "Parallel Lines").replace("@SCOPE@", "pl").replace("@TOOL@", "parallel-lines-moves").replace("@DESC@", DESC).replace("@CSSV@", v(css)).replace("@JSV@", v(js))
assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
left = re.findall(r"@[A-Z]+@", h); assert not left, left
p = os.path.join(OUT, SLUG + ".html"); old = rd(p) if os.path.exists(p) else None
if old and "<!-- mmt-links:quiz -->" in old:
    a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
    h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css))
