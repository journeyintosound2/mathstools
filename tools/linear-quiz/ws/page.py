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
C1 = rd("parts", "c1_head.js"); SHR = C1[C1.index("/* @SHARED@"):]; SHR = SHR[SHR.index("*/") + 2:]
HK = "  const HOOK = { $:() => null, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => {} };\n"
C2 = rd("parts", "c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/algebra/linear-relationships/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "intervals-on-the-plane": dict(core="iop", eng=["ot"], makers=["m_ip.js"], own="iop.js", title="Intervals on the Plane",
   desc="Differentiated A4 worksheets on the gradient, midpoint and length of an interval (Stage 5, MA5-LIN-C-01), from the teaching tool One Triangle, Three Questions: draw the triangle, positive, negative, zero and undefined gradients, draw an interval from its gradient, halfway, how far, one triangle for all three, find the other end, ramps, roofs and contour maps, what changes, spot the mistake, the formulas, measure a real slope and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{A}one-triangle-three-questions/">One Triangle, Three Questions</a> and its <a href="{QU}intervals-on-the-plane.html">Student Quiz</a>. Stage 5, <b>MA5-LIN-C-01</b> (the formulas at Spicy are <b>MA5-LIN-P-01</b>, Path). One right-angled triangle gives how steep, where is halfway and how far.',
   lv="<b>Sweet</b>: the first quadrant, with the triangle drawn and boxes to fill. <b>Mild</b>: all four quadrants, and students draw the triangle. <b>Medium</b>: fractions, one decimal place, working backwards. <b>Spicy</b>: no picture, exact lengths and the formulas.",
   space="<b>Faded by level</b>: at Sweet and Mild a box for each number; at Medium and Spicy lines to work on.",
   types="The order is the teaching tool’s: how steep (A, B, C), halfway (D), how far (E), all three from one triangle (F), working backwards (G) and real slopes (H). <b>Measure a real slope</b> (L) is a hands-on page. I, L and M are off until ticked, and K needs Spicy.",
   ex="The worked example answers all three questions from one triangle.",
   sets=[("A,B,C", "Gradient"), ("D,G", "Midpoint"), ("E", "Distance"), ("F,H,J", "All three together"), ("K", "The formulas"), ("L", "Measure a real slope"), ("", "A bit of everything")]),
 "linear-relationships": dict(core="lrs", eng=["wt", "ss"], makers=["m_ln.js", "m_rg.js", "m_ss.js", "m_pp.js", "m_mx.js"], own="lrs.js", title="Linear Relationships",
   desc="Differentiated A4 worksheets on linear relationships (Stage 5, MA5-LIN-C-01 and MA5-LIN-C-02), from the teaching tools Walk the Graph and Start and Step: tell the story of a graph, draw the graph of a story, what stays the same, a start and a step, table, graph and equation, read a line, draw a line, parallel lines, a quarter turn, a line through a point, two plans, which relationship, spot the mistake and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}walk-the-graph/">Walk the Graph</a> and <a href="{A}start-and-step/">Start and Step</a>, and their Student Quizzes (<a href="{QU}reading-graphs.html">Reading Graphs</a>, <a href="{QU}start-and-step.html">Start and Step</a>, <a href="{QU}parallel-and-perpendicular.html">Parallel and Perpendicular</a>). Stage 5, <b>MA5-LIN-C-01</b> and <b>MA5-LIN-C-02</b>. A line needs two things: where it starts, and its step.',
   lv="<b>Sweet</b>: whole steps that go up, with boxes to fill. <b>Mild</b>: lines that go down, and starts below zero. <b>Medium</b>: fractions, equations written another way, less help. <b>Spicy</b>: two facts instead of a graph, where a model stops, and equations like 2x + 3y = 12.",
   space="<b>Faded by level</b>: at Sweet and Mild a place for the start and the step; at Medium and Spicy lines to work on.",
   types="Graphs that tell a story come first (A, B), then what a line is (C, D, E), reading and drawing lines (F, G), parallel and perpendicular (H, I, J, K), and lines in other subjects (L, M). J, K and O are off until ticked.",
   ex="The worked example goes from a story to an equation.",
   sets=[("A,B", "Graphs that tell a story"), ("C,D,E", "A start and a step"), ("F,G", "Read and draw lines"), ("H,I,J,K", "Parallel and perpendicular"), ("D,L,M", "Lines in other subjects"), ("", "A bit of everything")]),
}
for name, P in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", P["own"])): continue
    body = ("  /* =====================================================================\n"
            f"     {P['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/linear-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then ws/common.js and ws/{P['own']}. Change a tool's maths or these\n"
            f"     files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(P["eng"]) + C2 + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js") + "".join(rd("parts", p) for p in P["makers"]) + rd("ws", "common.js") + rd("ws", P["own"]))
    body = body.replace("/*@ENGINES@*/", "")
    open(os.path.join(WSRC, f"_{P['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
         .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes, then lines").replace("Always the frames", "Always the boxes")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + btn(P["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", P["core"], len(body))
