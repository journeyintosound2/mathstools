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
G0 = rd("parts", "g0_head.js"); SHR = G0[G0.index("/* @SHARED@"):]; SHR = SHR[SHR.index("*/") + 2:]
HK = "  const HOOK = { $:() => null, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => {} };\n"
C2 = part("c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
WCOM = open(os.path.join(LQ, "ws", "common.js"), encoding="utf-8").read()
for a, b in [("eqH(it.steps[0].L)", '""'), ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + "\n" + open(os.path.join(LQ, "ws", "paper.css"), encoding="utf-8").read()
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/algebra/functions/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "functions-domain-and-range": dict(core="fdr", eng=["io"], makers=["q_io.js"], own="fdr.js", title="Functions, Domain and Range",
   desc="Differentiated A4 worksheets on functions (Stage 5, MA5-FNC-P-01, Path): draw arrows from inputs to outputs, function or not, the vertical line test, function machines, f(x) notation from a rule and from a graph, domain and range from a graph, from a rule and in a story, draw a graph with a given domain and range, spot the mistake, a guess my rule game and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{A}one-in-one-out/">One In, One Out</a> and its <a href="{QU}one-in-one-out.html">Student Quiz</a>. Stage 5, <b>MA5-FNC-P-01</b> (Path). A function gives every input exactly one output.',
   lv="<b>Sweet</b>: arrows, whole numbers, closed ends, and signs that are printed. <b>Mild</b>: negative inputs, open and closed ends. <b>Medium</b>: undo the rule, parabolas and √x, less help. <b>Spicy</b>: graphs that go on for ever, and equations such as x² + y² = 9.",
   space="<b>Faded by level</b>: at Sweet and Mild a box for each number; at Medium and Spicy lines to write on.",
   types="The order is the teaching tool’s: one input, one output (A, B, C), f(x) from a rule and a graph (D, E, F), then the domain and the range (G to J). <b>Guess my rule</b> (L) is a game for two. H, L and M are off until ticked.",
   ex="The worked example reads one graph in five ways.",
   sets=[("A,B,C", "What is a function?"), ("D,E,F", "f(x) notation"), ("G,H,I", "Domain and range"), ("J", "Functions in a story"), ("L", "A game for two"), ("", "A bit of everything")]),
 "moving-graphs-and-regions": dict(core="mgr", eng=["mg", "wd"], makers=["q_mg.js", "q_rs.js"], own="mgr.js", title="Moving Graphs and Regions",
   desc="Differentiated A4 worksheets on transformations of graphs and on graphing linear inequalities (Stage 5, MA5-FNC-P-01, Path): move the corners, sketch y = f(x) + c, f(x - b), kf(x) and f(ax) over the first graph, write the rule, domain and range after a move, moves in real situations, test points, shade a region, read a region, a budget, spot the mistake, a tracing paper page and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}move-the-graph/">Move the Graph</a> and <a href="{A}which-side/">Which Side?</a>, and their Student Quizzes (<a href="{QU}moving-graphs.html">Moving Graphs</a>, <a href="{QU}regions.html">Regions</a>). Stage 5, <b>MA5-FNC-P-01</b> (Path). The first graph is printed: students draw the new one over it.',
   lv="<b>Sweet</b>: up, down and across; the edge of a region is drawn already. <b>Mild</b>: twice or half as high, and students draw the edge. <b>Medium</b>: twice or half as wide, and edges such as x − 2y = 4. <b>Spicy</b>: two changes at once, mirror images, and signs that turn round.",
   space="<b>Faded by level</b>: at Sweet and Mild a table or boxes for each step; at Medium and Spicy lines to work on.",
   types="Moving graphs come first (A to G), then regions (H to M). <b>Slide a tracing</b> (N) is a hands-on page: you need tracing paper. M (two inequalities at once) goes past the syllabus point. M, N and P are off until ticked.",
   ex="The worked example moves a graph; with only region sections ticked, it shades a region.",
   sets=[("A,B,C", "Move the graph"), ("D,E,F", "Rules, domain and range"), ("G", "Moves in real life"), ("H,I,J", "Shade a region"), ("K,L", "Read a region, a story"), ("N", "Slide a tracing"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/functions-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, ws/fcom.js and ws/{W['own']}.\n"
            f"     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(W["eng"]) + C2 + "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "g1_base.js", "g2_answers.js"] + W["makers"]) + WCOM + rd("ws", "fcom.js") + rd("ws", W["own"]))
    body = body.replace("/*@ENGINES@*/", "")
    ws = WCOM + rd("ws", "fcom.js") + rd("ws", W["own"]); top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    names = top("".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "g1_base.js", "g2_answers.js"] + W["makers"]), 0) + top(ws, 2); twice = sorted({n for n in names if names.count(n) > 1})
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
