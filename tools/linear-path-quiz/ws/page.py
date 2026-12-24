# the three worksheet creators: their banks and their page sources (run by build.py)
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
for a, b in [("eqH(it.steps[0].L)", "AF.eqH(it.steps[0].L)"), ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + "\n" + open(os.path.join(LQ, "ws", "paper.css"), encoding="utf-8").read()
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/algebra/linear-path/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
SPACE = "<b>Faded by level</b>: at Sweet and Mild a box for each number; at Medium and Spicy lines to write on."
WS = {
 "equations-of-lines": dict(core="eol", eng=["af", "ir"], makers=["q_fm.js", "q_sp.js"], own="eol.js", title="Equations of Lines",
   desc="Differentiated A4 worksheets on the equation of a line (Stage 5, MA5-LIN-P-01, Path): from any point and a gradient, from two points, point-gradient form and general form, both intercepts, drawing a line from any form, and lines that are parallel or perpendicular, with a reason. Sweet to Spicy, with a full answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{A}any-point-any-form/">Any Point, Any Form</a> and its <a href="{QU}any-form.html">Student Quiz</a>. Stage 5, <b>MA5-LIN-P-01</b> (Path). Any point on a line will do, and any form of its equation.',
   lv="<b>Sweet</b>: whole numbers in the first quadrant, and a box for each number. <b>Mild</b>: negative numbers and general form. <b>Medium</b>: fractions, and less help. <b>Spicy</b>: two photos, every form, and work that goes backwards.",
   space=SPACE,
   types="A photo with no start (A) leads to the equation from any point (B) and from two (C). Then the three forms (D, E), intercepts and drawing (F, G), and two lines at once (I, J). H, K and M are off until ticked.",
   ex="The worked example finds a line from a point and a gradient; with only sections I and J ticked, it finds a perpendicular line.",
   sets=[("A,B,C", "The equation"), ("D,E", "Read it, change it"), ("F,G", "Draw it"), ("I,J", "Parallel and perpendicular"), ("H,K", "Think harder"), ("", "A bit of everything")]),
 "shapes-on-the-plane": dict(core="sop", eng=["ot", "ir", "af"], makers=["q_fp.js", "q_sp.js"], own="sop.js", title="Shapes on the Plane",
   desc="Differentiated A4 worksheets on proving things with coordinates (Stage 5, MA5-LIN-P-01, Path): the gradient, midpoint and distance formulas and where they come from, triangles and quadrilaterals, finishing a proof, planning your own, a missing corner, points in line, and places that are equally far from two others. Sweet to Spicy, with a full answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}one-triangle-three-questions/">One Triangle, Three Questions</a> and <a href="{A}is-it-really/">Is It Really?</a>, and their Student Quizzes (<a href="{QU}formulas-on-the-plane.html">Formulas</a>, <a href="{QU}shapes-and-proofs.html">Shapes and Proofs</a>). Stage 5, <b>MA5-LIN-P-01</b> (Path).',
   lv="<b>Sweet</b>: whole numbers in the first quadrant, a picture, and a box for each number. <b>Mild</b>: negative numbers. <b>Medium</b>: exact lengths, and reasons to write. <b>Spicy</b>: no picture, the fewest checks, and work that goes backwards.",
   space=SPACE,
   types="Formulas come first (A, B), then triangles and quadrilaterals (C, D), proofs (E, F, G) and problems (H, I, J). <b>Join the midpoints</b> (K) is a surprise worth finding; its Spicy version uses letters, which goes past the syllabus point. G, K and M are off until ticked.",
   ex="The worked example asks whether a shape that looks like a rectangle is one.",
   sets=[("A,B", "The three formulas"), ("C,D", "What shape is it?"), ("E,F,G", "Proofs"), ("H,I,J", "Problems"), ("K", "A surprise"), ("", "A bit of everything")]),
 "moves-and-symmetry": dict(core="mas", eng=["sf"], makers=["q_ms.js"], own="mas.js", title="Moves and Symmetry",
   desc="Differentiated A4 worksheets on translations, reflections, rotations and symmetry on the number plane (Stage 5, MA5-LIN-P-01, Path): draw the image, find P', write the rule, describe the move fully, work backwards, fold and turn shapes, and finish a graph from its symmetry. With a flag to cut out. Sweet to Spicy, with a full answer key.",
   sub=f'Printable A4 worksheets from the teaching tool <a href="{A}slide-flip-turn/">Slide, Flip, Turn</a> and its <a href="{QU}moves-and-symmetry.html">Student Quiz</a>. Stage 5, <b>MA5-LIN-P-01</b> (Path). There are <a href="{A}slide-flip-turn/tracing-paper.html">pages for tracing paper</a> too, for Stage 5 and Stage 3.',
   lv="<b>Sweet</b>: slides, half-turns and quarter turns of a flag, on squares. <b>Mild</b>: all four quadrants, and the rule. <b>Medium</b>: work from the coordinates. <b>Spicy</b>: two moves in a row, and work that goes backwards.",
   space=SPACE,
   types="Moves first (A to G), then symmetry in shapes (H) and in graphs (I, J). <b>A flag on an arm</b> (L) is a hands-on page: scissors and a pencil. K, L and N are off until ticked.",
   ex="The worked example turns a flag; with only symmetry sections ticked, it looks at a parallelogram.",
   sets=[("A,B,C", "Slide, flip, turn"), ("D,E", "Rules, and naming a move"), ("F,G,K", "Backwards, and two moves"), ("H,I,J", "Symmetry"), ("L", "Hands on: cut it out"), ("", "A bit of everything")]),
}
# q_sp.js and common.js both have an LVI
mk = lambda p: re.sub(r"\bLVI\b", "LVQI", part(p)) if p in ("q_sp.js", "q_ms.js") else part(p)
KIT = ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"]
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    makers = "".join(part(p) for p in KIT) + "".join(mk(p) for p in W["makers"]); ws = WCOM + rd("ws", "pcom.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/linear-path-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, ws/pcom.js and ws/{W['own']}.\n"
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
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + btn(W["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", W["core"], len(body))
