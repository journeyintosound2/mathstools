#!/usr/bin/env python3
"""Build the two Circle Proofs student quizzes (Which Theorem?, Circle Proofs) and the bank of the worksheet creator
(Stage 5 Path, MA5-CIR-P-01: both dot points).

    python3 tools/circle-c-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . circle-proofs        (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

It shares the quiz itself with Chords and Angles in Circles (tools/circle-a-quiz/parts/c*.js and lib.py). Where this family
needs something the shared parts don't have (a theorem chosen first, a proof written on the card, a line to tap), the parts
are changed HERE, while building, by the replacements in EDITS: each one must match exactly once, so a change to a shared
part that breaks one stops the build. A change to a shared part means running all three build.py files. New in this folder:
    parts/d1_head.js   what these quizzes are            parts/d4_items.js  the reasons, the hints, the two item makers
    parts/m_wt.js      Which Theorem?                    parts/m_pf.js      Circle Proofs
    parts/d6_plans.js  the papers                        parts/d7_model.js  the model's steps for each kind of question
    parts/d8_own.js    choosing a theorem, filling gaps, writing a proof, tapping a line: the card and the marking
    parts/d10_names.js the words                         extra.css
One engine: ENG.pic = Prove It in Circles: Circle Theorems. Output: circle-proofs/ccq/quiz-<wt|pf>.js + quiz.css.
"""
import hashlib, os, re, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
CA = os.path.join(ROOT, "tools", "circle-a-quiz")
sys.path.insert(0, CA)
from lib import engine, tool_css
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
OUT = os.environ.get("CCQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "circle-proofs")
ENGD = os.path.join(OUT, "ccq")
NEED = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "derive", "TH", "THK", "restsOn", "RS", "CONF", "reasonText", "FIG", "figPts", "turnP", "PRO", "RIDERS", "THEOREMS",
        "canSay", "checkWhy", "missing", "restOf", "DRAW", "HAB", "WH", "WHK", "TRAPS", "FLAW", "flawLines", "LVN", "newZ", "wholeX", "clearFig", "letV", "valOf", "looksTrue", "numRows", "proofQ", "drawQ", "flawQ",
        "MH", "MH2", "NB", "PLN", "lineH", "PARTS", "SG", "onC", "dirV", "add2", "sub2", "mul2", "norm", "dist", "mid", "angB", "unitC", "cr3", "meet", "two", "tanV", "tanPts", "ringF", "rotP", "parseMk", "ANG", "TRI", "PT", "LV", "NUM", "WHY", "rTxt", "listAnd", "cap"]
PATCH = [
  ("    G.wide = W >= 600;\n", "    G.wide = false; G.u = clamp(Math.min(W / 39, H / 18.5), 12.5, 27);\n"),
  ("    const r = { top:0, right:0, bot:0 }; if(G.card) return r;\n", "    return { top:0, right:0, bot:0 };\n"),
  # the last line of an answer is green on the model; a line marked wrong is red
  ("ids.forEach(x => V.layers.push({ mk:w.by[x].mk, cur:x === cur }));", "ids.forEach(x => V.layers.push({ mk:w.by[x].mk, cur:x === cur, grn:!!w.by[x].grn })); if(st.lit) V.layers.push({ mk:st.lit, cur:1 });"),
  # a line that is only being tried is drawn without what it gives
  ("      if(st.d){ draw(R.dseg, \"sc\"); more = R.dp; V.lab += R.dl; }\n", "      if(st.d){ draw(R.dseg, \"sc\"); more = R.dp; V.lab += R.dl; } if(st.lit) V.layers.push({ mk:st.lit, cur:1 });\n"),
]
# drawn beside the board in the tool; the quiz has its own words and cards
STUBS = ("  const sideTry = null, sideHab = null, sideBuild = null, sideDone = null, sideLive = null, sideRead = null, sideLoop = null, sideFix = null;\n"
         "  const ovFor = () => [];\n  const needLive = () => S.live;\n")
# how one step's picture turns into the next one's is in the tool's motion section
_t = open(os.path.join(ROOT, "tools", "tool-shell", "src", "prove-it-in-circles.html"), encoding="utf-8").read()
STUBS += _t[_t.index("  /* a line that is drawn in grows from one end */\n"):_t.index("  function draw(){\n")]
STUBS += _t[_t.index("  const italP = "):_t.index("  const cardFs = ")]
ENGS = {"pic": engine("pic", "prove-it-in-circles.html", NEED, ['HIDE("tip:" + id, NB(tip))', 'HIDE("v:" + m.id, lab)'],
                      upto="  /* ---------------- on top of the board ---------------- */\n", patches=PATCH, stubs=STUBS)}
