# the worksheet creators: their banks and their page sources (run by build.py)
IXQ = T_("indices-quiz")
rx = lambda d, *p: open(os.path.join(d, *p), encoding="utf-8").read()
# what every bank begins with, the older families' cards, tables, lines and boxes: as the indices family uses them
_p = rx(IXQ, "ws", "page.py"); _cut = 'PCSS += "\\n" + rx(HERE, "ws", "paper.css")\n'
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/indices-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "ROOT": ROOT, "LQ": LQ, "EQQ": EQQ, "HERE": IXQ, "part": part}
exec(compile(_p[:_p.index(_cut)], "tools/indices-quiz/ws/page.py", "exec"), _w)
WSPRE, SHR, HK, C2, WCOM, FCOM, FRC, TPL, PCSS, WSRC, RCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM", "FRC", "TPL", "PCSS", "WSRC", "RCOM"])
PCSS += "\n" + rx(HERE, "ws", "paper.css")
T = "/interactive-tools/stage-4/measurement-space/"; QU = "/online-quizzes/stage-4/measurement-space/area-of-shapes/"
HB_, WH_, HF_, HD_ = [f'<a href="{T}{p}/">{t}</a>' for p, t in [("how-big-is-a-hectare", "How Big Is a Hectare?"), ("which-height-goes-with-it", "Which Height Goes with It?"), ("how-many-formulas", "How Many Formulas Do You Need?"), ("how-do-you-see-it", "How Do You See It?")]]
QL_ = lambda p, t: f'<a href="{QU}{p}.html">{t}</a>'
WS = {
 "units-and-heights": dict(core="uah", eng=["eq", "un", "hb", "wh"], makers=["p3_shapes.js", "p3_units.js", "q_un.js", "q_bh.js"], own="uah.js", title="Units and Heights",
   desc="Differentiated A4 worksheets on units of area, and the base and height of triangles and parallelograms (Stage 4, MA4-ARE-C-01): how many small squares fill a big one, areas to draw on centimetre squares, changing mm², cm², m², hectares and km², choosing a unit and saying why, comparing areas, units in real jobs, heights to draw with a set square at their true size, which line is the height, choosing the lengths that you need, any side as the base, a frame that leans and a stack that slides, triangles with a given area, working backwards, mistakes to put right, making one to fit, fluency, and two triangles to cut out and fold. Every page has an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {HB_} and {WH_}, and their Student Quizzes ({QL_("units-of-area", "Units of Area")} and {QL_("base-height-and-any-side", "Base, Height and Any Side")}). Stage 4, <b>MA4-ARE-C-01</b>. An area is a number of squares. Any side can be the base, and each side has its own height.',
   lv="<b>Sweet</b>: squares that you can count, and only the lengths that you need. <b>Mild</b>: cm² and m², shapes that are turned, and a length that you don’t need. <b>Medium</b>: hectares and km², heights outside the shape, and working backwards. <b>Spicy</b>: no pictures to start from, three heights, and “explain it”.",
   space="<b>Faded by level</b>: tables and frames at Sweet and Mild; lines at Medium and Spicy.",
   types="Units come first (A to I), then <b>heights</b> (J to Q). <b>A</b> and <b>J</b> are the ones to start with: fill a big square, and draw a height with a set square. B, J, M, O and U are drawn at their <b>true size</b>: print at 100% (not “fit to page”), and have rulers and set squares ready. U (two triangles to cut out and fold) is off until ticked.",
   ex="The worked example is about changing a unit, the area of a triangle, or both, to go with the sections that are ticked.",
   fad=("tables and frames to finish, then lines", "Always the tables and frames"),
   sets=[("A,B", "What an area is"), ("C,D,E", "Change the unit"), ("F,G", "Choose a unit"), ("H,I", "Compare, and jobs"), ("J,K", "Find the height"), ("L", "Areas"), ("M,N,O", "Draw and measure"), ("P,Q", "Backwards, twice as big"), ("R,S", "Explain it, make your own"), ("U", "Cut out and fold"), ("", "A bit of everything")]),
 "kites-and-composite-shapes": dict(core="kcs", eng=["eq", "hf", "hd"], makers=["p3_shapes.js", "p5_drag.js", "p3_comp.js", "p6_cut.js", "q_kt.js", "q_cs.js"], own="kcs.js", title="Kites and Composite Shapes",
   desc="Differentiated A4 worksheets on the area of kites, rhombuses, trapeziums and composite shapes (Stage 4, MA4-ARE-C-01): a rectangle to draw round a kite, a different shape with the same area, areas from the diagonals and from the middle width, choosing the lengths that you need, shapes to draw with a given area, missing lengths, matching a sum with a cut, cuts to draw on centimetre squares, one shape cut two ways, lengths that aren’t written, joining pieces, taking a piece away, moving a piece, jobs and costs, working backwards, parts that are counted twice, mistakes to put right, making one to fit, and fluency. Every page has an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {HF_} and {HD_}, and their Student Quizzes ({QL_("kites-rhombuses-and-trapeziums", "Kites, Rhombuses and Trapeziums")} and {QL_("composite-shapes", "Composite Shapes")}). Stage 4, <b>MA4-ARE-C-01</b>. Look for a rectangle with the same area. One shape has one area, however you see it.',
   lv="<b>Sweet</b>: shapes on squares, and cuts that make rectangles. <b>Mild</b>: triangles and trapeziums as pieces, lengths that you don’t need, and pieces taken away. <b>Medium</b>: cuts that take some thinking, costs, and working backwards. <b>Spicy</b>: shapes with no level side, parts counted twice, and “explain it”.",
   space="<b>Faded by level</b>: frames at Sweet and Mild; lines at Medium and Spicy.",
   types="Kites, rhombuses and trapeziums come first (A to H), then <b>shapes made of shapes</b> (I to S). <b>A</b> and <b>J</b> are the ones to start with: draw the box round a kite, and draw your own cuts. A, G, J, K, L, S and U are on centimetre squares at their <b>true size</b>: print at 100% (not “fit to page”), and have rulers ready. Any cut that works is right: the key shows one way.",
   ex="The worked example is about a kite, a shape that is cut into pieces, or both, to go with the sections that are ticked.",
   fad=("frames to finish, then lines", "Always the frames"),
   sets=[("A,B", "Look for a rectangle"), ("C,D", "Kites and trapeziums"), ("E,F", "Which lengths, which way"), ("G,H", "Draw one, missing lengths"), ("I,J", "See it, cut it"), ("K,L", "Two ways, one area"), ("M,N", "Join the pieces"), ("O,P", "Take away, move"), ("Q", "Jobs"), ("R,S", "Backwards, counted twice"), ("T,U", "Explain it, make your own"), ("", "A bit of everything")]),
}
for name, w in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", w["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + RCOM + rx(HERE, "ws", "acom.js") + "\n" + rx(HERE, "ws", w["own"])
    body = ("  /* =====================================================================\n"
            f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/area-4-quiz/build.py: the engines of the teaching tools, cut from their pages and\n"
            "     wrapped; the quizzes' question makers; then the linear, functions, fractions and ratios families' ws\n"
            f"     files, and this family's ws/{w['own']}. Change a tool's maths or these files, then re-run build.py\n"
            f"     and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(w["eng"]) + C2 + mk_ + own).replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {name}: two things called {twice}")
    open(os.path.join(WSRC, f"_{w['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", w["title"]).replace("@DESC@", w["desc"]).replace("@SUBTITLE@", w["sub"]).replace("@LEVELNOTE@", w["lv"]).replace("@SPACENOTE@", w["space"]).replace("@TYPENOTE@", w["types"]).replace("@EXNOTE@", w["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: " + w["fad"][0]).replace("Always the frames", w["fad"][1])
         .replace("/*@PAPER_CSS@*/", PCSS))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in w["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", w["core"], len(body))
