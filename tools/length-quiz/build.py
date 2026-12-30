#!/usr/bin/env python3
"""Build the four Length student quizzes and the length questions that paper shares with them (Stage 4, MA4-LEN-C-01).

    python3 tools/length-quiz/build.py                  (from the repo root, or anywhere)
    node tools/build-links.mjs --page <each page>

Six teaching tools give the model beside the question: Is There a Quicker Way?, How Far From the Middle?, Is It Always 3 and a Bit?, How Many
Turns?, What Fraction of the Way Round? and What Is on the Edge? (tools/tool-shell/src/*.html). engines.py cuts them from their sources. A fix
in a tool or in tools/relate reaches the quizzes the next time this runs.

THE CARD, THE MARKING AND THE BOXES ARE THE MULTISTAGE PROBABILITY FAMILY'S (tools/probability-a-quiz, which has them from
tools/fractions-quiz and tools/linear-quiz): this file runs that build's own patches and adds the few in MORE, each checked. What is new here
is in parts/: shapes and their edges (p4), the questions (q_*), and the papers (z_*). pics.js draws the pictures on a card and on paper, from
the shapes that the tools use (ENG.lk). extra.css is an older part of the site's quizzes that many families use: this family's own additions
are in more.css.

SWEET HAS WHOLE NUMBERS AND NO π, as the tools do (Jeff, 2026-12-30): "3 and a bit", "between 30 and 40", "the crust is 22 cm".

THE CALCULATOR is the site's MMT-100AU, docked by tools/quiz-frame/calc (MMT_DOCK), from Mild (where π has to be worked out), on the
questions that need it.

Each page loads lnq/quiz-<scope>.js (cm, cp, ae, mix) and the shared lnq/quiz.css.  LNQ_ONLY=cm,cp builds only those.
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
OUT = os.environ.get("LNQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "measurement-space", "length")
ENGD = os.path.join(OUT, "lnq")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
rf = lambda *p: open(os.path.join(FRQ, *p), encoding="utf-8").read()
ra = lambda *p: open(os.path.join(PAQ, *p), encoding="utf-8").read()

# ---------- the Multistage Probability family's own changes to the parts it shares ----------
_t = ra("build.py"); _a, _b = "# ---------- the fractions family's own changes", "def head():"
if _t.count(_a) != 1 or _t.count(_b) != 1: sys.exit("build.py: tools/probability-a-quiz/build.py has changed: its patches have moved")
_pa = {"os": os, "re": re, "sys": sys, "calc": calc, "HERE": PAQ, "LQ": LQ, "NQ": NQ, "FRQ": FRQ, "rd": ra, "rf": rf}
exec(compile(_t[_t.index(_a):_t.index(_b)], "tools/probability-a-quiz/build.py (patches)", "exec"), _pa)
MORE = {
  "p0_head.js": [("window.PAQ || {}", "window.LNQ || {}"), ('tool:"multistage-probability-mixed-student-quiz", title:"Multistage Probability: Mixed"', 'tool:"length-mixed-student-quiz", title:"Length: Mixed"'), ('mastery:"multistage-probability-mixed"', 'mastery:"length-mixed"'),
                 ('const SETQ = { what:false, tem:false, lev:"mix" };', 'const SETQ = { lev:"mix", stp:false };')],
  "c2_engine.js": [("const TW = ENG.tw, DR = ENG.dr, AL = ENG.al, SN = ENG.sn, CHX = TW || DR || AL || SN;", "const CHX = ENG.pt;"), ("window.__PAQ_DEBUG__", "window.__LNQ_DEBUG__")],
  "p1_base.js": [('why:() => L.map(z => z[2]).join(" "), nudge:"Try some numbers', 'why:() => whyN(L.map(z => z[2])), nudge:"Try some numbers')],
  "p2_answers.js": [("return bad(`${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`)", "return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`)"),
                    ('aria-label="${esc(nmT(s.L[i]))}${k != null', 'aria-label="${esc(s.L[i].face ? s.L[i].t : nmT(s.L[i]))}${k != null'), ('>${nmH(s.L[i])}</button>`;', '>${s.L[i].face || nmH(s.L[i])}</button>`;'), ('<span class="oC gone">${nmH(z)}</span>', '<span class="oC gone">${z.face || nmH(z)}</span>'),
                    ('{ invalid:"Click every card, the smallest first." }', '{ invalid:`Click every card, the ${s.ends ? s.ends[0] : "smallest"} first.` }'), ('"That is from the largest to the smallest. Turn it round: the smallest goes first."', 's.ends ? `That is from the ${s.ends[1]} to the ${s.ends[0]}. Turn it round.` : "That is from the largest to the smallest. Turn it round: the smallest goes first."'),
                    ('${k === 0 ? s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.big ? "smallest" : "largest" : ""}', '${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}')],
  "c4_items.js": [('view:o.view || "", key:', 'view:o.view || "", askW:o.askW || "", askB:o.askB || "", key:')],
  "c6_paper.js": [("window.__PAQ_DEBUG__", "window.__LNQ_DEBUG__")],
  "c7_model.js": [('const onRequest = () => Q.levelKey === "medium";', 'const onRequest = () => !lowL(Q.levelKey);'),
                  ("const gated = it => !!(it && it.mq && !it.settled && it.after);", "const gated = it => !!(it && it.mq && !it.settled && (it.after || onRequest() && !it.modelOpen)), canAsk = it => !!(it && it.mq && !it.settled && !it.after && !it.modelOpen);"),
                  ('const figOnly = it => !!(it && it.mq && !it.settled && !it.after && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen)));', "const figOnly = () => false;"),
                  ('const DROPS = new Set(["call", "play", "live", "race", "bid", "day", "days", "score", "set", "open", "do", "enter", "luck", "peek", "win", "even", "try", "vote", "tem"]);', 'const DROPS = new Set(["call", "live"]);'),
                  ('  if(g){ $("board").textContent = "";', '  if(g){ const q = canAsk(it); $("gateP").innerHTML = q ? it.askW || "Stuck? The picture can help." : "Check your answer first. Then the picture shows why."; $("gateBtn").hidden = !q; $("gateBtn").textContent = it.askB || "Show the picture"; $("gateSm").hidden = !q; $("board").textContent = "";'),
                  ('$("mBack").addEventListener("click", modelBack);', '$("mBack").addEventListener("click", modelBack);\n$("gateBtn").addEventListener("click", () => { if(!canAsk(MQ)) return; MQ.modelOpen = MQ.modelUsed = true; hintKey = ""; paint(); });')],
  "c8_marking.js": [],
  "c9_card.js": [('s.rows.every(r => plainT(r.h).length <= 16) ? " inl"', '!s.wide && s.rows.every(r => plainT(r.h).length <= 16) ? " inl"'), ('  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;', '  if(it.pic || it.settled && it.pic2) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;'), ('${it.pic ? " withPic" : ""}', '${it.pic || it.settled && it.pic2 ? " withPic" : ""}'),
                 ("if(!it.mq || it.after || figOnly(it) || !E || !hasHelp(it)) return setPrompt(\"\", \"\");", "if(!it.mq || gated(it) || !E || !hasHelp(it)) return setPrompt(\"\", \"\");")],
  "c10_end.js": [("window.__PAQ__ = {", "window.__LNQ__ = {"), ("chF, treePk, gridPk, rowPk, spinPk, crowdFor, ", "rowPk, "), ('topic:"statistics-probability"', 'topic:"measurement-space"'),
                 ('  if(Q.levelKey === "spicy") return "model:none"; if(!onRequest()) return "model:beside";', '  if(!onRequest()) return "model:beside";'),
                 # the calculator is there from Mild: that is where π has to be worked out
                 ('const atLevel = () => D.allowed && !!Q.levelKey && !lowL(Q.levelKey)', 'const atLevel = () => D.allowed && !!Q.levelKey && Q.levelKey !== "sweet"'), ('!Calc.allowed || lowL(Q.levelKey) ? "off"', '!Calc.allowed || Q.levelKey === "sweet" ? "off"'),
                 ("No calculator for this one. Fractions are quicker here.", "No calculator for this one. You can do it without."), ("mmt.probabilityQuiz.calc", "mmt.lengthQuiz.calc")],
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

COMMON = ["c1_hook.js", "c2_engine.js", "pics.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "tapped", "p4_len.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"cm": (["qw"], ["q_cm.js"]), "cp": (["hf", "ib", "ht"], ["q_cp.js"]), "ae": (["wf", "we"], ["q_ae.js"]),
          "mix": (["qw", "hf", "ib", "ht", "wf", "we"], ["q_cm.js", "q_cp.js", "q_ae.js", "q_mx.js"])}
def bundle(scope):
    eng, mk = SCOPES[scope]
    src = head() + "".join(part(p) for p in COMMON) + "".join(part(p) for p in mk) + "".join(part(p) for p in TAIL)
    assert src.count("/*@ENGINES@*/") == 1
    names = re.findall(r"^(?:function|const|let) ([A-Za-z_$][\w$]*)", src, re.M); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"build.py: {scope}: two things called {twice}")
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + engines(eng))

# ---------- the worksheets: their banks, then their pages ----------
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("LNQ_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(T_("pythagoras-quiz"), "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rf("extra.css"), ra("extra.css"), rd("more.css")])
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("cuts-and-methods", "cm", "length-cuts-and-methods", "Length: Cuts and Methods", "Cuts and Methods",
   "Ten questions, Sweet to Spicy: find a perimeter from as few lengths as you can, say what a cut does to the edge, and compare two ways to do it."),
  ("circles-and-pi", "cp", "length-circles-and-pi", "Length: Circles and π", "Circles and π",
   "Ten questions, Sweet to Spicy: the parts of a circle, how many times its width it is round, turns of a wheel, and going back from round to across."),
  ("arcs-and-edges", "ae", "length-arcs-and-edges", "Length: Arcs and Edges", "Arcs and Edges",
   "Ten questions, Sweet to Spicy: find what fraction of the way round an arc is, and walk round the edge of sectors, joined shapes and running tracks."),
  ("mixed", "mix", "length-mixed", "Length: Mixed", "Length",
   "Ten questions from the whole topic, Sweet to Spicy: perimeters, circles, arcs, and shapes that are joined or cut."),
]
only = [s for s in os.environ.get("LNQ_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<path d="M12 40V24A16 16 0 0 1 44 24V40Z" fill="#fff7ed"/><path d="M12 24H44" stroke="#94a3b8" stroke-width="2" stroke-dasharray="3 3"/><path d="M12 24V40H44V24" fill="none" stroke="#b45309" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 24A16 16 0 0 1 44 24" fill="none" stroke="#6d28d9" stroke-width="3.4" stroke-linecap="round"/>'
for a, b in [("lrq/quiz.css", "lnq/quiz.css"), ("lrq/quiz-", "lnq/quiz-"), ("window.LRQ", "window.LNQ"),
             ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/><text x="52" y="34" font-size="15" font-weight="800" text-anchor="middle" fill="#db2777">?</text>', ICON),
             ('<p id="gateP">Check your answer first. Then the model from the teaching tool shows why.</p>', '<p id="gateP">Stuck? The picture can help.</p><button class="gateBtn" id="gateBtn" type="button">Show the picture</button><small id="gateSm">Your teacher can see when you use them.</small>')]:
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
