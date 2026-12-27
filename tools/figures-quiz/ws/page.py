# the two worksheet creators: their banks and their page sources (run by build.py)
FRQ = os.path.join(ROOT, "tools", "fractions-quiz"); FQ = os.path.join(ROOT, "tools", "functions-quiz")
rx = lambda d, *p: open(os.path.join(d, *p), encoding="utf-8").read()
_p = rx(FRQ, "ws", "page.py"); _cut = "WSRC = os.path.join("
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/fractions-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "LQ": LQ, "FQ": FQ, "part": part, "rd": lambda *p: part(p[-1])}
exec(compile(_p[:_p.index(_cut)], "tools/fractions-quiz/ws/page.py", "exec"), _w)          # what every bank begins with, the linear family's card, the functions family's tables
WSPRE, SHR, HK, C2, WCOM, FCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM"])
WCOM = WCOM.replace('.tblP, .valT, .fQ, .fGrid, .sen, .lets, .tkR"', '.tblP, .valT, .fQ, .fGrid, .sen, .lets, .tkR, .syP, .fgA, .optP"')
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = rx(DQA, "ws", "page.html"); PCSS = "\n".join(rx(d, "ws", "paper.css") for d in (DQA, LQ, FQ, FRQ, HERE))
FRC = rx(FRQ, "ws", "frc.js")
for a, b in [("const q = fromQ(it, sig, o); if(used.has(q.sigK)) continue;", "const q = fromG(it, sig, o); if(used.has(q.sigK)) continue;")]:
    if FRC.count(a) != 1: sys.exit(f"ws/page.py: frc.js has changed: {a!r} × {FRC.count(a)}")
    FRC = FRC.replace(a, b)
FRC = re.sub(r"\bturnQ\b", "ytQ", FRC)          # turnQ turns a figure round in this family
T = "/interactive-tools/stage-4/measurement-space/"; QU = "/online-quizzes/stage-4/measurement-space/triangles-and-quadrilaterals/"
WC_, SQ_, MB_ = [f'<a href="{T}{p}/">{t}</a>' for p, t in [("where-can-c-go", "Where Can C Go?"), ("is-a-square-a-rectangle", "Is a Square a Rectangle?"), ("must-it-be", "Must It Be?")]]
WS = {
 "triangles-and-quadrilaterals": dict(core="taq", eng=["wc", "sq"], makers=["q_tr.js", "q_qu.js", "q_mx.js"], own="taq.js", title="Triangles and Quadrilaterals",
   desc="Differentiated A4 worksheets on triangles and quadrilaterals (Stage 4, MA4-GEO-C-01): read the marks on a figure and put marks on one, the longest side and the angle opposite it, name a triangle by its sides and by its angles, finish a shape on a grid of dots, which triangles can be made, name a quadrilateral in order, convex and non-convex, a table of properties, which names still fit, the family of quadrilaterals, what the diagonals tell you, always, sometimes or never, six shapes to cut out, fold and turn, and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {WC_} and {SQ_}, and their Student Quizzes (<a href="{QU}triangles.html">Triangles</a>, <a href="{QU}quadrilaterals.html">Quadrilaterals</a>). Stage 4, <b>MA4-GEO-C-01</b>. A mark is a fact. How a figure looks is not.',
   lv="<b>Sweet</b>: figures the right way up, and words to choose from. <b>Mild</b>: figures turned, and what is certain. <b>Medium</b>: what can be made, and what every one has. <b>Spicy</b>: equal diagonals without a rectangle, and pictures that break a rule.",
   space="<b>Faded by level</b>: a bank of words at Sweet and Mild; none from Medium.",
   types="Triangles come first (A, B, D, E), then quadrilaterals (F to K), then both together. <b>Trapezium</b> means at least one pair of parallel sides, so a parallelogram is a trapezium; <b>isosceles</b> means at least two equal sides. <b>Cut out, fold and turn</b> (P) is a page for scissors. P and Q are off until ticked. No section needs a calculator.",
   ex="The worked example reads the marks on a triangle. With only F to N ticked, it names a quadrilateral.",
   sets=[("A,B,E", "Triangles"), ("C,D", "Mark it and draw it"), ("F,G,H", "Quadrilaterals"), ("I,J,K", "More than one name"), ("L,O", "Explain it"), ("M,N", "Around us, and in other topics"), ("P", "Cut out, fold and turn"), ("", "A bit of everything")]),
 "angles-and-sides-with-reasons": dict(core="asr", eng=["mb"], makers=["q_fd.js", "q_mx.js"], own="asr.js", title="Angles and Sides with Reasons",
   desc="Differentiated A4 worksheets on finding angles and sides with a reason for every line (Stage 4, MA4-GEO-C-01): why the angles of a triangle add to 180° and of a quadrilateral to 360°, finish a proof, isosceles and equilateral triangles, the exterior angle of a triangle, the angles, sides and diagonals of parallelograms, rhombuses, rectangles and kites, two and three steps, is there enough to work it out, angles with x in them, which line goes wrong, what a proof is, and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool {MB_} and its Student Quiz (<a href="{QU}find-it-and-say-why.html">Find It and Say Why</a>). Stage 4, <b>MA4-GEO-C-01</b>. An answer is a size <b>and the reason for it</b>.',
   lv="<b>Sweet</b>: one step, multiples of 5, reasons in a bank. <b>Mild</b>: figures turned, one or two steps. <b>Medium</b>: two or three steps, reasons written. <b>Spicy</b>: x in the angles, two ways to find x, and what makes a proof.",
   space="<b>Faded by level</b>: a box for each size and a bank of reasons at Sweet and Mild; a line for each reason at Medium; only lines at Spicy.",
   types=f"It starts with why (A, B), then one fact at a time (C to F), then two and three steps (G, H). To tear real corners off first, print the <b>Tear the Corners</b> half-page from {MB_}. O is off until ticked. At Medium and Spicy, use the <a href=\"/calculator/\">MMT-100AU calculator</a> or your own for C to H, J and N if you want one.",
   ex="The worked example finds an angle in two steps, with a reason for each. With only E and F ticked, it uses a parallelogram.",
   sets=[("A,B", "Why is it always 180°?"), ("C,D", "Triangles"), ("E,F", "Quadrilaterals"), ("G,H", "Two and three steps"), ("I,K,L", "Explain it"), ("J", "With x in the angles"), ("M,N", "Always true? In other topics"), ("", "A bit of everything")])
}
for name, w in WS.items():
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + rd("ws", "gcom.js") + rd("ws", w["own"])
    body = ("  /* =====================================================================\n"
            f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/figures-quiz/build.py: the engines of the teaching tools, cut from their tool-shell sources\n"
            "     and wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's\n"
            f"     ws/fcom.js, the fractions family's ws/frc.js, and this family's ws/gcom.js and ws/{w['own']}. Change a tool's\n"
            f"     maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(w["eng"]) + C2 + mk_ + own).replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {name}: two things called {twice}")
    open(os.path.join(WSRC, f"_{w['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", w["title"]).replace("@DESC@", w["desc"]).replace("@SUBTITLE@", w["sub"]).replace("@LEVELNOTE@", w["lv"]).replace("@SPACENOTE@", w["space"]).replace("@TYPENOTE@", w["types"]).replace("@EXNOTE@", w["ex"])
         .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: a bank and boxes, then lines").replace("Always the frames", "Always the bank and boxes")
         .replace("/*@PAPER_CSS@*/", PCSS))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in w["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", w["core"], len(body))