ENGS["pic"] = ENGS["pic"].replace("HOLD.clear(); }", "HOLD.clear(); qKey++; }")
assert "qKey++" in ENGS["pic"]
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
ca = lambda *p: open(os.path.join(CA, *p), encoding="utf-8").read()
TOOLCSS = tool_css("prove-it-in-circles.html")

def edit(name, pairs):
    s = ca("parts", name)
    for a, b in pairs:
        if s.count(a) != 1: sys.exit(f"build.py: circle-a-quiz/parts/{name}: expected one {a[:90]!r}, found {s.count(a)}")
        s = s.replace(a, b)
    return s
def cut(s, a, b, new):
    i = s.index(a); j = s.index(b, i)
    return s[:i] + new + s[j:]

C1 = ca("parts", "c1_head.js")
HEAD = rd("parts", "d1_head.js") + C1[C1.index("(() => {\n"):].replace(
    'scope:"mix", tool:"circles-chords-and-angles-mixed-student-quiz", title:"Chords and Angles in Circles: Mixed", short:"Mixed", mastery:"circles-chords-and-angles-mixed"',
    'scope:"wt", tool:"circles-which-theorem-student-quiz", title:"Which Theorem?", short:"Which Theorem?", mastery:"circles-which-theorem"')
assert "circles-which-theorem" in HEAD
# ---------- the shared parts, with what this family adds ----------
C4 = ca("parts", "c4_items.js")
C7 = edit("c7_model.js", [
  ("  E.buildSteps(); dropSteps(); patchSteps(it); if(E.reset) E.reset();\n", "  E.buildSteps(); ownSteps(it); if(E.reset) E.reset();\n"),
  ("  E.layoutBoard(); E.renderBoard(); paintTap();\n", "  applyLit(); E.layoutBoard(); E.renderBoard(); paintTap();\n"),
  ("  Object.assign(S, { live:null, go:null, drag:null, tw:null, votes:{} });\n", "  Object.assign(S, { live:null, go:null, drag:null, tw:null, tr:null, bld:null, look:null, tryI:null, votes:{} });\n"),
  ("Stuck? Press <b>Show me</b> for a hint about where to look. Your teacher can see when you use it.", "Stuck? Press <b>Show me</b> for a hint about where to look. Your teacher can see when you use it.\" + litWord() + \""),
  ("Check your answer to see the values and the reasons.</span>`;", "${CFG.scope === \"pf\" ? \"Check your answer to see the proof.\" : \"Check your answer to see the values and the reasons.\"}</span>`;"),
  ('"After you check, the steps are here to look through."', '"After you check, the steps are here to look through." + litWord()'),
])
C7 = cut(C7, "function patchSteps(it){", "/* the step the model opens on", "")
C7 = C7.replace("const HINT_FIG = () =>", "const litWord = () => MQ && MQ.steps[0].litable ? \" Tap a line to see it on the figure.\" : \"\";\nconst HINT_FIG = () =>")
C8 = edit("c8_marking.js", [("function markStep(it, s){\n", "function markStep(it, s){\n  if(OWN[s.t]) return OWN[s.t].mark(it, s);\n"),
  ("rm = s.rows.map((r, i) => r.r ? s.rsel[i] === r.r : null)", "rm = s.rows.map((r, i) => r.r ? s.rsel[i] === r.r || !!vm[i] && (r.alts || []).includes(s.rsel[i]) : null)")])
