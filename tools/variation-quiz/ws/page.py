# the worksheet creator: its bank and its page source (run by build.py). The non-linear family's ws/page.py, for this family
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
NCOM = '  const GRN = PLN.green, PUR = "#6d28d9", ORA = "#c2410c";\n'
NPCSS = open(os.path.join(NPQ, "ws", "paper.css"), encoding="utf-8").read()
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + "\n" + open(os.path.join(LQ, "ws", "paper.css"), encoding="utf-8").read()
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/ratios-rates/direct-and-inverse-variation/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
SPACE = "<b>Faded by level</b>: at Sweet and Mild a box for each number; at Medium and Spicy lines to write on."
WS = {
 "direct-and-inverse-variation": dict(core="div", eng=["sg"], makers=["q_kd.js", "q_fk.js", "p4_conv.js", "p5_guide.js", "q_cg.js"], own="div.js", title="Direct and Inverse Variation",
   desc="Differentiated A4 worksheets on direct and inverse variation (Stage 5, MA5-RAT-P-01, Path): double one and see what happens to the other, test a table, direct, inverse or neither with a reason, words, symbols, equations and graphs, find k and use it, draw the graph on a printed grid, read and draw conversion graphs, and work backwards. Sweet to Spicy, with a full answer key.",
   sub=f'Printable A4 worksheets from the Variation tab of the teaching tool <a href="{A}same-graph-different-story/?tab=4&amp;kind=test">Same Graph, Different Story</a> and its Student Quizzes (<a href="{QU}direct-inverse-or-neither.html">Direct, Inverse or Neither?</a>, <a href="{QU}find-k-then-use-it.html">Find k, Then Use It</a>), and from <a href="{A}one-line-two-units/">One Line, Two Units</a> and its quiz (<a href="{QU}conversion-graphs.html">Conversion Graphs</a>). Stage 5, <b>MA5-RAT-P-01</b> (Path). One question runs through all of it: what stays the same?',
   lv="<b>Sweet</b>: two kinds only, whole numbers, and a box for each step. <b>Mild</b>: some are neither, and both kinds are mixed. <b>Medium</b>: tables with no story, and less help. <b>Spicy</b>: near misses, any multiplier, and jobs that change part way.",
   space="<b>Faded by level</b>: at Sweet and Mild a box for each number; at Medium and Spicy lines to write on.",
   types="Which kind is it (A, B, C), how to write it (D), then solving problems (E, H), graphs (F, G) and conversion graphs (I, J). <b>By what factor?</b> (K), <b>With a square</b> (L, an extension beyond the syllabus dot points) and <b>Fluency</b> (N) are off until ticked.",
   ex="The worked example finds the time for 4 painters; with only F and G ticked it finds k from a graph, and with only I and J it makes a conversion graph.",
   sets=[("A,B,C", "Which kind is it?"), ("D", "Four ways to say it"), ("E,H", "Solve problems"), ("F,G", "Graphs"), ("I,J", "Conversion graphs"), ("K", "By what factor?"), ("", "A bit of everything")]),
}
mk = part
KIT = ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_stories.js"]
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    makers = "".join(part(p) for p in KIT) + "".join(mk(p) for p in W["makers"]); ws = WCOM + PCOM + NCOM + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/variation-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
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
