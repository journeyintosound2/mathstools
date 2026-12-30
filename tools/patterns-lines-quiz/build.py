"""Build the five Patterns and Lines student quizzes and the banks of their two worksheet creators (Stage 4 linear relationships, MA4-LIN-C-01).

    python3 tools/patterns-lines-quiz/build.py                  (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . points-and-patterns lines-and-where-they-meet     (FROM THE REPO ROOT)
    node tools/build-links.mjs --page <each page>

Five teaching tools give the model beside the question: What's Between?, What Is Figure 0?, Where Is the 3?, Is There Room for One More? and
Who's in Front? (tools/tool-shell/src/*.html). engines.py cuts them from their sources. A fix in a tool or in tools/relate reaches the quizzes
the next time this runs. The patterns are drawn from interactive-tools/stage-4/algebra/visual-patterns/patterns.js, which every page loads.

THE CARD, THE MARKING AND THE FRACTION BOXES ARE THE MULTISTAGE PROBABILITY FAMILY'S (tools/probability-a-quiz, which has them from
tools/fractions-quiz and tools/linear-quiz): this file runs that build's own patches and adds the few in MORE, each checked. What is new here
is in parts/: an equation typed any way round, a table to fill, a pair to type, things to tap on a pattern, a table, a graph or an equation (p4),
the questions (q_*), and the papers (z_*). pics.js draws the pictures on a card and on paper. This family's own styles are in more.css.

THE CALCULATOR is the site's MMT-100AU, docked by tools/quiz-frame/calc (MMT_DOCK), from Medium.

Each page loads l4q/quiz-<scope>.js (pt, pr, fw, ls, mix) and the shared l4q/quiz.css.  L4Q_ONLY=pt,pr builds only those.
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
OUT = os.environ.get("L4Q_OUT") or os.path.join(ROOT, "online-quizzes", "stage-4", "algebra", "patterns-and-lines")
ENGD = os.path.join(OUT, "l4q")
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
rf = lambda *p: open(os.path.join(FRQ, *p), encoding="utf-8").read()
ra = lambda *p: open(os.path.join(PAQ, *p), encoding="utf-8").read()

# ---------- the Multistage Probability family's own changes to the parts it shares ----------
_t = ra("build.py"); _a, _b = "# ---------- the fractions family's own changes", "def head():"
if _t.count(_a) != 1 or _t.count(_b) != 1: sys.exit("build.py: tools/probability-a-quiz/build.py has changed: its patches have moved")
_pa = {"os": os, "re": re, "sys": sys, "calc": calc, "HERE": PAQ, "LQ": LQ, "NQ": NQ, "FRQ": FRQ, "rd": ra, "rf": rf}
exec(compile(_t[_t.index(_a):_t.index(_b)], "tools/probability-a-quiz/build.py (patches)", "exec"), _pa)
MORE = {
  "p0_head.js": [("window.PAQ || {}", "window.L4Q || {}"), ('tool:"multistage-probability-mixed-student-quiz", title:"Multistage Probability: Mixed"', 'tool:"patterns-and-lines-mixed-student-quiz", title:"Patterns and Lines: Mixed"'), ('mastery:"multistage-probability-mixed"', 'mastery:"patterns-and-lines-mixed"'),
                 ('const SETQ = { what:false, tem:false, lev:"mix" };', 'const SETQ = { lev:"mix", what:true, team:"one", form:"auto", snd:false };')],
  "c2_engine.js": [("t = o.yt ? 26 : 12,", "t = o.yt ? 32 : 12,"), ('Y(y1) - 14, "start", o.yt', 'Y(y1) - 20, "start", o.yt'), ("function planeSVG(o, inner){\n", "function planeSVG(o, inner){\n  if(o.look) return lookSVG(o, inner);\n"), ("l = o.yt || x0 === 0 && !o.cross ?", "l = o.look || o.yt || x0 === 0 && !o.cross ?"), ("b = o.xt ? 38 : y0 === 0 ? 22 : 10;", "b = o.look ? 27 : o.xt ? 38 : y0 === 0 ? 22 : 10;"),
                   ("const TW = ENG.tw, DR = ENG.dr, AL = ENG.al, SN = ENG.sn, CHX = TW || DR || AL || SN;", "const CHX = ENG.pt;"), ("window.__PAQ_DEBUG__", "window.__L4Q_DEBUG__")],
  "p1_base.js": [('why:() => L.map(z => z[2]).join(" "), nudge:"Try some numbers', 'why:() => whyN(L.map(z => z[2])), nudge:"Try some numbers')],
  "p2_answers.js": [("return bad(`${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`)", "return bad(s.whyO ? s.whyO(sq[k - 1], sq[k]) : `${nmH(sq[k - 1])} isn’t less than ${nmH(sq[k])}.`)"),
                    ('${k === 0 ? s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.big ? "smallest" : "largest" : ""}', '${k === 0 ? s.ends ? s.ends[0] : s.big ? "largest" : "smallest" : k === s.L.length - 1 ? s.ends ? s.ends[1] : s.big ? "smallest" : "largest" : ""}')],
  "c4_items.js": [('view:o.view || "", key:', 'view:o.view || "", askW:o.askW || "", askB:o.askB || "", stepS:o.stepS || null, key:')],
  "c6_paper.js": [("window.__PAQ_DEBUG__", "window.__L4Q_DEBUG__")],
  # Sweet and Mild: the picture is beside the question. Medium and Spicy: it comes when a student asks
  "c7_model.js": [('  let tip = ""; try{ tip = E.tipOf(s) || ""; } catch(e){}\n', '  if(it.stepS && it.stepS[s.id]) return it.stepS[s.id];\n  let tip = ""; try{ tip = E.tipOf(s) || ""; } catch(e){}\n'),
                  ('const onRequest = () => Q.levelKey === "medium";', 'const onRequest = () => !lowL(Q.levelKey);'),
                  ("const gated = it => !!(it && it.mq && !it.settled && it.after);", "const gated = it => !!(it && it.mq && !it.settled && (it.after || onRequest() && !it.modelOpen)), canAsk = it => !!(it && it.mq && !it.settled && !it.after && !it.modelOpen);"),
                  ('const figOnly = it => !!(it && it.mq && !it.settled && !it.after && (Q.levelKey === "spicy" || (Q.levelKey === "medium" && !it.modelOpen)));', "const figOnly = () => false;"),
                  ('const DROPS = new Set(["call", "play", "live", "race", "bid", "day", "days", "score", "set", "open", "do", "enter", "luck", "peek", "win", "even", "try", "vote", "tem"]);', 'const DROPS = new Set(["call", "live", "typ"]);'),
                  ('  if(g){ $("board").textContent = "";', '  if(g){ const q = canAsk(it); $("gateP").innerHTML = q ? it.askW || "Stuck? The picture can help." : "Check your answer first. Then the picture shows why."; $("gateBtn").hidden = !q; $("gateBtn").textContent = it.askB || "Show the picture"; $("gateSm").hidden = !q; $("board").textContent = "";'),
                  ('$("mBack").addEventListener("click", modelBack);', '$("mBack").addEventListener("click", modelBack);\n$("gateBtn").addEventListener("click", () => { if(!canAsk(MQ)) return; MQ.modelOpen = MQ.modelUsed = true; hintKey = ""; paint(); });')],
  "c8_marking.js": [('  if(false){\n', '  if(s.t === "eqn") return markEqn(it, s);\n  if(false){\n')],
  "c9_card.js": [('  if(it.pic) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;', '  if(it.pic || it.settled && it.pic2) h += `<div class="qPic">${it.settled && it.pic2 || it.pic}</div>`;'), ('${it.pic ? " withPic" : ""}', '${it.pic || it.settled && it.pic2 ? " withPic" : ""}'),
                 ("if(!it.mq || it.after || figOnly(it) || !E || !hasHelp(it)) return setPrompt(\"\", \"\");", "if(!it.mq || gated(it) || !E || !hasHelp(it)) return setPrompt(\"\", \"\");"),
                 ('`<div class="typeHint">Any way round: ${NW("y = 2x + 1")}, ${NW("y = 1 − x")}. Type a fraction as ${NW("2/3 x")}.</div>`', '`<div class="typeHint">${s.hint || eqHint(s)}</div>`')],
  "c10_end.js": [("window.__PAQ__ = {", "window.__L4Q__ = {"), ("chF, treePk, gridPk, rowPk, spinPk, crowdFor, ", "rowPk, readEq, markEqn, LP, "), ('topic:"statistics-probability"', 'topic:"algebra"'),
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

COMMON = ["c1_hook.js", "c2_engine.js", "pics.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "tapped", "p4_lin.js"]
TAIL = ["z_plans.js", "c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js", "z_names.js", "c10_end.js"]
SCOPES = {"pt": (["bt"], ["q_pt.js"]), "pr": (["fz"], ["q_pr.js"]), "fw": (["w3"], ["q_fw.js"]), "ls": (["rm", "wf"], ["q_ls.js"]),
          "mix": (["bt", "fz", "w3", "rm", "wf"], ["q_pt.js", "q_pr.js", "q_fw.js", "q_ls.js", "q_mx.js"])}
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
if os.path.exists(os.path.join(HERE, "ws", "page.py")) and not os.environ.get("L4Q_NOWS"):
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"))

# ---------- the quizzes ----------
nx = open(os.path.join(NQ, "extra.css"), encoding="utf-8").read(); nx = nx[:nx.index("/* the rules of three towns")]
css = "\n".join([open(p, encoding="utf-8").read() for p in [os.path.join(DQA, "base.css"), os.path.join(DQA, "quiz-extra.css"), os.path.join(T_("pythagoras-quiz"), "extra.css"), os.path.join(LQ, "extra.css")]] + [nx, open(os.path.join(FQ, "extra.css"), encoding="utf-8").read(), rf("extra.css"), ra("extra.css"), rd("more.css")])
css = calc.css(css)
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
PAGES = [
  ("points-on-the-plane", "pt", "patterns-and-lines-points-on-the-plane", "Points on the Plane", "Points on the Plane",
   "Ten questions, Sweet to Spicy: read, plot and place points on the number plane, including points between the lines, and see what the points of a rule share."),
  ("patterns-and-rules", "pr", "patterns-and-lines-patterns-and-rules", "Patterns and Rules", "Patterns and Rules",
   "Ten questions, Sweet to Spicy: what is there in figure 0, what gets added each time, the table, the rule in words and as an equation, and far figures."),
  ("one-relationship-five-ways", "fw", "patterns-and-lines-five-ways", "One Relationship, Five Ways", "One Relationship, Five Ways",
   "Ten questions, Sweet to Spicy: find the start and the step in a number pattern, a table, a set of pairs, a graph and an equation, and go from any one to any other."),
  ("lines-and-solutions", "ls", "patterns-and-lines-lines-and-solutions", "Lines and Solutions", "Lines and Solutions",
   "Ten questions, Sweet to Spicy: is a point on the line, solve an equation from its graph, dots or a line, and where two lines meet."),
  ("mixed", "mix", "patterns-and-lines-mixed", "Patterns and Lines: Mixed", "Patterns and Lines",
   "Ten questions from the whole topic, Sweet to Spicy: points, patterns, tables, equations, graphs, and where two lines meet."),
]
only = [s for s in os.environ.get("L4Q_ONLY", "").split(",") if s]
shell = open(os.path.join(LQ, "shell.html"), encoding="utf-8").read(); JS = {}
ICON = '<path d="M12 6V44H58" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M12 36L54 9" stroke="#15803d" stroke-width="2.6" stroke-linecap="round"/><circle cx="12" cy="36" r="4.2" fill="#2563eb" stroke="#fff" stroke-width="1.4"/><circle cx="26" cy="27" r="4.2" fill="#ea580c" stroke="#fff" stroke-width="1.4"/><circle cx="40" cy="18" r="4.2" fill="#ea580c" stroke="#fff" stroke-width="1.4"/>'
for a, b in [("lrq/quiz.css", "l4q/quiz.css"), ("lrq/quiz-", "l4q/quiz-"), ("window.LRQ", "window.L4Q"),
             ('<path d="M10 5V45H60" fill="none" stroke="#334155" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 40L52 10" fill="none" stroke="#0d9488" stroke-width="3" stroke-linecap="round"/><path d="M24 32H40V19.500" fill="none" stroke="#c2410c" stroke-width="2.4" stroke-linejoin="round"/><text x="52" y="34" font-size="15" font-weight="800" text-anchor="middle" fill="#db2777">?</text>', ICON),
             ('<p id="gateP">Check your answer first. Then the model from the teaching tool shows why.</p>', '<p id="gateP">Stuck? The picture can help.</p><button class="gateBtn" id="gateBtn" type="button">Show the picture</button><small id="gateSm">Your teacher can see when you use it.</small>')]:
    if shell.count(a) != 1: sys.exit(f"build.py: the page shell has changed: {a[:60]!r} × {shell.count(a)}")
    shell = shell.replace(a, b)
a, b = "  <!-- calculator: the site's MMT-100AU, docked -->\n", "\n  </section>"
i = shell.find(a); j = shell.find(b, i)
if i < 0 or j < 0: sys.exit("build.py: the calculator has moved in tools/linear-quiz/shell.html")
old = shell[i:j + len(b)]; nt = re.search(r'<p class="calcNote">(.*?)</p>', old, re.S)
shell = calc.html(shell[:i] + "  <!--@CALC@-->" + shell[j + len(b):], nt.group(1) if nt else "")
VP = open(os.path.join(ROOT, "interactive-tools", "stage-4", "algebra", "visual-patterns", "patterns.js"), encoding="utf-8").read(); a = '  <script>window.L4Q = '
if shell.count(a) != 1: sys.exit("build.py: the page's settings have moved in tools/linear-quiz/shell.html")
shell = shell.replace(a, f'  <script src="../../../../interactive-tools/stage-4/algebra/visual-patterns/patterns.js?v={v(VP)}"></script>\n' + a)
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