C9 = edit("c9_card.js", [
  ('classList.remove("side", "tight", "tighter")', 'classList.remove("side", "tight", "tighter", "tightest")'),
  ('for(const c of ["tight", "tighter"])', 'for(const c of ["tight", "tighter", "tightest"])'),
  ("  if(res.nudge){ s.nudges++; setPrompt(res.nudge, \"warn\"); return; }\n", "  if(res.nudge){ s.nudges++; setPrompt(res.nudge, \"warn\"); return; }\n  if(res.stage){ res.stage(); return; }\n"),
  ("function feedback(it){\n", "function feedback(it){\n  if(OWN[it.steps[0].t]) return ownFeedback(it, it.steps[0]);\n"),
  ("function answerHTML(it, s){\n", "function answerHTML(it, s){\n  if(OWN[s.t]) return `<div class=\"ownW\">${OWN[s.t].html(it, s)}</div>`;\n"),
  ("  card.querySelectorAll(\"[data-check]\").forEach(", "  if(OWN[s.t]) OWN[s.t].bind(card, it, s);\n  if(s.litable) bindLit(card, it, s);\n  card.querySelectorAll(\"[data-check]\").forEach("),
  ("    s.first = s.t === \"chain\" ? res.vOK : res.ok;\n", "    s.first = s.t === \"chain\" || OWN[s.t] ? res.vOK : res.ok; if(OWN[s.t]){ s.vfirst = res.vOK; s.rlist = res.rlist || []; }\n"),
  ("function skipStep(s){ if(s.first === null){ ", "function skipStep(s){ if(s.first === null){ if(OWN[s.t]) s.rlist = OWN[s.t].skip(s); "),
  ("${s.t === \"mc\" ? \" isMC\" : \"\"}", "${s.t === \"mc\" ? \" isMC\" : \"\"}${OWN[s.t] ? \" isOwn is-\" + s.t : \"\"}"),
  ("  s.sel = i;\n  $(\"qCard\").querySelectorAll(\".mcOpt\")", "  s.sel = i; if(it.onPick) it.onPick(it, i);\n  $(\"qCard\").querySelectorAll(\".mcOpt\")"),
])
C10 = edit("c10_end.js", [
  ("    if(s.t === \"chain\") s.rows.forEach((r, i) => {", "    if(s.rlist) s.rlist.forEach(([k, ok]) => { rcats[k] = rcats[k] || [0, 0]; rcats[k][1]++; rt++; if(ok){ rcats[k][0]++; rs++; } });\n    if(s.t === \"chain\") s.rows.forEach((r, i) => {"),
  ("${SUB[CFG.scope]} Most questions ask for <b>an answer and the reason for it</b>, and the two are marked separately, so you get two scores.${SUBX(CFG.scope)}", "${SUB[CFG.scope]} ${SUBX(CFG.scope)}"),
  ("mmt.circlesAQuiz.calc", "mmt.circlesCQuiz.calc"),
  ("  const allowed = !/", "  const allowed = CFG.scope !== \"pf\" && !/"),
  ("get MQ(){ return MQ; }", "OWN, setLit, scoresOf:scores, get MQ(){ return MQ; }"),
])
C2 = edit("c2_engine.js", [("    E0.buildSteps();\n", "    E0.buildSteps(); if(o.ready) o.ready();\n")])
COMMON = lambda: HEAD + C2 + ca("parts", "c3_inputs.js") + C4 + rd("parts", "d4_items.js")
MAKERS = {"wt": "m_wt.js", "pf": "m_pf.js"}
def bundle(scope):
    src = COMMON() + rd("parts", MAKERS[scope]) + rd("parts", "d6_plans.js") + ca("parts", "c6_paper.js") + C7 + rd("parts", "d7_model.js") + C8 + rd("parts", "d8_own.js") + C9 + rd("parts", "d10_names.js") + C10
    assert src.count("/*@ENGINES@*/") == 1
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + "".join(ENGS.values()))

# ---------- the worksheet: its bank, then its page ----------
if os.path.exists(os.path.join(HERE, "ws", "proofs.js")):
    exec(compile(rd("ws", "bank.py"), os.path.join(HERE, "ws", "bank.py"), "exec"))

# ---------- the quizzes ----------
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read() + "\n" + TOOLCSS + "\n" + ca("extra.css") + "\n" + rd("extra.css"))
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
JS = {}
for scope in ["wt", "pf"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("which-theorem", "wt", "Which Theorem?",
   "Ten questions with all fifteen circle theorems mixed, Sweet to Spicy: choose the theorem first, then find the angle or the length; none of these, we can't tell; then two steps, three steps and more, with a reason for each, two circles, and a line to draw in. The answer and the reason are marked separately."),
  ("circle-proofs", "pf", "Circle Proofs",
   "Ten questions on proving circle theorems, Sweet to Spicy: what to draw in, which line comes next, fill the gaps in a proof, write a whole proof by choosing each line and its reason, find the flaw in a proof, and which theorems a proof may use. The lines and the reasons are marked separately."),
]
shell = ca("shell.html")
for a, b, n in [('href="caq/quiz.css', 'href="ccq/quiz.css', 1), ('src="caq/quiz-', 'src="ccq/quiz-', 1)]:
    assert shell.count(a) == n, a; shell = shell.replace(a, b)
for slug, scope, title, desc in PAGES:
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", title).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built", ", ".join(f"quiz-{s}.js {len(j)}" for s, j in JS.items()), "quiz.css", len(css), "+", len(PAGES), "pages")
