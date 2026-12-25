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
for a, b in [("eqH(it.steps[0].L)", '""'), ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid, .sen, .tkP table"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
FCOM = open(os.path.join(FQ, "ws", "fcom.js"), encoding="utf-8").read()
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = "\n".join(open(os.path.join(d, "ws", "paper.css"), encoding="utf-8").read() for d in (DQA, LQ, FQ))
T = "/interactive-tools/stage-5/measurement-space/"; QU = "/online-quizzes/stage-5/measurement-space/networks/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "networks-trails-and-bridges": dict(core="ntb", eng=["oj", "eb"], makers=["q_nw.js", "q_tb.js"], own="ntb.js", title="Networks, Trails and Bridges",
   desc="Differentiated A4 worksheets on networks (Stage 5, MA5-NET-P-01, Path): what a vertex and an edge stand for, count edge ends, draw a network from a list, a story, a table or its degrees, turn a map into a network, match two drawings of one network, connected or not, name a walk, make a trail, a path and a cycle, use every edge exactly once, the seven bridges of Königsberg, one more edge and a street sweeper, spot the mistake, pictures to trace and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{T}only-the-joins-matter/">Only the Joins Matter</a> and <a href="{T}every-bridge-once/">Every Bridge Once</a>, and their Student Quizzes (<a href="{QU}vertices-edges-and-degree.html">Vertices, Edges and Degree</a>, <a href="{QU}trails-and-bridges.html">Trails and Bridges</a>). Stage 5, <b>MA5-NET-P-01</b> (Path). Only what is joined matters.',
   lv="<b>Sweet</b>: small networks, with the dots or the boxes there. <b>Mild</b>: double edges, stories and maps. <b>Medium</b>: loops, and only the degrees to go on. <b>Spicy</b>: make one to fit, and come home by the shortest way.",
   space="<b>Faded by level</b>: dots to join and boxes to fill at Sweet and Mild; an empty box to draw in at Medium and Spicy.",
   types="Networks come first (A to F), then walks and trails (G to I), then every edge once (J to L). Most questions have more than one right answer: the key shows one, and says how to check the others. <b>Trace it in one go</b> (N) needs a pen. N and O are off until ticked.",
   ex="The worked example counts edge ends. With only the walks ticked it names a walk, and with only J to L or N it finds a route along every edge.",
   sets=[("A,B", "Vertices, edges, degree"), ("C,D", "Draw the network"), ("E,F", "The same? Possible?"), ("G,H,I", "Walks and their names"), ("J,K,L", "Every edge once"), ("N", "Trace it in one go"), ("", "A bit of everything")]),
 "planar-graphs-and-eulers-formula": dict(core="pge", eng=["ut"], makers=["q_pl.js"], own="pge.js", title="Planar Graphs and Euler’s Formula",
   desc="Differentiated A4 worksheets on planar graphs and Euler's formula (Stage 5, MA5-NET-P-01, Path): draw a graph again with no crossings, planar or non-planar, number the faces and the outside, a table of vertices, edges and faces, build a graph one edge at a time, find a missing number, could there be one, draw one to fit, from degrees to faces, prisms and pyramids as graphs, two pieces, paddocks and paths, spot the mistake, the three houses with a proof to complete, look through a box and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{T}untangle-it/">Untangle It</a>, and its Student Quiz (<a href="{QU}planar-graphs-and-eulers-formula.html">Planar Graphs and Euler’s Formula</a>). Stage 5, <b>MA5-NET-P-01</b> (Path). A graph is planar if it can be drawn with no edges crossing.',
   lv="<b>Sweet</b>: one vertex to move, and boxes for each number. <b>Mild</b>: loose ends, and a number missing anywhere. <b>Medium</b>: untangle it before you count. <b>Spicy</b>: the hardest to untangle, and make one to fit.",
   space="<b>Faded by level</b>: the vertices are placed and there are boxes at Sweet and Mild; an empty box and lines at Medium and Spicy.",
   types="Crossings first (A, B), then faces and the formula (C to G), then using it (H to L). The outside always counts as a face. <b>The three houses</b> (N) and <b>Look through a box</b> (O) are pages to do: N needs a pencil, and O needs see-through boxes or straws. N, O and P are off until ticked.",
   ex="The worked example counts faces and tests the formula. With only A, B or N ticked it untangles a graph.",
   sets=[("A,B", "Can it be drawn with no crossings?"), ("C,D,E", "Faces and the formula"), ("F,G", "Use the formula"), ("H,I", "Make one, or work it out"), ("J,K,L", "Solids, pieces, paddocks"), ("N", "The three houses, and why"), ("O", "Look through a box"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + W["makers"]); own = WCOM + FCOM + rd("ws", "ncom.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/networks-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js,\n"
            f"     and this family's ws/ncom.js and ws/{W['own']}. Change a tool's maths or these files, then re-run build.py and\n"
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
