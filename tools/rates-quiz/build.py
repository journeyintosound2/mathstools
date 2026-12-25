#!/usr/bin/env python3
"""Build the three Rates of Change student quizzes and the bank of the worksheet creator (Stage 5 Path, MA5-RAT-P-02; Mixed also MA5-RAT-P-01).

    python3 tools/rates-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . rates-of-change        (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tool How Is It Changing? gives stories, numbers and the model beside the question: engines.py cuts it from its tool-shell source.

THE CARD, THE MARKING, THE PAGE, THE FORM AND THE MOVING GRID ARE THE DIRECT AND INVERSE VARIATION FAMILY'S (which has them from the
Non-linear Path family): this file runs the first half of tools/variation-quiz/build.py with this folder's own parts/, and changes the names
below. A part that isn't in this folder is read from tools/variation-quiz/parts, so Mixed asks that family's own questions.
What is new here is in parts/: r1 the stories and the pictures (a graph with its steps, a trip with lettered parts, a container that fills),
r2 two kinds of answer (sentences to put in order, and a curve to draw by dragging its ends and its bend), q_* the questions, zr_* the papers and the words.

Each page loads roc/quiz-<scope>.js (hc, dc, mix) and the shared roc/quiz.css. The worksheet's bank is tools/worksheet-frame/src/_roc_core.js.
Environment: ROC_OUT (another folder), ROC_ONLY (hc, dc or mix), ROC_NOWS (leave the worksheet alone).
"""
import os, sys
_me = os.path.abspath(__file__)
VRQ = os.path.join(os.path.dirname(_me), "..", "variation-quiz")
_src = open(os.path.join(VRQ, "build.py"), encoding="utf-8").read(); _cut = '\nCOMMON = ["p0_head.js"'
if _src.count(_cut) != 1: sys.exit("rates-quiz/build.py: the variation family's build.py has changed")
_src = _src[:_src.index(_cut)].replace('os.path.join(os.path.dirname(_me), "..", "nonlinear-path-quiz", "build.py")', 'os.path.join(VRQ, "..", "nonlinear-path-quiz", "build.py")')
exec(compile(_src, os.path.join(VRQ, "build.py"), "exec"))        # HERE is this folder, because __file__ is this file
OUT = os.environ.get("ROC_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "ratios-rates", "rates-of-change")
ENGD = os.path.join(OUT, "roc")
repatch("c2_engine.js", "const SG = ENG.sg, OL = ENG.ol;", "const SG = ENG.sg, OL = ENG.ol, HC = ENG.hc;")
repatch("c2_engine.js", "window.__VRQ_DEBUG__", "window.__ROC_DEBUG__")
repatch("c6_paper.js", "window.__VRQ_DEBUG__", "window.__ROC_DEBUG__")
repatch("c10_end.js", "mmt.variationQuiz.calc", "mmt.ratesQuiz.calc")
repatch("c10_end.js", "window.__VRQ__ = {", "window.__ROC__ = {")
repatch("c3_inputs.js", "|units?|miles?|", "|L|people|units?|miles?|")
repatch("c3_inputs.js", 'pad:"Move something on the grid first."', 'pad:"Drag something on the graph first."')
# a step of the tool that waits for a class to answer can be open from the start
PATCH["c4_items.js"].append(("picB:o.picB || null,", "picB:o.picB || null, open:o.open || null,"))
PATCH["c7_model.js"].append(("  E.buildSteps();\n  if(it.extra)", "  E.buildSteps(); (it.open || []).forEach(id => { const s = E.ST.find(z => z.id === id); if(s && s.ask) S.votes[id] = s.ask.ok; });\n  if(it.extra)"))
# a table that is wider than its card: its cells close up, and then its words get a little smaller
PATCH["c9_card.js"].append(('    if(over()) el.classList.remove("one");\n  });\n}', '    if(over()) el.classList.remove("one");\n  });\n  fitTabs();\n}\nfunction fitTabs(){\n  $("qCard").querySelectorAll("table.tq").forEach(t => {\n    const box = t.closest(".eqLine, .qText, .qPic, .mcOpt") || t.parentElement, C = getComputedStyle(box), over = () => t.offsetWidth > box.clientWidth - parseFloat(C.paddingLeft) - parseFloat(C.paddingRight) + 1;\n    t.classList.remove("slim"); t.style.fontSize = ""; if(!t.offsetWidth || !over()) return;\n    t.classList.add("slim"); let f = parseFloat(getComputedStyle(t).fontSize); const low = Math.max(12.5, f * .78);\n    while(over() && f > low){ f -= .5; t.style.fontSize = f + "px"; }\n  });\n}'))
# sentences to put in order
PATCH["c8_marking.js"].append(('  if(s.t === "form") return markForm(it, s);\n', '  if(s.t === "ord") return markOrd(it, s);\n  if(s.t === "form") return markForm(it, s);\n'))
PATCH["c9_card.js"] += [('  if(s.t === "form") return formHTML(it, s);\n', '  if(s.t === "ord") return ordHTML(it, s);\n  if(s.t === "form") return formHTML(it, s);\n'),
                        ('  if(s.t === "pad" && !isDone(s)) bindPad(s);\n', '  if(s.t === "pad" && !isDone(s)) bindPad(s);\n  if(s.t === "ord" && !isDone(s)) bindOrd(s);\n')]
_part = part
def part(name):
    global HERE
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p): return open(p, encoding="utf-8").read()
    if os.path.exists(os.path.join(VRQ, "parts", name)):
        keep, HERE = HERE, VRQ
        try: return _part(name)
        finally: HERE = keep
    return _part(name)
COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_stories.js", "r1_base.js", "r2_answers.js"]
TAIL = ["z_plans.js", "zr_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "zr_names.js", "c10_end.js"]
SCOPES = {"hc": (["hc"], ["q_hc.js"]), "dc": (["hc"], ["q_dc.js"]), "mix": (["hc", "sg", "ol"], ["q_kd.js", "q_fk.js", "p4_conv.js", "p5_guide.js", "q_cg.js", "q_hc.js", "q_dc.js", "q_rx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    if re.search(r"\(\?<[=!]", "".join(part(p) for p in ["r1_base.js", "r2_answers.js"] + [m for m in mk if m in ("q_hc.js", "q_dc.js", "q_rx.js")])): sys.exit("build.py: no lookbehind (older iPads)")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheet: its bank, then its page ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("ROC_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]; fx = open(os.path.join(FQ, "extra.css"), encoding="utf-8").read()
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, fx] + [open(os.path.join(d, "extra.css"), encoding="utf-8").read() for d in (LPQ, NPQ, VRQ)] + [rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("how-is-it-changing", "hc", "rates-how-is-it-changing", "How Is It Changing?", "How Is It Changing?",
   "Ten questions on rates of change, Sweet to Spicy: is it going up or down, and are the steps getting bigger or smaller? Constant rates with their units, trips with straight and curved parts, and how direct and inverse variation change."),
  ("draw-the-change", "dc", "rates-draw-the-change", "Draw the Change", "Draw the Change",
   "Ten questions on drawing a graph from its words, Sweet to Spicy: plan where it starts, which way it goes and where it is steepest, then drag the curve into place. Stories, trips, containers that fill, and graphs in two or three parts."),
  ("mixed", "mix", "variation-rates-mixed", "Variation and Rates of Change: Mixed", "Variation and Rates, Mixed",
   "Ten questions mixing direct and inverse variation, conversion graphs and rates of change, Sweet to Spicy, with some that need two ideas at once."),
]
only = [s for s in os.environ.get("ROC_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "roc/quiz.css"), ("lrq/quiz-", "roc/quiz-"), ("window.LRQ", "window.ROC"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M12 48C20 22 32 14 54 11" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/><path d="M22 48V25M34 48V37M46 48V43" fill="none" stroke="#c2410c" stroke-width="5"/>')]:
    if shell.count(a) != 1: sys.exit(f"build.py: the page shell has changed: {a[:60]!r} × {shell.count(a)}")
    shell = shell.replace(a, b)
for slug, scope, tool, title, short, desc in PAGES:
    if only and scope not in only: continue
    if not all(os.path.exists(os.path.join(d, "parts", m)) or os.path.exists(os.path.join(VRQ, "parts", m)) for m in SCOPES[scope][1] for d in [HERE]): continue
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
