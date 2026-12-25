# the two worksheet creators: their banks and their page sources (run by build.py)
WSPRE = """  const $ = id => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
  const CFG = { scope:"mix" };
  const reduceMotion = true;
"""
G0 = rd("parts", "p0_head.js"); SHR = G0[G0.index("/* @SHARED@"):]; SHR = SHR[SHR.index("*/") + 2:]
HK = "  const HOOK = { $:() => null, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => {} };\n"
C2 = part("c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
WCOM = open(os.path.join(LQ, "ws", "common.js"), encoding="utf-8").read()
for a, b in [("eqH(it.steps[0].L)", '""'), ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid, .sen"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
FCOM = open(os.path.join(FQ, "ws", "fcom.js"), encoding="utf-8").read()
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = "\n".join(open(os.path.join(d, "ws", "paper.css"), encoding="utf-8").read() for d in (DQA, LQ, FQ))
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/algebra/logarithms/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "logarithms-meaning-graphs-and-scales": dict(core="lmg", eng=["wp", "at"], makers=["q_wp.js", "q_ge.js"], own="lmg.js", title="Logarithms: Meaning, Graphs and Scales",
   desc="Differentiated A4 worksheets on what a logarithm is (Stage 5, MA5-LOG-P-01, Path): a ruler where every step is times 10, count the steps, index form and logarithmic form, find x, which logarithms have a value, estimate between two whole numbers, swap the table of 2 to the x and plot the logarithm graph, find the base from a point, compare the two graphs, earthquakes, sound and pH scales, spot the mistake and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}what-power/">What Power?</a> and <a href="{A}add-the-steps/">Add the Steps</a>, and their Student Quizzes (<a href="{QU}what-power.html">What Power?</a>, <a href="{QU}graphs-equations-and-scales.html">Graphs, Equations and Scales</a>). Stage 5, <b>MA5-LOG-P-01</b> (Path). A logarithm is a power: how many steps from 1?',
   lv="<b>Sweet</b>: whole-number answers, with the first step there. <b>Mild</b>: numbers below 1, and logarithms that aren’t whole. <b>Medium</b>: part of a step, such as log₈ 4, and fewer marks printed. <b>Spicy</b>: a base below 1, and two ideas at once.",
   space="<b>Faded by level</b>: at Sweet and Mild a ruler or a box for each step; at Medium and Spicy fewer marks are printed, then lines to work on.",
   types="The order is the teaching tools’: what a logarithm is (A to E), estimating (F), then graphs (G, H, I) and scales (J). <b>Swap the table and plot</b> (G) needs a pencil and a ruler: its grid is 5 mm. L is off until ticked.",
   ex="The worked example counts steps on a ruler. With only the graph sections ticked it swaps a table, and with only J it compares two sounds.",
   sets=[("A,B", "Count the steps"), ("C,D", "Both ways, and find x"), ("E,F", "Has it a value? How big?"), ("G,H,I", "Graphs"), ("J", "Scales"), ("", "A bit of everything")]),
 "logarithms-laws-and-equations": dict(core="lle", eng=["wp", "at"], makers=["q_wp.js", "q_lw.js", "q_ge.js"], own="lle.js", title="Logarithms: Laws and Equations",
   desc="Differentiated A4 worksheets on the laws of logarithms and logarithm equations (Stage 5, MA5-LOG-P-01, Path): slide two rulers, make one logarithm, bring a power to the front, work it out without a calculator, pull a logarithm apart, use p and q, results that are always true, true or not true, solve logarithm and exponential equations, take logarithms of both sides, growth and decay, spot the mistake, a paper slide rule to cut out and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{A}add-the-steps/">Add the Steps</a>, and its Student Quizzes (<a href="{QU}laws.html">Laws</a>, <a href="{QU}graphs-equations-and-scales.html">Graphs, Equations and Scales</a>). Stage 5, <b>MA5-LOG-P-01</b> (Path). Adding steps multiplies the numbers.',
   lv="<b>Sweet</b>: one law at a time, with numbers. <b>Mild</b>: a number in front, and one more step to solve. <b>Medium</b>: letters, and negative or fraction answers. <b>Spicy</b>: a base of a, roots, and two ideas at once.",
   space="<b>Faded by level</b>: at Sweet and Mild a box or a line for each step; at Medium and Spicy lines to work on.",
   types="The laws come first (A to H), then equations (I to L). K and L are for a calculator. <b>A paper slide rule</b> (N) is a page to do: you need scissors and a ruler in mm. Print it at 100%. N and O are off until ticked.",
   ex="The worked example slides one ruler along another. With only E to H ticked it pulls a logarithm apart, and with only the equations ticked it solves one.",
   sets=[("A,B,C", "Meet the laws"), ("D,E,F", "Use the laws"), ("G,H", "What is always true?"), ("I,J", "Solve"), ("K,L", "Logarithms of both sides"), ("N", "A paper slide rule"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + W["makers"]); own = WCOM + FCOM + rd("ws", "lcom.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/logarithms-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js,\n"
            f"     and this family's ws/lcom.js and ws/{W['own']}. Change a tool's maths or these files, then re-run build.py and\n"
            f"     tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(W["eng"]) + C2 + mk_ + own)
    body = body.replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {name}: two things called {twice}")
    open(os.path.join(WSRC, f"_{W['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", W["title"]).replace("@DESC@", W["desc"]).replace("@SUBTITLE@", W["sub"]).replace("@LEVELNOTE@", W["lv"])
         .replace("@SPACENOTE@", W["space"]).replace("@TYPENOTE@", W["types"]).replace("@EXNOTE@", W["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes, then lines").replace("Always the frames", "Always the boxes")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + btn(W["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", W["core"], len(body))
