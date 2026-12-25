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
HK = "  const HOOK = { $:() => STUB, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => {} };\n"
C2 = part("c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
WCOM = open(os.path.join(LQ, "ws", "common.js"), encoding="utf-8").read()
for a, b in [("eqH(it.steps[0].L)", "eK(it.steps[0].K)"), ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
PCOM = open(os.path.join(LPQ, "ws", "pcom.js"), encoding="utf-8").read(); _p = "  const PG = AF ? AF.pgH : null, rH = r => ratH(r);"
if PCOM.count(_p) != 1: sys.exit("ws/page.py: the Linear Path family's pcom.js has changed")
PCOM = PCOM.replace(_p, "  const rH = r => ratH(r);")
LPCSS = open(os.path.join(LPQ, "ws", "paper.css"), encoding="utf-8").read()
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + "\n" + open(os.path.join(LQ, "ws", "paper.css"), encoding="utf-8").read()
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/algebra/non-linear-path/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
SPACE = "<b>Faded by level</b>: at Sweet and Mild a box for each number; at Medium and Spicy lines to write on."
WS = {
 "parabolas-from-equations": dict(core="spa", eng=["rs", "df"], makers=["q_sk.js"], own="spa.js", title="Parabolas from Their Equations",
   desc="Differentiated A4 worksheets on parabolas from their equations (Stage 5, MA5-NLI-P-01, Path): two lines multiplied, x-intercepts, the axis of symmetry, the vertex, what each form shows, sketching on a grid, how many x-intercepts, writing an equation from a graph, and stories. Sweet to Spicy, with a full answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{A}read-it-sketch-it/">Read It, Sketch It</a> and its <a href="{QU}sketch-a-parabola.html">Student Quiz</a>. Stage 5, <b>MA5-NLI-P-01</b> (Path). A few points are enough to sketch a parabola, if they are the right ones.',
   lv="<b>Sweet</b>: whole numbers, factorised already, and a box for each number. <b>Mild</b>: negative numbers, and curves that open downwards. <b>Medium</b>: a number in front, and less help. <b>Spicy</b>: exact answers, curves that never meet the axis, and work that goes backwards.",
   space=SPACE,
   types="Where a parabola comes from (A), then its parts one at a time (B, C, D), what each form shows (E) and the sketch (F). Then how many x‑intercepts (G), its equation (H) and stories (I). K and L are off until ticked.",
   ex="The worked example sketches y = x² − 6x + 5 from five points.",
   sets=[("A,B,C", "Zeros, and halfway"), ("D,E", "Vertex and forms"), ("F,G", "Sketch it"), ("H,K", "Backwards"), ("I", "Stories"), ("", "A bit of everything")]),
 "circles-and-other-curves": dict(core="coc", eng=["rs", "df"], makers=["q_cc.js", "q_mt.js"], own="coc.js", title="Circles and Other Curves",
   desc="Differentiated A4 worksheets on circles, powers and lines that meet curves (Stage 5, MA5-NLI-P-01, Path): distance from a point, centre and radius, circles to draw with a pair of compasses on a printed grid, completing the square, cubics and higher powers, choosing between equations, and how many times a line meets a curve. Sweet to Spicy, with a full answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{A}does-it-fit/">Does It Fit?</a> and its Student Quizzes (<a href="{QU}circles-and-other-curves.html">Circles and Other Curves</a>, <a href="{QU}lines-meet-curves.html">Lines Meet Curves</a>). Stage 5, <b>MA5-NLI-P-01</b> (Path). For section C, students need a pair of compasses.',
   lv="<b>Sweet</b>: whole numbers, and a box for each one. <b>Mild</b>: negative numbers, and curves that have moved. <b>Medium</b>: roots, general form, and less help. <b>Spicy</b>: exact answers, and work that goes backwards.",
   space=SPACE,
   types="Circles first (A to E), then powers (F, G), telling graphs apart (H, I) and a line with a curve (J). <b>Draw it with compasses</b> (C) works at any print size: students open the compasses along the squares of the grid. G, I and L are off until ticked.",
   ex="The worked example draws a circle; with only F and G ticked it draws a cubic, and with only J it finds where a line and a parabola meet.",
   sets=[("A,B,C", "What is a circle?"), ("D,E", "Its equation"), ("F,G", "Powers"), ("H,I", "Which graph is it?"), ("J", "A line and a curve"), ("", "A bit of everything")]),
 "exponentials-and-hyperbolas": dict(core="eah", eng=["rs", "df"], makers=["q_eh.js"], own="eah.js", title="Exponentials and Hyperbolas",
   desc="Differentiated A4 worksheets on exponentials and hyperbolas (Stage 5, MA5-NLI-P-01, Path): a curve built one change at a time, asymptotes and intercepts from the equation, curves to draw on a printed grid, how a graph has moved, its equation from its graph, and stories about cooling and sharing. Sweet to Spicy, with a full answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}does-it-fit/">Does It Fit?</a> and <a href="{A}move-the-graph/?level=med">Move the Graph</a>, and the <a href="{QU}exponentials-and-hyperbolas.html">Student Quiz</a>. Stage 5, <b>MA5-NLI-P-01</b> (Path). Find the asymptotes first: they show where the rest of the curve has to be.',
   lv="<b>Sweet</b>: positive numbers, and a box for each step. <b>Mild</b>: negative numbers, and curves that have moved. <b>Medium</b>: a negative index, curves that are turned over, and less help. <b>Spicy</b>: work backwards, from tables, graphs and stories.",
   space=SPACE,
   types="Exponentials first (A, B, C), then hyperbolas (D, E, F), then both: how each one has moved (G), its equation from its graph (H) and stories (J). I and L are off until ticked.",
   ex="The worked example draws y = 3 × 2ˣ + 1 from its asymptote; with only D, E and F ticked it draws a hyperbola.",
   sets=[("A,B,C", "Exponentials"), ("D,E,F", "Hyperbolas"), ("C,F", "Draw them"), ("G,H", "Moves and equations"), ("I,J", "Zeros and stories"), ("", "A bit of everything")]),
}
mk = part
KIT = ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    makers = "".join(part(p) for p in KIT) + "".join(mk(p) for p in W["makers"]); ws = WCOM + PCOM + rd("ws", "ncom2.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/nonlinear-path-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the Linear Path family's ws/pcom.js, ws/ncom2.js and ws/{W['own']}.\n"
            f"     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(W["eng"]) + C2 + makers + ws)
    body = body.replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    more = lambda t, n: [x for l in re.findall(rf"^{' ' * n}const (.*)$", t, re.M) for x in re.findall(r"(?:^|(?<=[\w)}\]`\"'], ))([A-Za-z_$][\w$]*) = (?=\(?[\w$, ]*\)? =>)", l)]
    names = top(makers, 0) + top(ws, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {name}: two things called {twice}")
    open(os.path.join(WSRC, f"_{W['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", W["title"]).replace("@DESC@", W["desc"]).replace("@SUBTITLE@", W["sub"]).replace("@LEVELNOTE@", W["lv"])
         .replace("@SPACENOTE@", W["space"]).replace("@TYPENOTE@", W["types"]).replace("@EXNOTE@", W["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes, then lines").replace("Always the frames", "Always the boxes")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + LPCSS + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + btn(W["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", W["core"], len(body))
