#!/usr/bin/env python3
"""Build the student quiz Multiplying Fractions: The Area Model (Stage 4, MA4-FRC-C-01).

    python3 tools/multiplying-fractions-quiz/build.py              (from the repo root, or anywhere)
    node tools/build-links.mjs --page online-quizzes/stage-4/number/multiplying-fractions.html

The quiz draws the model itself, in the steps, words and colours of the first teaching tool (parts/m1_square.js). How the small pieces
move into bigger parts is that tool's own code (parts/groups.js), kept here when the tool was rebuilt as What Is a Part of a Part?
(2 January 2027). Nothing is cut from the tool now.

THE CARD, THE MARKING AND THE PAGE are the linear family's (tools/linear-quiz/parts) with the lines that the fractions and decimals family
changes (PATCH in tools/fractions-quiz/build.py), and its fractions in boxes and its pictures (p1_base.js, p2_answers.js). The few lines
in PATCH2 are this quiz's own, each checked. The small driver that makes a drawing into a model is tools/see-it-quiz's (mkEng).

The page loads multiplying-fractions-quiz/quiz.js and quiz.css beside it.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.dont_write_bytecode = True
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ, FRQ, SIQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz"), T_("fractions-quiz"), T_("see-it-quiz")
OUT = os.environ.get("MFQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "number")
SLUG = "multiplying-fractions"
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
  "c2_engine.js": [("window.__FRQ_DEBUG__", "window.__MFQ_DEBUG__")],
  # the model of another one of the same kind, then this question's own once it is checked
  "c4_items.js": [("mq:o.mq || null, stop:", 'mq:o.mq || null, mq2:o.mq2 || null, view2:o.view2 || "", sig:o.sig || "", stop:')],
  "c6_paper.js": [("window.__FRQ_DEBUG__", "window.__MFQ_DEBUG__"), ('+ "|" + (it.pic || "").length;', '+ "|" + (it.sig || "") + "|" + (it.pic || "").length;'), ("function buildPaper(level){\n", "function buildPaper(level){\n  usedM = [];\n")],
  "c7_model.js": [("  const S = E.S; S.set.tab = it.mq.tab;", "  const mq = it.settled && it.mq2 || it.mq, S = E.S; S.set.tab = mq.tab;"), ("  S.q = it.mq; S.R = E.derive(it.mq);", "  S.q = mq; S.R = E.derive(mq);"),
    ('it && it.mq ? (it.view || "The model") : "The model"', 'it && it.mq ? (it.after && !it.settled ? "The model" : it.settled && it.view2 || it.view || "The model") : "The model"')],
  "c8_marking.js": [("  if(s.t === \"bd\") return markBd(it, s);\n", "  if(s.t === \"bd\") return markBd(it, s);\n  if(s.t === \"sq\") return markSq(it, s);\n")],
  "c9_card.js": [('  if(s.t === "bd") return bdHTML(it, s);\n', '  if(s.t === "bd") return bdHTML(it, s);\n  if(s.t === "sq") return sqHTML(it, s);\n'),
    ('  if(s.t === "bd" && !isDone(s)) bindBd(s);\n', '  if(s.t === "bd" && !isDone(s)) bindBd(s);\n  if(s.t === "sq" && !isDone(s)) bindSq(it, s);\n'),
    ('s.t === "plot" || s.t === "bd" ? " isPlot"', 's.t === "plot" || s.t === "bd" || s.t === "sq" ? " isPlot"'), ('aria-label="Graph ${L}', 'aria-label="Picture ${L}')],
  "c10_end.js": [("mmt.fractionsQuiz.calc", "mmt.multiplyingFractionsQuiz.calc"), ("window.__FRQ__ = {", "window.__MFQ__ = { run:window.__MFQ_DEBUG__ ? c => eval(c) : null,"),
    ("Q.items = buildPaper(k);", 'Q.items = buildPaper(k); if(k === "spicy") Q.items.forEach(z => { if(z.view2) z.after = true; });')],
}
def part(name):
    if name == "p0_tail":  # the small helpers after the first lines of the head
        s = rd(FRQ, "parts", "p0_head.js"); a = "const QUIZ_N = 10;"
        if s.count(a) != 1: sys.exit("build.py: the head of the fractions family has changed")
        return s[s.index(a):]
    if name == "mkEng": return cut(rd(SIQ, "parts", "e_vp.js"), "/* ---------- an engine with the same handles", "ENG.vp = mkEng({", "the model's driver in tools/see-it-quiz")
    if name == "m1_square.js":
        g = rd(HERE, "parts", "groups.js"); g = g[g.index("  function blockSplit(v){"):]  # the first tool's own code, kept when the tool was rebuilt (2 January 2027)
        for n in ["blockSplit", "targetCell", "sourceCell"]:
            if f"function {n}(" not in g: sys.exit(f"build.py: the tool has lost {n}")
        s = rd(HERE, "parts", name); assert s.count("/*@GROUPS@*/") == 1; return s.replace("/*@GROUPS@*/", g.strip())
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return rd(p)
    return swap(name, _g["part"](name), PATCH2.get(name, []))

PARTS = ["p0_head.js", "p0_tail", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "mkEng", "m1_square.js", "m2_make.js", "q_mf.js",
         "z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
js = "".join(part(p) for p in PARTS); assert js.count("/*@ENGINES@*/") == 1
names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", js, re.M); twice = sorted({n for n in names if names.count(n) > 1})
if twice: sys.exit(f"build.py: two things called {twice}")
js = js.replace("/*@ENGINES@*/", "const ENG = {};\n" + FE.engines(["hm"]))
nx = rd(NQ, "extra.css"); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([rd(DQA, "base.css"), rd(DQA, "quiz-extra.css"), rd(PYQ, "extra.css"), rd(LQ, "extra.css"), nx, rd(FQ, "extra.css"), rd(FRQ, "extra.css"), rd(HERE, "extra.css")])
d = os.path.join(OUT, SLUG + "-quiz"); os.makedirs(d, exist_ok=True)
open(os.path.join(d, "quiz.js"), "w", encoding="utf-8").write(js); open(os.path.join(d, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
ICO = '<rect x="13" y="6" width="38" height="38" fill="#fff"/><rect x="13" y="6" width="25.300" height="38" fill="#dbeafe"/><rect x="13" y="6" width="25.300" height="19" fill="#7fb4fb"/><path d="M25.700 6v38M38.300 6v38M13 25h38" stroke="#2563eb" stroke-width="2.200"/><rect x="13" y="6" width="38" height="38" fill="none" stroke="#1e3a8a" stroke-width="2.600"/>'
h = swap("the page shell", rd(LQ, "shell.html"), [("lrq/quiz.css", f"{SLUG}-quiz/quiz.css"), ("lrq/quiz-@SCOPE@.js", f"{SLUG}-quiz/quiz.js"), ("window.LRQ", "window.MFQ"),
    ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ""),
    ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', ICO)])
DESC = "Ten questions, Sweet to Spicy: shade a part of a part of one whole square, name one piece, count the pieces, and see why the tops and the bottoms are multiplied. Then short ways, missing numbers, and a part of what is left."
h = h.replace("@TITLE@", "Multiplying Fractions: The Area Model").replace("@SHORT@", "Multiplying Fractions").replace("@SCOPE@", "mf").replace("@TOOL@", "multiplying-fractions").replace("@DESC@", DESC).replace("@CSSV@", v(css)).replace("@JSV@", v(js))
assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
left = re.findall(r"@[A-Z]+@", h); assert not left, left
p = os.path.join(OUT, SLUG + ".html"); old = rd(p) if os.path.exists(p) else None
if old and "<!-- mmt-links:quiz -->" in old:
    a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
    h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
open(p, "w", encoding="utf-8").write(h)
print("built quiz.js", len(js), "quiz.css", len(css))
