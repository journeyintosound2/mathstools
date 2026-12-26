#!/usr/bin/env python3
"""Build the four Fractions and Decimals student quizzes and the banks of the two worksheet creators (Stage 4, MA4-FRC-C-01).

    python3 tools/fractions-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . comparing-fractions-and-decimals operating-with-fractions-and-decimals     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

The teaching tools Which Is Bigger?, How Many Fit?, Adding and Subtracting Fractions (Mixed numbers, From a whole) and Decimal Zoom Rounding
(Exact or about?) give the numbers, the words and the model beside the question: engines.py cuts them from their tool-shell sources (and
tools/relate). A fix in a tool reaches the quizzes and the worksheets the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), and the form (a choice and its reason) is the
non-linear family's: this file reads them and changes the few lines in PATCH, each checked. What is new here is in parts/: pictures of
fractions (p1), a fraction in its own boxes and answers that are made: shade, place, order, drag (p2), the questions (q_*), the papers and
the words (z_*). The calculator is there from Medium, and only where a question asks for more than it can do in one press.

Each page loads frq/quiz-<scope>.js (cm, mn, md, mix) and the shared frq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_cfd_core.js and _ofd_core.js.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, HERE)
from engines import engines
LQ = os.path.join(ROOT, "tools", "linear-quiz")
NQ = os.path.join(ROOT, "tools", "nonlinear-quiz")
FQ = os.path.join(ROOT, "tools", "functions-quiz")
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
OUT = os.environ.get("FRQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "number", "fractions-and-decimals")
ENGD = os.path.join(OUT, "frq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const WB = ENG.wb, HM = ENG.hm, MXE = ENG.mx, EOE = ENG.eo;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__FRQ_DEBUG__"),
    # a full stop or a question mark after a fraction never starts the next line
    ("const NB = t => NB0(String(t))", "const NB = t => glueP(NB0(String(t)))"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation."')],
  "c4_items.js": [("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});"), ("start:o.start || null,", "start:o.start || null, land:o.land || null, help:o.help || null, pic2:o.pic2 || null,")],
  "c6_paper.js": [('+ "|" + (it.key || "");', '+ "|" + (it.key || "") + "|" + (it.steps[0].mode ? JSON.stringify([it.steps[0].L, it.steps[0].X, it.steps[0].d, it.steps[0].sol]) : (it.steps[0].tpl || "") + (it.steps[0].rows || []).map(r => r.lab || r.h).join("/")) + "|" + (it.pic || "").length;'), ("window.__LRQ_DEBUG__", "window.__FRQ_DEBUG__"),
    # Mixed: not two of a kind, and not the same sort of question from two papers
    ("const used = new Set(items.map(x => x.cat)); let got = null;", "const cats = new Set(items.map(x => x.cat)), dup = x => cats.has(x.cat) || !!x.key && items.some(y => y.key === x.key); let got = null;"),
    ("if(!got || (used.has(got.cat) && !used.has(it.cat))) got", "if(!got || (dup(got) && !dup(it))) got"), ("if(!used.has(it.cat)) break;", "if(!dup(it)) break;"),
    ('k === "mx" ? PLANS_Q.mx[level].slice() : ', "")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', 'const DROPS = new Set(["live", "try", "vote", "tem"]);'),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */\n  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
    ("  if(it.settled) E.ST.forEach(s => { if(s.ask", '  if(!it.settled && it.help) it.help.forEach(id => { const s = E.ST.find(z => z.id === id); if(s && s.ask) S.votes[id] = s.ask.ok; });\n  if(it.settled || it.stop === "last") E.ST.forEach(s => { if(s.ask'),
    ('replace(/^(Yes|Right)[:.]\\s*(.)/', 'replace(/^(Yes|Right)(?:, that is right)?[:.]\\s*(.)/'),
    ("const startIdx = it => it && it.start && E && E.IDX[it.start] != null ? E.IDX[it.start] : 1;", "const atIx = id => E && Number.isInteger(E.IDX[id]) ? E.IDX[id] : null;      // a step that was left out has no whole number\nconst startIdx = it => it && it.start && atIx(it.start) || 1;"),
    ("const i = E.IDX[MQ.stop]; return i == null", "const i = atIx(MQ.stop); return i == null"),
    # another one (stop:"last") plays to its end: every step of it is there before the check
    ("const hasHelp = it => { const i = E && E.IDX[it.stop]; return i != null && i > startIdx(it); };", 'const hasHelp = it => { if(E && it.stop === "last") return lastStepM() > startIdx(it); const i = atIx(it.stop); return i != null && i > startIdx(it); };'),
    ("i >= lim && !MQ.settled && lastStepM() > 1", 'i >= lim && !MQ.settled && MQ.stop !== "last" && lastStepM() > 1'),
    ("const locked = k >= lim && !MQ.settled && !MS.tw;", 'const locked = k >= lim && !MQ.settled && !MS.tw && MQ.stop !== "last";'),
  ],
  "c8_marking.js": [
    ("s.fields.map((f, i) => markNum(f, s.vals[i]))", "s.fields.map((f, i) => markF(f, s.vals[i]))"),
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "bd") return markBd(it, s);\n  if(false){\n'),
    ('  if(s.t === "num"){\n    const n = s.fields.length;', '  if(s.t === "num" && s.chk) return markMake(it, s);\n  if(s.t === "num"){\n    const n = s.fields.length;'),
  ],
  "c9_card.js": [
    ("  const it = cur(); if(!it) return;\n  loadModel(it);\n", "  const it = cur(); if(!it) return;\n  Calc.sync(it); loadModel(it);\n"),
    ('(it.calc && !isDone(s) && Calc.allowed ? `<button class="calcInline"', '(it.calc && !isDone(s) && Calc.atLevel() ? `<button class="calcInline"'),
    ("  const box = i => { const f = s.t", '  const box = i => { if(s.t === "num" && s.fields[i].fr) return frBox(s, i, lock, s.marks && s.marks[i] != null ? (s.marks[i] ? " right" : " wrong") : "") + (s.fields[i].unit ? `<span class="unitS">${s.fields[i].unit}</span>` : ""); const f = s.t'),
    ('const nf = s.fields.some(f => f.frac) && !lock;', 'const nf = false, tf = s.fields.some(f => f.fr) && !lock;'),
    ('function focusAnswer(){ const el = $("qCard").querySelector("input[data-v]:not([readonly])");', 'function focusAnswer(){ const el = $("qCard").querySelector("input:not([readonly])");'),
    ('  lastInput = card.querySelector("input[data-v]:not([readonly])");', '  lastInput = card.querySelector("input:not([readonly])");'),
    ('const allI = [...card.querySelectorAll("input[data-v]:not([readonly])")], ne = allI.slice(allI.indexOf(inp) + 1).find(x => empty(s.vals[+x.dataset.v]));\n      if(ne){ ne.focus(); return; } check();', 'nextBox(card, s, inp);'),
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .8 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "form") return formHTML(it, s);\n  if(s.t === "bd") return bdHTML(it, s);\n'),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(s.t === "bd" && !isDone(s)) bindBd(s);\n  bindFr(card, it, s);\n'),
    # once it is settled, the picture may show the answer on it
    ('<div class="qPic">${it.pic}</div>', '<div class="qPic">${it.settled && it.pic2 || it.pic}</div>'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "bd" ? " isPlot" : ""}${s.t === "bd" ? " isBd m-" + s.mode : ""}${s.t === "form" ? " isForm" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    # after a wrong answer the model stops on the step that has the answer, not on the extra ones after it
    ("function settle(it, ok){\n", '/* a message that the explanation says again is said once */\nfunction once(t, w){ if(!t || t === w || !t.endsWith(w)) return t || w; const m = t.slice(0, -w.length).trim().replace(/\\.$/, ""); return m && w.includes(m) ? w : t; }\nconst EXTRA = new Set(["same", "ball", "also", "circ", "lone", "less", "gal", "lesson", "lim"]);\nfunction landM(it){ const n = lastStepM(); if(it.land && atIx(it.land)) return atIx(it.land); let i = n; while(i > 0 && EXTRA.has(E.ST[i].id)) i--; const j = E.ST.findIndex(s => s.id === it.stop); return i ? Math.max(i, j) : n; }\nfunction settle(it, ok){\n'),
    ("  if(it.after){ MS.step = lastStepM(); MS.pr = 1; }", "  if(it.after){ MS.step = landM(it); MS.pr = 1; }"),
    ("  else { MS.step = lastStepM(); MS.pr = reduceMotion", "  else { MS.step = landM(it); MS.pr = reduceMotion"),
    ('  setPrompt(`<b>Not quite.</b> ${NB(s.fixText || s.why())}`, "bad");', '  setPrompt(`<b>Not quite.</b> ${NB(once(s.fixText, s.why()))}`, "bad");'),
  ],
  "c10_end.js": [
    ("mmt.linearQuiz.calc", "mmt.fractionsQuiz.calc"), ("window.__LRQ__ = {", "window.__FRQ__ = {"), ('topic:"algebra"', 'topic:"number"'), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "FX, markF, bdH, lineB, barB, rectB, lineSpots, "),
    # the calculator: from Medium, and only on the questions that allow it
    ("  let open = false, pos = null;\n", "  let open = false, pos = null, may = false;\n"),
    ("  function toggle(on, quiet){\n    if(!allowed) return;\n", "  /* is there a calculator at this level, and on this question? */\n  const atLevel = () => allowed && !!Q.levelKey && !lowL(Q.levelKey);\n  function sync(it){ const L = atLevel() && Q.items.some(z => z.calc), b = $(\"calcBtn\"); may = L && !!it.calc; b.hidden = !L; b.classList.toggle(\"off\", !may); b.setAttribute(\"aria-disabled\", String(!may)); b.title = may ? \"Calculator on or off (C)\" : \"No calculator for this one\"; if(open && !may) toggle(false, true); }\n  function toggle(on, quiet){\n    if(!allowed) return; if(!may && (on == null ? !open : on)){ const z = cur(); if(atLevel() && z && z.steps[0].first === null) setPrompt(\"No calculator for this one. Think about the parts.\", \"warn\"); return; }\n"),
    ('    if(saved === "1") toggle(true, true);\n', '    void saved; $("calcBtn").hidden = true;\n'),
    ("  return { build, toggle, paint, allowed,", "  return { build, toggle, paint, allowed, sync, atLevel,"),
    ('"calc:" + (!Calc.allowed ? "off"', '"calc:" + (!Calc.allowed || lowL(Q.levelKey) ? "off"'),
    ("    const set = (inp, val) => { inp.value = val; s.vals[+inp.dataset.v] = val;", "    const set = (inp, val) => { if(inp.dataset.fr != null){ const A = [...$(\"qCard\").querySelectorAll(`[data-fr=\"${inp.dataset.fr}\"]`)]; inp = lastInput = A[0]; A.forEach(e => { e.value = \"\"; }); } inp.value = val; if(inp.dataset.fr != null){ s.vals[+inp.dataset.fr] = val; } else s.vals[+inp.dataset.v] = val;"),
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
            f = f.replace(w, '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""')
            for x, y in [
                ('<input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="text"', '${f.fr ? frBox({ fields:s.rows.map(z => z.field), vals:s.vals }, i, lock, m) : `<input class="cell ans ${f.w || ""}${m}" data-v="${i}" inputmode="${f.neg ? "text" : "decimal"}"'),
                ('aria-label="${esc(f.al || plainT(r.lab))}">${f.unit', 'aria-label="${esc(f.al || plainT(r.lab))}">`}${f.unit'),
                ("const short = r => !!(r && r.field) &&", "const short = r => !!(r && r.field && !r.field.fr) &&"),      # fraction boxes are never side by side
                ("r.field ? markNum(r.field, s.vals[i])", "r.field ? markF(r.field, s.vals[i])"),
            ]:
                if f.count(x) != 1: sys.exit(f"build.py: the form has changed: {x[:60]!r}")
                f = f.replace(x, y)
            s += "\n" + f
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    for a, b in PATCH.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s

COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"cm": (["wb"], ["q_cm.js"]), "mn": (["mx"], ["q_mn.js"]), "md": (["hm"], ["q_md.js"]), "mix": (["wb", "hm", "mx", "eo"], ["q_cm.js", "q_mn.js", "q_md.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("FRQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("compare-and-order", "cm", "fractions-and-decimals-compare-and-order", "Fractions and Decimals: Compare and Order", "Compare and Order",
   "Ten questions, Sweet to Spicy: equivalent fractions and simplest form, which fraction or decimal is bigger and why, mixed numbers, and fractions, decimals and percentages on one number line, above and below zero."),
  ("mixed-numbers-and-from-a-whole", "mn", "fractions-and-decimals-mixed-numbers", "Fractions: Mixed Numbers and From a Whole", "Mixed Numbers",
   "Ten questions, Sweet to Spicy: add and subtract mixed numbers, take a fraction from a whole number by cutting one whole or by counting up, and find the mistake in someone else's working."),
  ("multiply-and-divide", "md", "fractions-and-decimals-multiply-and-divide", "Fractions and Decimals: Multiply and Divide", "Multiply and Divide",
   "Ten questions, Sweet to Spicy: more or less than you started with, a product as an area, how many fit, why dividing by a fraction is multiplying by it turned over, estimates and problems."),
  ("mixed", "mix", "fractions-and-decimals-mixed", "Fractions and Decimals: Mixed", "Fractions and Decimals, Mixed",
   "Ten questions mixing comparing, mixed numbers, multiplying and dividing, with exact or about, equations, probability, averages and area joined in, Sweet to Spicy."),
]
only = [s for s in os.environ.get("FRQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "frq/quiz.css"), ("lrq/quiz-", "frq/quiz-"), ("window.LRQ", "window.FRQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<rect x="10" y="9" width="44" height="13" rx="2" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2.4"/><path d="M24.700 9v13M39.300 9v13" stroke="#1d4ed8" stroke-width="2.200"/><rect x="10" y="28" width="44" height="13" rx="2" fill="#fed7aa" stroke="#c2410c" stroke-width="2.4"/><path d="M21 28v13M32 28v13M43 28v13" stroke="#c2410c" stroke-width="2.200"/>')]:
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
