# the worksheet creator: its bank and its page source (run by build.py). The variation family's ws/page.py, for this family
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
for a, b in [("eqH(it.steps[0].L)", "vrH(it.steps[0].R)"), ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
PCOM = open(os.path.join(LPQ, "ws", "pcom.js"), encoding="utf-8").read(); _p = "  const PG = AF ? AF.pgH : null, rH = r => ratH(r);"
if PCOM.count(_p) != 1: sys.exit("ws/page.py: the Linear Path family's pcom.js has changed")
PCOM = PCOM.replace(_p, "  const rH = r => ratH(r);")
LPCSS = open(os.path.join(LPQ, "ws", "paper.css"), encoding="utf-8").read()
NCOM = '  const GRN = PLN.green;\n'
NPCSS = open(os.path.join(NPQ, "ws", "paper.css"), encoding="utf-8").read()
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + "\n" + open(os.path.join(LQ, "ws", "paper.css"), encoding="utf-8").read()
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/ratios-rates/rates-of-change/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "rates-of-change": dict(core="roc", eng=["hc"], makers=["q_hc.js", "q_dc.js", "q_rx.js"], own="roc.js", title="Rates of Change",
   desc="Differentiated A4 worksheets on rates of change (Stage 5, MA5-RAT-P-02, Path): read a constant rate from a graph with its units, decide from the steps whether a rate is constant, name a change (increasing at a decreasing rate), tell the story of a distance–time graph with curved parts, draw graphs from words, match containers with their graphs, and compare direct and inverse variation. Sweet to Spicy, with a full answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{A}how-is-it-changing/">How Is It Changing? Rates of Change</a> and its Student Quizzes (<a href="{QU}how-is-it-changing.html">How Is It Changing?</a>, <a href="{QU}draw-the-change.html">Draw the Change</a>). Stage 5, <b>MA5-RAT-P-02</b> (Path). Two questions run through all of it: is it going up or down, and are the steps getting bigger, getting smaller or staying the same?',
   lv="<b>Sweet</b>: the steps are drawn, with boxes to fill and words to circle. <b>Mild</b>: find the steps, and put the whole name together. <b>Medium</b>: write the names and the sentences, with less help. <b>Spicy</b>: two lines on one graph, stories in parts, and uneven times.",
   space="<b>Faded by level</b>: at Sweet and Mild boxes to fill and words to circle; at Medium and Spicy lines to write on.",
   types="Read the rate and its steps (A, B), name a change (C, D, E), trips (F), draw from words (G, H, I), and direct and inverse variation (J, K). <b>Fluency</b> (M) and two extensions beyond the syllabus dot points, <b>Average rates</b> (N) and <b>Other units</b> (O), are off until ticked.",
   ex="The worked example names how a cup of tea cools; with only A and B ticked it reads a rate from a graph, and with only G, H and I it draws a graph from words.",
   sets=[("A,B", "Constant rates"), ("C,D,E", "Name the change"), ("F", "Trips"), ("G,H", "Draw the change"), ("I", "Containers"), ("J,K", "Direct and inverse"), ("", "A bit of everything")]),
}
mk = part
KIT = ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_stories.js", "r1_base.js", "r2_answers.js"]
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    makers = "".join(part(p) for p in KIT) + "".join(mk(p) for p in W["makers"]); ws = WCOM + PCOM + NCOM + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/rates-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the Linear Path family's ws/pcom.js, two colours of the Non-linear Path family's and ws/{W['own']}.\n"
            f"     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(W["eng"]) + data() + C2 + makers + ws)
    body = body.replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    more = lambda t, n: [x for l in re.findall(rf"^{' ' * n}const (.*)$", t, re.M) for x in re.findall(r"(?:^|(?<=[\w)}\]`\"'], ))([A-Za-z_$][\w$]*) = (?=\(?[\w$, ]*\)? =>)", l)]
    names = top(makers, 0) + top(ws, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {name}: two things called {twice}")
    open(os.path.join(WSRC, f"_{W['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", W["title"]).replace("@DESC@", W["desc"]).replace("@SUBTITLE@", W["sub"]).replace("@LEVELNOTE@", W["lv"])
         .replace("@SPACENOTE@", W["space"]).replace("@TYPENOTE@", W["types"]).replace("@EXNOTE@", W["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes, then lines").replace("Always the frames", "Always the boxes")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + LPCSS + "\n" + NPCSS + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + btn(W["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", W["core"], len(body))
