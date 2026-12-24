# the two worksheet creators: their banks and their page sources (run by build.py)
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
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
C1 = rd("parts", "c1_head.js"); HIDEBLK = "let MQ = null;\n" + C1[C1.index("function hideFor"):C1.index("const HOOK = ")]
C2 = rd("parts", "c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
IT = "/interactive-tools/stage-4/statistics-probability/"
QU = "/online-quizzes/stage-4/statistics-probability/data-and-graphs/"
WS = {
 "classifying-and-drawing-data": dict(core="dgc", eng=["kd", "bg"], makers=["m_kd.js", "m_bg.js"], page="draw.js",
   title="Classifying and Drawing Data",
   desc="Differentiated A4 worksheets on classifying data and drawing graphs (Stage 4, MA4-DAT-C-01), from the What Kind of Data? and Build the Graph teaching tools: name the variable, discrete, continuous, ordinal and nominal data with a reason, survey questions, choosing a graph, column graphs, pictograms, dot plots, stem-and-leaf plots, histograms and frequency polygons, line graphs, divided bar and sector graphs at true size, checking a graph, and an optional page to plan an infographic. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the <a href="{IT}what-kind-of-data/">What Kind of Data?</a> and <a href="{IT}build-the-graph/">Build the Graph</a> teaching tools and their Student Quizzes (<a href="{QU}what-kind-of-data.html">What Kind of Data?</a>, <a href="{QU}build-the-graph.html">Build the Graph</a>). Stage 4, <b>MA4-DAT-C-01</b>. All the data are made up.',
   lv="<b>Sweet</b>: numerical or categorical, and axes that are ready to draw on. <b>Mild</b>: all four kinds, and a scale to finish. <b>Medium</b>: tricky variables, raw values to tally, your own scale, labels and title. <b>Spicy</b>: a blank grid.",
   space="<b>Faded by level</b>: at Sweet and Mild a bank of reasons and axes that are ready; at Medium only the grid and the lines for the labels; at Spicy nothing but the grid.",
   types="The order is the teaching tools’: kinds of data (A to D), which graph (E), then the graphs to draw (F to J) and a graph to check (K). In F, G and J two kinds of graph take turns. The bars and circles in J print at their <b>true size</b>: print at 100%. <b>L is a full page to plan an infographic</b>, the last page of the paper. It is off until ticked.",
   ex="The worked example names the variable and its kind, chooses a graph and says why.",
   sets=[("A,B,C,D", "Kinds of data"), ("E,K", "Choose and check a graph"), ("F,G", "Columns, pictograms, dots, stems"), ("H,I", "Histograms and line graphs"), ("J", "Shares of a whole"), ("L", "Plan an infographic"), ("", "A bit of everything")],
   a4=("Always the frames", "Always the banks and the ready axes"), fd="Faded by level: banks and ready axes, then grids and lines"),
 "reading-and-questioning-graphs": dict(core="dgr", eng=["gs"], makers=["m_gs.js"], page="read.js",
   title="Reading and Questioning Graphs",
   desc="Differentiated A4 worksheets on interpreting graphs (Stage 4, MA4-DAT-C-01), from the What Does the Graph Say? teaching tool: read eight kinds of graph, true, false or can’t tell with evidence, name a pattern and predict with a sensible range, how far to trust a pattern, fair and misleading graphs, how big it looks and how big it is, fair headlines, and unfair graphs to draw again. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the <a href="{IT}what-does-the-graph-say/">What Does the Graph Say?</a> teaching tool and its Student Quiz (<a href="{QU}what-does-the-graph-say.html">What Does the Graph Say?</a>). Stage 4, <b>MA4-DAT-C-01</b>. Every graph is made up, the unfair ones as well.',
   lv="<b>Sweet</b>: column graphs, pictograms, dot plots and line graphs, with a bank of reasons. <b>Mild</b>: all eight kinds of graph. <b>Medium</b>: four statements to a graph, reasons written. <b>Spicy</b>: statements that sound true, and readings with no pattern.",
   space="<b>Faded by level</b>: at Sweet and Mild choices and a bank of reasons; from Medium lines to write on.",
   types="The order is the teaching tool’s: read it (A), question it (B), predict from it (C, D), then decide whether it is fair (E to H). In B, <b>can’t tell</b> is a real answer: it means the graph doesn’t show it. I (write your own questions) is off until ticked.",
   ex="The worked example has one statement that is true, one that is false, and one we can’t tell.",
   sets=[("A", "Read the graph"), ("B,I", "Question the graph"), ("C,D", "What comes next?"), ("E,F,G,H", "Is it fair?"), ("", "A bit of everything")],
   a4=("Always the frames", "Always the choices and the bank"), fd="Faded by level: choices and a bank of reasons, then lines"),
}
for WNAME, P in WS.items():
    parts = ("  /* =====================================================================\n"
        f"     {P['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/data-graphs-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and wrapped;\n"
        f"     the quizzes' question makers; the drawing board; then ws/common.js and ws/{P['page']}. Change those, then re-run build.py\n"
        f"     and tools/worksheet-frame/rebuild.py . {WNAME}\n"
        "     ===================================================================== */\n"
        + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, scene:sceneFor, data:needData, redraw:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS[k] for k in P["eng"]) + WSPRE + C2
        + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js") + rd("parts", "c5_dz.js") + "".join(rd("parts", m) for m in P["makers"]) + rd("ws", "common.js") + rd("ws", P["page"]))
    open(os.path.join(WSRC, f"_{P['core']}_core.js"), "w", encoding="utf-8").write(parts)
    sets = '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{a}">{b}</button>\n' for a, b in P["sets"]) + "          </div>\n"
    h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
         .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
         .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", P["fd"]).replace(*P["a4"])
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS + "\n" + "/* the tools' own rules above are for a screen; the paper's come last */\n" + open(os.path.join(ROOT, "tools", "angle-chase-quiz", "ws", "paper.css"), encoding="utf-8").read() + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1; h = h.replace(a, sets + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, WNAME + ".html"), "w", encoding="utf-8").write(h)
