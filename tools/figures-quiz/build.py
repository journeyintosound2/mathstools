#!/usr/bin/env python3
"""Build the four Triangles and Quadrilaterals student quizzes and the banks of the two worksheet creators (Stage 4, MA4-GEO-C-01).

    python3 tools/figures-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . triangles-and-quadrilaterals angles-and-sides-with-reasons     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tools Where Can C Go?, Is a Square a Rectangle? and Must It Be? give the figures, the reasons and the model beside the
question: engines.py cuts them from their tool-shell sources (and tools/relate). A fix in a tool reaches the quizzes and the worksheets
the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), and the form (a choice and its reason) is the
non-linear family's: this file reads them and changes the few lines in PATCH, each checked. What is new here is in parts/: figures on a
card (p1), a size with its reason, parts to click, marks to put on and corners to pull (p2), the questions (q_*), the papers and the words
(z_*). A question that asks for a size and a reason is right only when both are right (Jeff, 27 Dec 2026).

THE CALCULATOR is the site's MMT-100AU (calculator/index.html?embed=1), docked, from Medium, on the questions with several steps.

Each page loads tqq/quiz-<scope>.js (tr, qu, fd, mix) and the shared tqq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_taq_core.js and _asr_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE); sys.dont_write_bytecode = True
from engines import engines
T_ = lambda n: os.path.join(ROOT, "tools", n)
LQ, NQ, FQ, DQA, PYQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("pythagoras-quiz")
OUT = os.environ.get("TQQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space", "triangles-and-quadrilaterals")
ENGD = os.path.join(OUT, "tqq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const WC = ENG.wc, SQE = ENG.sq, MB = ENG.mb;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__TQQ_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation."'), ("°\\s*[CF]|%", "°\\s*[CF]?|degrees?|%")],
  "c4_items.js": [("(m, a, c) => c.toUpperCase()).replace(", "(m, a, c) => upX(c)).replace("), ("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});"), ("start:o.start || null,", "start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null, sig:o.sig || \"\","), ("Object.assign({}, o), stepOf(o.cat, \"cf\"", "Object.assign({ sig:rows.map(z => z[0]).join() }, o), stepOf(o.cat, \"cf\"")],
  "c6_paper.js": [('+ "|" + (it.key || "");', '+ "|" + (it.key || "") + "|" + (it.sig || "") + "|" + (it.pic || "").length;'), ("window.__LRQ_DEBUG__", "window.__TQQ_DEBUG__"),
    # Mixed: not two of a kind, and not the same sort of question from two papers
    ("const used = new Set(items.map(x => x.cat)); let got = null;", "const cats = new Set(items.map(x => x.cat)), dup = x => cats.has(x.cat) || !!x.key && items.some(y => y.key === x.key); let got = null;"),
    ("if(!got || (used.has(got.cat) && !used.has(it.cat))) got", "if(!got || (dup(got) && !dup(it))) got"), ("if(!used.has(it.cat)) break;", "if(!dup(it)) break;"),
    ('k === "mx" ? PLANS_Q.mx[level].slice() : ', "")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', '/* what only makes sense with a class in front of the board: pull it yourself, a guess that is held until later */\nconst DROPS = new Set(["live", "try", "paint", "tick", "full"]), heldS = s => !!(s.ask && s.ask.hold);'),
    ("st.filter(s => !DROPS.has(s.id) || s.id === it.start || s.id === it.stop)", "st.filter(s => !(DROPS.has(s.id) || heldS(s)) || s.id === it.start || s.id === it.stop)"),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */\n  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
    ("  if(it.settled) E.ST.forEach(s => { if(s.ask", '  if(!it.settled && it.help) it.help.forEach(id => { const s = E.ST.find(z => z.id === id); if(s && s.ask) S.votes[id] = s.ask.ok; });\n  if(it.settled || it.stop === "last") E.ST.forEach(s => { if(s.ask'),
    ('replace(/^(Yes|Right)[:.]\\s*(.)/', 'replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/'),
    ("const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;", "const atIx = id => E && Number.isInteger(E.IDX[id]) ? E.IDX[id] : null;      // a step that was left out has no whole number\nconst startIdx = it => it && it.start && atIx(it.start) || 1;"),
    ("const i = E.IDX[MQ.stop]; return i == null", "const i = atIx(MQ.stop); return i == null"),
    ("const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };", 'const hasHelp = it => { if(E && it.stop === "last") return lastStepM() > startIdx(it); const i = atIx(it.stop); return i != null && i > startIdx(it); };'),
    ("(m, a, c) => c.toUpperCase())", "(m, a, c) => upX(c))"),
    ("i >= lim && !MQ.settled && lastStepM() > 1", 'i >= lim && !MQ.settled && MQ.stop !== "last" && lastStepM() > 1'),
    ("const locked = k >= lim && !MQ.settled && !MS.tw;", 'const locked = k >= lim && !MQ.settled && !MS.tw && MQ.stop !== "last";'),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "say") return markSay(it, s);\n  if(s.t === "tap") return markTap(it, s);\n  if(s.t === "mark") return markMk(it, s);\n  if(s.t === "pull" || s.t === "dots") return markPull(it, s);\n  if(false){\n'),
    ('  if(s.t === "num"){\n    const n = s.fields.length;', '  if(s.t === "num" && s.chk) return markMake(it, s);\n  if(s.t === "num"){\n    const n = s.fields.length;'),
  ],
  "c9_card.js": [
    ("  const it = cur(); if(!it) return;\n  loadModel(it);\n", "  const it = cur(); if(!it) return;\n  Calc.sync(it); loadModel(it);\n"),
    ('(it.calc && !isDone(s) && Calc.allowed ? `<button class="calcInline"', '(it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline"'),
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .8 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n  if(s.t === "say") return sayHTML(it, s);\n  if(s.t === "tap") return tapHTML(it, s);\n  if(s.t === "mark") return markHTML(it, s);\n  if(s.t === "pull" || s.t === "dots") return pullHTML(it, s);\n'),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(!isDone(s)){ if(s.t === "say") bindSay(s); if(s.t === "tap") bindTap(s); if(s.t === "mark") bindMark(s); if(s.t === "pull" || s.t === "dots") bindPull(s); }\n'),
    # once it is settled, the picture may show the answer on it
    ('<div class="qPic">${it.pic}</div>', '<div class="qPic">${it.settled && it.pic2 || it.pic}</div>'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${["plot", "tap", "mark", "pull", "dots"].includes(s.t) ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}${s.t === "say" ? " isSay n" + s.L.length : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    # after a wrong answer the model stops on the step that has the answer, not on the extra ones after it
    ("function settle(it, ok){\n", '/* a message that the explanation says again is said once */\nfunction once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\\.$/, ""); return m && w.includes(m) ? w : t; }\nconst EXTRA = new Set(["keep", "same", "turnB", "map", "acu", "most", "fam", "rest", "move", "order", "long"]);\nfunction landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }\nfunction settle(it, ok){\n'),
    ("  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }", "  if(it.after){ MS.step = landM(it); MS.pr = 1; }"),
    ("  else { MS.step = lastStepM(); MS.pr = reduceMotion", "  else { MS.step = landM(it); MS.pr = reduceMotion"),
    ('  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");', '  setPrompt(`<b>Not quite.</b> ${NB(once(s.fixText, s.why()))}`, "bad");'),
  ],
  "c10_end.js": [
    ("mmt.linearQuiz.calc", "mmt.trianglesAndQuadrilateralsQuiz.calc"), ("window.__LRQ__ = {", "window.__TQQ__ = {"), ('topic:"algebra"', 'topic:"measurement-space"'), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "FX, kind3G, kind4G, figD, mkSays, wantM, clueSets:typeof stK === \"function\" ? () => PAIRS.concat(SQE.CQ, POSC.map(c => [c])).map(C => [C, stK(C)]) : null, "),
    # the calculator: from Medium, and only on the questions that allow it
    ("  let open = false, pos = null;\n", "  let open = false, pos = null, may = false;\n"),
    ("  function toggle(on, quiet){\n    if(!allowed) return;\n", "  /* is there a calculator at this level, and on this question? */\n  const atLevel = () => allowed && !!Q.levelKey && !lowL(Q.levelKey);\n  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $(\"calcBtn\"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle(\"off\", !may); b.setAttribute(\"aria-disabled\", String(!may)); b.title = may ? \"Calculator on or off (C)\" : \"No calculator for this one\"; if(open && !may) toggle(false, true); }\n  function toggle(on, quiet){\n    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt(\"No calculator for this one. Look at the marks.\", \"warn\"); return; }\n"),
    ('    if(saved === "1") toggle(true, true);\n', '    void saved; $("calcBtn").hidden = true;\n'),
    ("  return { build, toggle, paint, allowed,", "  return { build, toggle, paint, allowed, sync, atLevel,"),
    ('"calc:" + (!Calc.allowed ? "off"', '"calc:" + (!Calc.allowed || lowL(Q.levelKey) ? "off"'),
  ],
}
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        if name == "p2_answers.js":             # the form comes from the non-linear family
            f = open(os.path.join(NQ, "parts", "f2_answers.js"), encoding="utf-8").read()
            a, b = "/* a form. rows:", "/* ---------- a graph to make ----------"
            if f.count(a) != 1 or f.count(b) != 1: sys.exit("build.py: the form in tools/nonlinear-quiz/parts/f2_answers.js has moved")
            f = f[f.index(a):f.index(b)]; w = '" long" : ""'
            if f.count(w) != 1: sys.exit("build.py: the form's long rows have changed")
            t = "? 18 : 26);"
            if f.count(t) != 1: sys.exit("build.py: where the form's choices go under each other has changed")
            f = f.replace(t, "? 15 : 26);")
            s += "\n" + f.replace(w, '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""')     # long choices side by side: a little smaller on a narrow card
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"tr": (["wc"], ["q_tr.js"]), "qu": (["sq"], ["q_qu.js"]), "fd": (["mb"], ["q_fd.js"]), "mix": (["wc", "sq", "mb"], ["q_tr.js", "q_qu.js", "q_fd.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("TQQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("triangles", "tr", "triangles-and-quadrilaterals-triangles", "Triangles: Marks, Names and Kinds", "Triangles",
   "Ten questions, Sweet to Spicy: read and use the marks on a triangle, name it by its sides and by its angles, say what must be true and what only looks true, and pull a corner to make one."),
  ("quadrilaterals", "qu", "triangles-and-quadrilaterals-quadrilaterals", "Quadrilaterals: Properties and Names", "Quadrilaterals",
   "Ten questions, Sweet to Spicy: name quadrilaterals in order, convex and non-convex, the properties of the special quadrilaterals and their marks, and why a shape can have more than one name."),
  ("find-it-and-say-why", "fd", "triangles-and-quadrilaterals-find-it-and-say-why", "Triangles and Quadrilaterals: Find It and Say Why", "Find It and Say Why",
   "Ten questions, Sweet to Spicy: find unknown angles and sides in triangles and special quadrilaterals, with a reason for every line, finish a proof, and find the line that goes wrong."),
  ("mixed", "mix", "triangles-and-quadrilaterals-mixed", "Triangles and Quadrilaterals: Mixed", "Triangles and Quadrilaterals",
   "Ten questions from the whole topic, Sweet to Spicy: classify triangles and quadrilaterals, find angles and sides with reasons, with perimeter, coordinates, ratios and chance joined in."),
]
only = [s for s in os.environ.get("TQQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "tqq/quiz.css"), ("lrq/quiz-", "tqq/quiz-"), ("window.LRQ", "window.TQQ"), ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>', ''), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M8 40L20 12L32 40z" fill="#ede9fe" stroke="#6d28d9" stroke-width="2.6" stroke-linejoin="round"/><path d="M11 24.500l5 2.200M29 24.500l-5 2.200" stroke="#6d28d9" stroke-width="2.200" stroke-linecap="round"/><path d="M36 38L43 14H59L52 38z" fill="#ccfbf1" stroke="#0f766e" stroke-width="2.6" stroke-linejoin="round"/>')]:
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
