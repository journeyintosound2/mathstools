#!/usr/bin/env python3
"""Build the five Pythagoras student quizzes and the banks of their two worksheet creators (Stage 4, MA4-PYT-C-01).

    python3 tools/pythagoras-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . squares-on-the-sides squares-on-dot-paper     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

Five teaching tools give the model beside the question: How Big Is the Square?, Squares on the Sides, The Missing Square, Is the Corner
Right? and The Short Cut (tools/tool-shell/src/*.html). engines.py cuts them from their sources. A fix in a tool or in tools/relate reaches
the quizzes the next time this runs.

THE CARD, THE MARKING AND THE FRACTION BOXES ARE THE MULTISTAGE PROBABILITY FAMILY'S (tools/probability-a-quiz, which has them from
tools/fractions-quiz and tools/linear-quiz): this file runs that build's own patches and adds the few in MORE, each checked. What is new here
is in parts/: triangles with their squares, dots and sides to tap, the cut-and-move puzzle (p4), the questions (q_*), and the papers (z_*).
pics.js draws the pictures on a card and on paper. extra.css is an older part of the site's quizzes that many families use: this family's own
additions are in more.css.

THE CALCULATOR is the site's MMT-100AU, docked by tools/quiz-frame/calc (MMT_DOCK), from Medium.

Each page loads pyq/quiz-<scope>.js (sa, th, fs, ra, mix) and the shared pyq/quiz.css.  PYQ_ONLY=sa,th builds only those.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.dont_write_bytecode = True
T_ = lambda n: os.path.join(ROOT, "tools", n)
sys.path.insert(0, HERE); sys.path.insert(1, os.path.join(T_("quiz-frame"), "calc"))
from engines import engines
import calc
LQ, NQ, FQ, DQA, FRQ, PAQ = T_("linear-quiz"), T_("nonlinear-quiz"), T_("functions-quiz"), T_("data-quiz"), T_("fractions-quiz"), T_("probability-a-quiz")
OUT = os.environ.get("PYQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space", "squares-on-the-sides")
ENGD = os.path.join(OUT, "pyq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
rf = lambda *p: open(os.path.join(FRQ, *p), encoding="utf-8").read()
ra = lambda *p: open(os.path.join(PAQ, *p), encoding="utf-8").read()

# ---------- the Multistage Probability family's own changes to the parts it shares ----------
_t = ra("build.py"); _a, _b = "# ---------- the fractions family's own changes", "def head():"
if _t.count(_a) != 1 or _t.count(_b) != 1: sys.exit("build.py: tools/probability-a-quiz/build.py has changed: its patches have moved")
_pa = {"os": os, "re": re, "sys": sys, "calc": calc, "HERE": PAQ, "LQ": LQ, "NQ": NQ, "FRQ": FRQ, "rd": ra, "rf": rf}
exec(compile(_t[_t.index(_a):_t.index(_b)], "tools/probability-a-quiz/build.py (patches)", "exec"), _pa)
MORE = {
  "p0_head.js": [("window.PAQ || {}", "window.PYQ || {}"), ('tool:"multistage-probability-mixed-student-quiz", title:"Multistage Probability: Mixed"', 'tool:"pythagoras-mixed-student-quiz", title:"Pythagoras: Mixed"'), ('mastery:"multistage-probability-mixed"', 'mastery:"pythagoras-mixed"'),
                 ('const SETQ = { what:false, tem:false, lev:"mix" };', 'const SETQ = { lev:"mix", what:true, oth:true, cell:true, liv:true, stp:false, sqs:true, ltr:true };')],
  "c2_engine.js": [("const TW = ENG.tw, DR = ENG.dr, AL = ENG.al, SN = ENG.sn, CHX = TW || DR || AL || SN;", "const CHX = ENG.pt;"), ("window.__PAQ_DEBUG__", "window.__PYQ_DEBUG__")],
  # a root: under a root sign that is drawn
  "p1_base.js": [('why:() => L.map(z => z[2]).join(" "), nudge:"Try some numbers', 'why:() => whyN(L.map(z => z[2])), nudge:"Try some numbers'),
                 ('function numW(z, fs){ if(z.k === "t")', 'function numW(z, fs){ if(z.k === "r") return PY.tw("√" + z.t, fs); if(z.k === "t")'),
                 ('function numG(x, y, z, fs, c, halo){\n', 'function numG(x, y, z, fs, c, halo){\n  if(z.k === "r") return PY.tx(x, y, "√" + z.t, fs, c || COLF.ink);\n')],
  "p2_answers.js": [('nT = z => z.k === "t" ? z.t : nmT(z)', 'nT = z => z.k === "t" ? z.t : z.k === "r" ? "√" + z.t : nmT(z)'),
                    ('return `${done ? "" : `<div class="oT">', 'const nmH = nmHR, nmT = nT; return `${done ? "" : `<div class="oT">'),
                    ("/* cards in order: the ones not used yet", 'const nmHR = z => z.k === "t" ? `<span class="oW">${z.t}</span>` : z.k === "r" ? RAD(z.t) : FX.nmH(z);\n/* cards in order: the ones not used yet'),
                    ("return bad(`${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`)", "return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${nmHR(sq[k - 1])} isn’t less than ${nmHR(sq[k])}.`)"),
                    ('${k === 0 ? s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.big ? "smallest" : "largest" : ""}', '${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}'),
                    ("|| `${nmH(z)} is further to the ${v < z.q.v", "|| `${nmHR(z)} is further to the ${v < z.q.v")],
  "c4_items.js": [('view:o.view || "", key:', 'view:o.view || "", askW:o.askW || "", askB:o.askB || "", key:')],
  "c6_paper.js": [("window.__PAQ_DEBUG__", "window.__PYQ_DEBUG__")],
  # Sweet and Mild: the squares are beside the question. Medium and Spicy: they come when a student asks
  "c7_model.js": [('const onRequest = () => Q.levelKey === "medium";', 'const onRequest = () => !lowL(Q.levelKey);'),
                  ("const gated = it => !!(it && it.mq && !it.settled && it.after);", "const gated = it => !!(it && it.mq && !it.settled && (it.after || onRequest() && !it.modelOpen)), canAsk = it => !!(it && it.mq && !it.settled && !it.after && !it.modelOpen);"),
                  ('const figOnly = it => !!(it && it.mq && !it.settled && !it.after && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen)));', "const figOnly = () => false;"),
                  ('const DROPS = new Set(["call", "play", "live", "race", "bid", "day", "days", "score", "set", "open", "do", "enter", "luck", "peek", "win", "even", "try", "vote", "tem"]);', 'const DROPS = new Set(["call", "live"]);'),
                  ('  if(g){ $("board").textContent = "";', '  if(g){ const q = canAsk(it); $("gateP").innerHTML = q ? it.askW || "Stuck? The squares can help." : "Check your answer first. Then the picture shows why."; $("gateBtn").hidden = !q; $("gateBtn").textContent = it.askB || "Show the squares"; $("gateSm").hidden = !q; $("board").textContent = "";'),
                  ('$("mBack").addEventListener("click", modelBack);', '$("mBack").addEventListener("click", modelBack);\n$("gateBtn").addEventListener("click", () => { if(!canAsk(MQ)) return; MQ.modelOpen = MQ.modelUsed = true; hintKey = ""; paint(); });')],
  "c8_marking.js": [],
  "c9_card.js": [('  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;', '  if(it.puz) h += puzEnd(it); else if(it.pic || it.settled && it.pic2) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;'), ('${it.pic ? " withPic" : ""}', '${it.pic || it.puz || it.settled && it.pic2 ? " withPic" : ""}'),
                 ("  const s = it.steps[0], qLen = plainT(it.q || \"\").length;\n", "  const s = it.steps[0], qLen = plainT(it.q || \"\").length;\n  if(puzOpen(it)){ $(\"qCard\").innerHTML = puzCard(it); setPrompt(it.puz.msg || \"\", \"hint\"); bindPuz(); paintModel(); if(fitBoard()) paintModel(); fitPic(); $(\"prevBtn\").disabled = Q.i === 0; $(\"nextBtn\").innerHTML = Q.i === Q.items.length - 1 ? \"Finish →\" : \"Next →\"; $(\"nextBtn\").classList.remove(\"ready\"); return; }\n"),
                 ("if(!it.mq || it.after || figOnly(it) || !E || !hasHelp(it)) return setPrompt(\"\", \"\");", "if(!it.mq || gated(it) || !E || !hasHelp(it)) return setPrompt(\"\", \"\");"),
                 ("  const it = cur(), s = it.steps[0]; if(isDone(s)) return;\n  const res = markStep(it, s);", "  const it = cur(), s = it.steps[0]; if(isDone(s) || puzOpen(it)) return;\n  const res = markStep(it, s);")],
  "c10_end.js": [("window.__PAQ__ = {", "window.__PYQ__ = {"), ("chF, treePk, gridPk, rowPk, spinPk, crowdFor, ", "rowPk, puzOpen, puzPlace, quadOf, "), ('topic:"statistics-probability"', 'topic:"measurement-space"'),
                 ('  if(Q.levelKey === "spicy") return "model:none"; if(!onRequest()) return "model:beside";', '  if(!onRequest()) return "model:beside";')],
}
# what is tapped, and boxes on a picture: that family's own part, without its probability pictures
def tapped():
    s = _pa["part"]("p3_chance.js"); a, b = "/* =====================================================================\n   AN ANSWER THAT IS TAPPED (pk)", "/* a tree that is typed on:"
    if s.count(a) != 1 or s.count(b) != 1: sys.exit("build.py: the part of tools/probability-a-quiz that is tapped has moved")
    s = s[s.index(a):s.index(b)]; out = []
    for ln in s.split("\n"):
        if re.match(r"const (gridPk|treePk|spinPk) = ", ln) or ln == "/* the parts of a spinner to paint */": continue
        out.append(ln)
    s = "\n".join(out)
    for x, y in [("K = [[\"#94a3b8\", \"#fff\"], [COLF.a, COLF.aF], KOK, KBAD][st]", "K = (c.K || [[\"#94a3b8\", \"#fff\"], [COLF.a, COLF.aF], KOK, KBAD])[st]"),
                 ('let h = G.bg, t = "";', 'let h = G.bg + (G.over ? G.over([...sol], done ? 2 : s.mk ? 3 : 1) : ""), t = "";'),
                 ("if(on && k < 0) s.on.push(i);", "if(on && k < 0){ if(s.one) s.on.length = 0; if(s.max && s.on.length >= s.max) return; s.on.push(i); }"),
                 ("if(c && c.nudge) return { nudge:c.nudge };\n  s.mk = s.uniq === false ? null :", "if(c && c.nudge) return { nudge:c.nudge }; if(c && c.invalid) return { invalid:c.invalid };\n  s.mk = s.uniq === false ? s.max ? new Set(s.on) : null :"),
                 ('s.on.length ? `<b>${s.on.length}</b>', 's.say ? s.say : s.on.length ? s.one ? "Tap another one to change it." : `<b>${s.on.length}</b>')]:
        if s.count(x) != 1: sys.exit(f"build.py: p3_chance.js has changed: expected one of {x[:80]!r}, found {s.count(x)}")
        s = s.replace(x, y)
    return s
def part(name):
    if name == "tapped": return tapped()
    if name == "pics.js": return rd("pics.js")
    if os.path.exists(os.path.join(HERE, "parts", name)): return rd("parts", name)
    s = _pa["part"](name)
    for a, b in MORE.get(name, []):
        if s.count(a) != 1: sys.exit(f"build.py: {name} has changed: expected one of {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s
def head():
    s = part("p0_head.js"); return rd("parts", "p0_head.txt") + s[s.index("(() => {"):]

COMMON = ["c1_hook.js", "c2_engine.js", "pics.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "tapped", "p4_sq.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"sa": (["hb"], ["q_sa.js"]), "th": (["ss"], ["q_th.js"]), "fs": (["ms", "sc"], ["q_fs.js"]), "ra": (["cr"], ["q_ra.js"]),
          "mix": (["hb", "ss", "ms", "cr", "sc"], ["q_sa.js", "q_th.js", "q_fs.js", "q_ra.js", "q_mx.js"])}
def bundle(scope):
    eng, mk = SCOPES[scope]
    src = head() + "".join(part(p) for p in COMMON) + "".join(part(p) for p in mk) + "".join(part(p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    msg = "No calculator for this one. Fractions are quicker here."   # the probability quizzes' words
    assert src.count(msg) == 1
    src = src.replace(msg, "No calculator for this one. You can do it without.")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("PYQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(HERE, "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rf("extra.css"), ra("extra.css"), rd("more.css")])
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("squares-areas-and-sides", "sa", "pythagoras-squares-areas-and-sides", "Squares, Areas and Sides", "Squares, Areas and Sides",
   "Ten questions, Sweet to Spicy: find the area of a square, upright or tilted, go back from an area to its side, and see what a square root is."),
  ("the-theorem", "th", "pythagoras-the-theorem", "Pythagoras: The Hypotenuse and the Theorem", "The Hypotenuse and the Theorem",
   "Ten questions, Sweet to Spicy: find the hypotenuse, compare the squares on the three sides, move the pieces, and say what Pythagoras’ theorem says."),
  ("find-a-side", "fs", "pythagoras-find-a-side", "Pythagoras: Find a Side", "Find a Side",
   "Ten questions, Sweet to Spicy: find the missing square first, then its side, exactly and as a decimal, in triangles and in stories."),
  ("right-angled", "ra", "pythagoras-right-angled", "Pythagoras: Right-Angled?", "Right-Angled?",
   "Ten questions, Sweet to Spicy: use three squares to decide whether a corner is a right angle, and find Pythagorean triads."),
  ("mixed", "mix", "pythagoras-mixed", "Pythagoras: Mixed", "Pythagoras",
   "Ten questions from the whole topic, Sweet to Spicy: squares and their sides, the theorem, finding a side, and testing a corner."),
]
only = [s for s in os.environ.get("PYQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<path d="M24 20L40 32L24 32Z" fill="#fff" stroke="#334155" stroke-width="2" stroke-linejoin="round"/><path d="M12 20H24V32H12Z" fill="#bfdbfe" stroke="#1d4ed8" stroke-width="2"/><path d="M24 32H40V48H24Z" fill="#fed7aa" stroke="#c2410c" stroke-width="2"/><path d="M24 20L36 4L52 16L40 32Z" fill="#ddd6fe" stroke="#6d28d9" stroke-width="2" stroke-linejoin="round"/>'
for a, b in [("lrq/quiz.css", "pyq/quiz.css"), ("lrq/quiz-", "pyq/quiz-"), ("window.LRQ", "window.PYQ"),
             ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/><text x="52" y="34" font-size="15" font-weight="800" text-anchor="middle" fill="#db2777">?</text>', ICON),
             ('<p id="gateP">Check your answer first. Then the model from the teaching tool shows why.</p>', '<p id="gateP">Stuck? The squares can help.</p><button class="gateBtn" id="gateBtn" type="button">Show the squares</button><small id="gateSm">Your teacher can see when you use them.</small>')]:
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
