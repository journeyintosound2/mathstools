#!/usr/bin/env python3
"""Build the five Non-linear Path student quizzes and the banks of the two worksheet creators (Stage 5 Path, MA5-NLI-P-01).

    python3 tools/nonlinear-path-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . parabolas-from-equations
    python3 tools/worksheet-frame/rebuild.py . circles-and-other-curves        (FROM THE REPO ROOT, one at a time)
    node tools/build-links.mjs --page <each page>

The teaching tools Read It, Sketch It and Does It Fit? give the numbers, the stories and the model beside the question: engines.py cuts them
from their tool-shell sources (and tools/relate). A fix in a tool reaches the quizzes and the worksheets the next time this runs.

THE CARD, THE MARKING AND THE PAGE ARE THE LINEAR FAMILY'S (tools/linear-quiz/parts), the form (a choice and its reason) is the non-linear
family's, the grid with something to move on it is the functions family's, and the pictures on a grid are the Linear Path family's: this file
reads them and changes the few lines in PATCH, each checked. What is new here is in parts/: curves on a grid (p1), the new kinds of answer
(p2: a parabola to sketch, a circle to drag, a power to draw from three points, the equation of any curve, and a line and a curve that meet:
how many times first, then where), the questions (q_*), the papers and the words (z_*).

Each page loads nlq/quiz-<scope>.js (sk, cc, mt, eh, mix) and the shared nlq/quiz.css. The worksheet banks are
tools/worksheet-frame/src/_spa_core.js and _coc_core.js.
Environment: NLP_OUT (another folder), NLP_ONLY (sk,cc …), NLP_NOWS (leave the worksheets alone).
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
OUT = os.environ.get("NLP_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "algebra", "non-linear-path")
ENGD = os.path.join(OUT, "nlq")
LPQ = os.path.join(ROOT, "tools", "linear-path-quiz")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()

PATCH = {
  "c1_hook.js": [],
  "c2_engine.js": [
    ("const SS = ENG.ss, OT = ENG.ot, WT = ENG.wt;", "const RS = ENG.rs, DF = ENG.df;"),
    ("const { miniGraph, cardGraph } = SS || OT || WT;\n", ""),
    ('const inX = L => SS ? SS.eqH(L) : "";\n', ""),
    ("S.set.tab = mq.tab; Object.assign(S.set, o.set || {});", "S.set.tab = mq.tab; Object.assign(S.set, SETQ, o.set || {});"),
    ("window.__LRQ_DEBUG__", "window.__NLP_DEBUG__"),
  ],
  "c3_inputs.js": [('eqn:"Type an equation, like y = 2x + 1."', 'eqn:"Type an equation, like y = 2x + 1.", pad:"Move something on the grid first."')],
  "c4_items.js": [('after:!!o.after, sideBy', 'after:!!o.after, picB:o.picB || null, sideBy'), ('pic:o.pic || "", steps:[step],', 'pic:o.pic || "", pic2:o.pic2 || null, steps:[step],'), ("Object.assign(S.set, { what:false, form:\"frac\" }, set || {});", "Object.assign(S.set, SETQ, set || {});")],
  "c6_paper.js": [("window.__LRQ_DEBUG__", "window.__NLP_DEBUG__")],
  "c7_model.js": [
    ('const DROPS = new Set(["pred", "spot", "find", "live", "best", "if", "ifs", "what"]);', 'const DROPS = new Set(["pred", "vote", "live", "what", "lift", "try", "sweep", "slide", "ver"]);'),
    ("  const st = E.ST, only =", "  const was = Object.keys(E.IDX).sort((a, b) => E.IDX[a] - E.IDX[b]), st = E.ST, only ="),
    ("st.forEach((s, i) => { E.IDX[s.id] = i; });\n", "st.forEach((s, i) => { E.IDX[s.id] = i; });\n  /* a picture asks “is this before or after step …?”: a step that was left out keeps its place, between the two on each side of it */\n  let at = 0; was.forEach(id => { if(E.IDX[id] != null) at = E.IDX[id]; else E.IDX[id] = at + .5; });\n"),
    ('Object.assign(S.set, { what:false, form:"frac" }, it.set || {});', "Object.assign(S.set, SETQ, it.set || {});"),
    # while the board waits for an answer, the question's own picture has its place
    ('  $("gate").hidden = !g; $("boardCard").classList.toggle("isGated", g);\n', '  $("gate").hidden = !g; $("boardCard").classList.toggle("isGated", g); gatePic(it, g);\n'),
  ],
  "c8_marking.js": [
    ('  if(s.t === "eqn"){\n', '  if(s.t === "form") return markForm(it, s);\n  if(s.t === "pad") return markPad(it, s);\n  if(s.t === "mt") return markMt(it, s);\n  if(s.t === "eqn") return markCurve(it, s);\n  if(false){\n'),
    ("  if(empty(raw)) return { invalid:PARSE_MSG.empty };\n  const r = readNum(raw);", "  if(empty(raw)) return { invalid:PARSE_MSG.empty };\n  if(f.root) return markRoot(f, raw);\n  const r = readNum(raw);"),
    ("    /* two answers in either order */\n", "    /* another full set of answers: the two points taken the other way round */\n    (s.alts || []).forEach(FS => { const r = FS.map((f, i) => markNum(f, s.vals[i])); if(r.filter(z => z.ok).length > res.filter(z => z.ok).length) res = r; });\n    /* two answers in either order */\n"),
    ("    const why = (res.find(r => r.why) || {}).why, half", "    const why = !ok && s.say && s.say(s.vals.map(v => { const z = readNum(v); return z.err ? NaN : z.x; })) || (res.find(r => r.why) || {}).why, half"),
  ],
  "c9_card.js": [
    ('if(s.t !== "mc" || isDone(s)) return;', 'if(s.t !== "mc" && !(s.mc && s.stage === 2) || isDone(s)) return;'),
    # a line and a curve: the number of meetings is marked first, then the points
    ("const it = cur(), s = it.steps[0]; if(isDone(s)) return;\n  const res", "const it = cur(), s = it.steps[0]; if(isDone(s)) return;\n  if(s.t === \"mt\" && s.stage === 1) return mtCount(it, s);\n  const res"),
    ("s.first = res.ok; settle(it, res.ok); if(res.ok) confetti(1);", "s.first = res.ok; const all = res.ok && s.cOk !== false; settle(it, all); if(all) confetti(1);"),
    ('  if(s.first === null){\n    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");', '  if(s.t === "mt" && mtSays(it, s, arrow)) return;\n  if(s.first === null){\n    if(s.nudgeText) return setPrompt(s.nudgeText, "warn");'),
    ('s.first = false; s.last = false; s.skipped = true;', 's.first = false; s.last = false; s.skipped = true; if(s.t === "mt"){ s.stage = 2; if(s.cOk == null) s.cOk = false; }'),
    ("  if(done && s.ansDraw && !s.last) h += s.ansDraw(g, line, through);", "  if(done && s.after) h += s.after(g);\n  if(done && s.ansDraw && !s.last) h += s.ansDraw(g, line, through);"),
    # a picture can have a second state: what it looks like once the question is settled
    ('${it.pic ? " withPic" : ""}', '${picNow(it) ? " withPic" : ""}'),
    ('  if(it.pic) h += `<div class="qPic">${it.pic}</div>`;', '  if(picNow(it) && !(inPanel(it) && it.settled)) h += `<div class="qPic${inPanel(it) ? " toPanel" : ""}">${picNow(it)}</div>`;'),
    ('`<div class="eqLine">${NB(L).replace(', '`<div class="eqLine">${NB(SEGW(L)).replace('),
    ('  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");', '  if(body0) body0.style.zoom = "";\n  if(!side && body0) { body0.classList.remove("side", "tight", "tighter");'),
    ('  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);', '  /* a long form with its explanation: a little smaller, before the page may scroll */\n  if(body0) for(let z = .97; z >= .845 && document.documentElement.scrollHeight - window.innerHeight > 2; z -= .02) body0.style.zoom = z.toFixed(2);\n  document.body.classList.toggle("tall", document.documentElement.scrollHeight - window.innerHeight > 2);'),
    ('  if(s.t === "plot") return plotHTML(s);\n', '  if(s.t === "plot") return plotHTML(s);\n  if(s.t === "pad") return padHTML(s);\n  if(s.t === "mt") return mtHTML(it, s);\n  if(s.t === "form") return formHTML(it, s);\n'),
    ('return `<div class="plotQ${done ? " done" : ""}">${planeSVG(Object.assign({}, s.plane, {', 'return `<div class="plotQ${done ? " done" : ""}">${gridF(Object.assign({}, s.plane, {'),
    ('Use the arrow keys and Enter to place a point." }), `<g id="plotG">', 'Use the arrow keys and Enter to place a point." }), s.lay, `<g id="plotG">'),
    ('<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>', '${eqnKeys(s)}'),
    ('const nf = s.fields.some(f => f.frac) && !lock;', 'const nf = s.fields.some(f => f.frac) && !lock, rk = lock ? "" : numKeys(s);'),
    ('like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "");', 'like ${NW("2/3")} or ${NW("−3/4")}.</div>` : "") + rk;'),
    ("f.frac || f.ans < 0 || f.neg ? 'inputmode=\"text\"'", "f.frac || f.root || f.ans < 0 || f.neg ? 'inputmode=\"text\"'"),
    ('  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n', '  if(s.t === "plot" && !isDone(s)) bindPlot(s);\n  if(s.t === "pad" && !isDone(s)) bindPad(s);\n  if(s.t === "mt" && !isDone(s)) bindMt(it, s);\n  if((s.t === "eqn" || s.t === "num" || s.t === "mt") && !isDone(s)) bindKeys(s);\n'),
    ('${s.gph ? " isGph" : ""}${s.t === "plot" ? " isPlot" : ""}', '${s.gph ? " isGph" : ""}${s.t === "plot" || s.t === "pad" ? " isPlot" : ""}${s.t === "form" ? " isForm" : ""}'),
    ('x.setAttribute("aria-pressed", on); }); }));', 'x.setAttribute("aria-pressed", on); }); if(s.t === "form") card.querySelectorAll("[data-pre]").forEach(e => { const r = s.rows[+e.dataset.pre]; e.innerHTML = r.pre ? r.pre(s.picks) : ""; }); }));'),
    ('inp.addEventListener("input", () => { s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });', 'inp.addEventListener("input", () => { if(s.t === "eqn") tidyEqn(inp, s); s.vals[+inp.dataset.v] = inp.value; inp.classList.remove("right", "wrong"); });'),
  ],
  "c10_end.js": [("counted.forEach(it => it.steps.forEach(s => { const c = s.cat; cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(s.first === true) cats[c][0]++; }));", "counted.forEach(it => it.steps.forEach(s => partsOf(s).forEach(([c, ok]) => { cats[c] = cats[c] || [0, 0]; cats[c][1]++; if(ok) cats[c][0]++; })));"), ("mmt.linearQuiz.calc", "mmt.nonlinearPathQuiz.calc"), ("window.__LRQ__ = {", "window.__NLQ__ = {"), ('eqSay:typeof eqSay === "function" ? eqSay : null, ', "readRoot, sameCv, ")],
}
def cut(path, a, b, n=1):
    f = open(path, encoding="utf-8").read()
    if f.count(a) != 1 or f.count(b) != 1: sys.exit(f"build.py: {os.path.relpath(path, ROOT)} has moved: {a[:40]!r} or {b[:40]!r}")
    return f[f.index(a):f.index(b)]
def swap(s, pairs, what):
    for x, y in pairs:
        if s.count(x) != 1: sys.exit(f"build.py: {what} has changed: expected one of {x[:90]!r}, found {s.count(x)}")
        s = s.replace(x, y)
    return s
def part(name):
    p = os.path.join(HERE, "parts", name)
    if os.path.exists(p):
        s = open(p, encoding="utf-8").read()
        if name == "p1_base.js":                                     # pictures on a grid, roots and the rows of a form: the Linear Path family's, with curves added
            f = os.path.join(LPQ, "parts", "p1_base.js")
            g = cut(f, 'const EQ0 = h =>', "/* the working, as it is written down") + cut(f, "/* ---------- on a grid ----------", "/* the picture now: pic2") + cut(f, "/* ---------- the lines of a form ----------", "/* the tools' boards */") + cut(f, "const cB4 = (al, o)", "const signSay =")
            g = swap(g, [("const segsOf = (z, win) => z.poly", "const segsOf = (z, win) => z.K ? segK(z, win) : z.poly"), ("    else if(z.raw) h += z.raw(g);", "    else if(z.K) h += curveSv(g, win, z);\n    else if(z.raw) h += z.raw(g);"),
                         ("dots = layers.flatMap(z => z.dots || (z.flag ? [z.flag.P] : []));", "dots = layers.flatMap(z => z.dots || []);")], "the Linear Path family's pictures")
            s = s[:s.index("/*@PICTURES@*/")] + g + s[s.index("/*@PICTURES@*/") + len("/*@PICTURES@*/"):]
        if name == "p2_answers.js":
            f = cut(os.path.join(NQ, "parts", "f2_answers.js"), "/* a form. rows:", "/* ---------- a graph to make ----------"); w = '" long" : ""'      # the form: the non-linear family's
            if f.count(w) != 1: sys.exit("build.py: the form's long rows have changed")
            g = cut(os.path.join(FQ, "parts", "g2_answers.js"), "/* ---------- pad ----------", "/* ---------- a graph to slide:")                 # the grid with something to move: the functions family's
            g = swap(g, [("s.btns(s.st)", "s.btns(s.st, s)"), ('<div class="pbR" role', '<div class="pbR${b.hold ? " hold" : ""}" role'),
                         ('return `<g class="mkH" tabindex="0"', 'return `<g class="mkH"${H.show && !H.show(s.st) ? \' style="display:none"\' : ""} tabindex="0"'),                    # a point that isn't placed yet
                         ('e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say);', 'e.style.display = H.show && !H.show(s.st) ? "none" : ""; e.setAttribute("transform", z.tr); e.setAttribute("aria-valuetext", z.say);'),
                         ("(s.hs || []).map((H, i) => { const p = H.at(s.st), o = H.off || [0, 0]; return [", "(s.hs || []).map((H, i) => { if(H.show && !H.show(s.st)) return [1e9, i]; const p = H.at(s.st), o = H.off || [0, 0]; return ["),
                         ('b.addEventListener("click", () => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v)', 'b.addEventListener("click", e => { const [k, v] = b.dataset.pb.split("|"); s.st = s.set ? s.set(cl(s.st), k, v, e.detail === 0)'),
                         ("if(move(dr.i, x + dr.dx, y + dr.dy)) redraw(dr.i);", "if(move(dr.i, x + dr.dx, y + dr.dy)){ dr.mv = true; redraw(dr.i); }"),
                         ("if(!d || !d.tap || !s.tap) return;", "if(!d || !s.tap || d.mv || !d.tap && !(s.pend && s.pend(s.st))) return;"),                                  # a click on a point that is there already can place the next one there too
                         ("const on = s.st[b.k] === v, r = isDone(s) && s.ans && s.ans[b.k] === v &&", "const on = s.st[b.k] != null && String(s.st[b.k]) === v && !b.act, r = isDone(s) && s.ans && !b.act && String(s.ans[b.k]) === v &&"),
                         ('class="cfB${on ? " on" : ""}${isDone(s)', 'class="cfB${on ? " on" : ""}${b.cls ? b.cls(v) : ""}${isDone(s)')], "the moving grid")
            q = os.path.join(LPQ, "parts", "p2_answers.js")                                                                                                              # the keys, and a length with a root in it: the Linear Path family's
            k = cut(q, "const withS =", "/* ---------- the equation of a line, in any form") + cut(q, "const lowT = raw", "const N_ =") + cut(q, "/* ---------- an exact length ----------", "/* ---------- a flag to put where it lands") + cut(q, "const segD =", "const FLW =")
            k = swap(k, [('"√":["square root", "√"] };', '"√":["square root", "√"], "²":["squared", "x²"], "³":["cubed", "x³"], "⁴":["to the power of 4", "x⁴"] };'),
                         ("return { ok:false, why:`${vs(f.root)} is the square of the distance. The distance is its square root.` };", "return { ok:false, why:f.sq || `${vs(f.root)} is the square of the distance. The distance is its square root.` };")], "the Linear Path family's answers")
            s = k + s
            s = f.replace(w, '" long" : !gph && Math.max(...r.opts.map(z => plainT(z[1]).length)) > 11 ? " wide" : ""') + "\n" + g + "\n" + s
        return s
    s = open(os.path.join(LQ, "parts", name), encoding="utf-8").read()
    return swap(s, PATCH.get(name, []), name)

COMMON = ["p0_head.js", "c1_hook.js", "c2_engine.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"sk": (["rs", "df"], ["q_sk.js"]), "cc": (["rs", "df"], ["q_cc.js"]), "mt": (["rs", "df"], ["q_mt.js"]), "eh": (["rs", "df"], ["q_eh.js"]), "mix": (["rs", "df"], ["q_sk.js", "q_cc.js", "q_mt.js", "q_eh.js", "q_mx.js"])}

def bundle(scope):
    eng, mk = SCOPES[scope]
    src = "".join(part(p) for p in COMMON + mk + TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("NLP_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]; fx = open(os.path.join(FQ, "extra.css"), encoding="utf-8").read()
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(PYQ, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, fx, open(os.path.join(LPQ, "extra.css"), encoding="utf-8").read(), rd("extra.css")])
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("sketch-a-parabola", "sk", "nonlinear-path-sketch-a-parabola", "Sketch a Parabola", "Sketch a Parabola",
   "Ten questions on parabolas from their equations, Sweet to Spicy: the intercepts, the axis of symmetry, the vertex three ways, what each form shows, and sketches where students place the points and the curve is drawn through them."),
  ("circles-and-other-curves", "cc", "nonlinear-path-circles-and-curves", "Circles and Other Curves", "Circles and Curves",
   "Ten questions on circles, powers and telling graphs apart, Sweet to Spicy: every point the same distance away, centre and radius, completing the square, odd and even powers, and a possible equation for a graph."),
  ("lines-meet-curves", "mt", "nonlinear-path-lines-meet-curves", "Lines Meet Curves", "Lines Meet Curves",
   "Ten questions on a line and a parabola, a hyperbola or a circle, Sweet to Spicy: how many times do they meet? Then find where, from the graph and with algebra."),
  ("exponentials-and-hyperbolas", "eh", "nonlinear-path-exponentials-and-hyperbolas", "Exponentials and Hyperbolas", "Exponentials, Hyperbolas",
   "Ten questions on exponentials and hyperbolas, Sweet to Spicy: their asymptotes, where they cross the axes, how they have moved, and graphs to draw by dragging."),
  ("mixed", "mix", "nonlinear-path-mixed", "Non-linear Path: Mixed", "Non-linear Path, Mixed",
   "Ten questions mixing parabolas, circles, powers, exponentials, hyperbolas and lines that meet curves, Sweet to Spicy, with some that need two ideas at once."),
]
only = [s for s in os.environ.get("NLP_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
for a, b in [("lrq/quiz.css", "nlq/quiz.css"), ("lrq/quiz-", "nlq/quiz-"), ("window.LRQ", "window.NLQ"), ('<path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/>', '<path d="M8 8C16 52 30 52 38 8" fill="none" stroke="#0f766e" stroke-width="3" stroke-linecap="round"/><circle cx="43" cy="28" r="13" fill="none" stroke="#6d28d9" stroke-width="3"/><path d="M6 40L60 20" fill="none" stroke="#c2410c" stroke-width="2.2" stroke-linecap="round"/>')]:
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
