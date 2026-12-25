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
for a, b in [("eqH(it.steps[0].L)", '""'), ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid, .aG, .lD, .cT"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
FCOM = open(os.path.join(FQ, "ws", "fcom.js"), encoding="utf-8").read()
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = "\n".join(open(os.path.join(d, "ws", "paper.css"), encoding="utf-8").read() for d in (DQA, LQ, FQ))
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/algebra/polynomials/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "polynomials-operations-and-division": dict(core="pod", eng=["an", "wl"], makers=["q_po.js", "q_dv.js"], own="pod.js", title="Polynomials: Operations and Division",
   desc="Differentiated A4 worksheets on polynomials (Stage 5, MA5-POL-P-01, Path): polynomial or not, degree, leading coefficient and constant term, find P(3), add and subtract in columns, multiply in a grid, dividend, divisor, quotient and remainder, divide in a grid or by long division, P(x) = D(x)Q(x) + R(x), find an unknown coefficient, spot the mistake, a dice game and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}any-number-for-ten/">Any Number for Ten</a> and <a href="{A}whats-left-over/">What’s Left Over?</a>, and their Student Quizzes (<a href="{QU}parts-and-operations.html">Parts and Operations</a>, <a href="{QU}division.html">Division</a>). Stage 5, <b>MA5-POL-P-01</b> (Path). A polynomial works like a number, with any number in place of ten.',
   lv="<b>Sweet</b>: degree 2 and positive numbers, with the first step there. <b>Mild</b>: degree 3 and negative numbers. <b>Medium</b>: missing powers, and students label their own grids. <b>Spicy</b>: 2x − 1, degree 4, ½, and two ideas at once.",
   space="<b>Faded by level</b>: at Sweet and Mild a column, a grid or a box for each step; at Medium and Spicy less is labelled, then lines to work on.",
   types="The order is the teaching tools’: what a polynomial is (A, B, C), the operations (D, E), then division, with numbers first (F to I). <b>Long division</b> (H) is off until ticked: use it beside the grid, or in its place. <b>Roll and place</b> (L) is a game for two. L and M are off until ticked.",
   ex="The worked example divides in a grid. With only the first sections ticked it names the parts, and with D or E it multiplies.",
   sets=[("A,B", "What is a polynomial?"), ("C", "Find P(3)"), ("D,E", "Add, take away, multiply"), ("F,G,I", "Divide in a grid"), ("F,H,I", "Long division"), ("J", "Find the missing number"), ("L", "A game for two"), ("", "A bit of everything")]),
 "polynomials-factors-and-graphs": dict(core="pfg", eng=["wl", "cb"], makers=["q_dv.js", "q_fz.js", "q_gr.js"], own="pfg.js", title="Polynomials: Factors, Zeroes and Graphs",
   desc="Differentiated A4 worksheets on the factors, zeroes and graphs of polynomials (Stage 5, MA5-POL-P-01, Path): the remainder theorem, the factor theorem, factorise and solve P(x) = 0, how many zeroes, signs between the zeroes, single, double and triple zeroes, the two ends, sketch a polynomial, from a graph to its equation, -P(x), P(-x), kP(x) and P(x) + c, an open box from a sheet of A4, spot the mistake and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}whats-left-over/">What’s Left Over?</a> and <a href="{A}cross-touch-bend/">Cross, Touch, Bend</a>, and their Student Quizzes (<a href="{QU}factors-and-zeroes.html">Factors and Zeroes</a>, <a href="{QU}polynomial-graphs.html">Polynomial Graphs</a>). Stage 5, <b>MA5-POL-P-01</b> (Path). The factors tell you what the graph does before you draw it.',
   lv="<b>Sweet</b>: single and double zeroes, a table to read, zeroes marked on the axis. <b>Mild</b>: triple zeroes, graphs turned over, a factor that is given. <b>Medium</b>: factorise first, and a number in front. <b>Spicy</b>: degree 4, 2x − 1, exact roots, and P(x) + c.",
   space="<b>Faded by level</b>: at Sweet and Mild words to circle and a line for each step; at Medium and Spicy lines to work on.",
   types="Factors and zeroes come first (A to E), then graphs (F to K). <b>An open box from A4</b> (L) is a page to do: you need A4 card, scissors, tape and a ruler. L and N are off until ticked.",
   ex="The worked example sketches a graph. With only the first sections ticked, it solves an equation.",
   sets=[("A,B", "Remainders and factors"), ("C,D", "Factorise and solve"), ("E,G", "Single, double, triple"), ("F,H,I", "Sketch a graph"), ("J,K", "Read it, move it"), ("L", "An open box from A4"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + W["makers"]); own = WCOM + FCOM + rd("ws", "pcom.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/polynomials-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js,\n"
            f"     and this family's ws/pcom.js and ws/{W['own']}. Change a tool's maths or these files, then re-run build.py and\n"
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
