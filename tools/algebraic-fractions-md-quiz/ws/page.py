# the worksheet creator: its bank and its page source (run by build.py)
rx = lambda d, *p: open(os.path.join(d, *p), encoding="utf-8").read()
# what every bank begins with, the older families' cards, tables, lines and boxes: as the algebra family uses them
_p = rx(ATQ, "ws", "page.py"); _cut = 'T = "/interactive-tools/stage-4/algebra/"'
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/algebra-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "ROOT": ROOT, "LQ": LQ, "EQQ": EQQ, "HERE": ATQ, "part": part, "T_": T_}
exec(compile(_p[:_p.index(_cut)], "tools/algebra-quiz/ws/page.py", "exec"), _w)
WSPRE, SHR, HK, C2, WCOM, FCOM, FRC, TPL, PCSS, WSRC, RCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM", "FRC", "TPL", "PCSS", "WSRC", "RCOM"])
PCSS += "\n" + rd("ws", "paper.css")
T = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/algebra/multiplying-and-dividing-algebraic-fractions/"
WX_ = f'<a href="{T}where-did-the-x-go/">Where Did the x Go?</a>'
QL_ = lambda p, t: f'<a href="{QU}{p}.html">{t}</a>'
WS = {
 "multiplying-and-dividing-algebraic-fractions": dict(core="mda", eng=["eq", "al", "wx"], makers=["p3_terms.js", "p5_frac.js", "q_ml.js", "q_dv.js", "q_af.js"], own="mda.js", title="Multiplying and Dividing Algebraic Fractions",
   desc="Differentiated A4 worksheets on multiplying and dividing algebraic fractions with numerical denominators (Stage 5, MA5-ALG-C-01): a part of a part of x on a strip to cut and shade, lots of a part, x times x as an area, multiplying tops and bottoms, simplifying first, how many fit, the bit left over, sharing a length and finding the whole, reciprocals, an area and one side, the same two fractions with all four operations, what will be on top, two operations, mistakes to put right, testing with a number, making one to fit, fluency, and cards to cut out and match. Every page has an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool {WX_} and its Student Quizzes ({QL_("multiplying-algebraic-fractions", "Multiplying")}, {QL_("dividing-algebraic-fractions", "Dividing")} and {QL_("algebraic-fractions-all-four", "All Four Operations")}). Stage 5, <b>MA5-ALG-C-01</b>. Is the answer a length, an area, or how many fit? That tells you where the x goes.',
   lv="<b>Sweet</b>: one part of x at a time, with pictures to shade. <b>Mild</b>: more than one part, and a ruler to cut the pictures up. <b>Medium</b>: x² and xy, simplest form, and less to help. <b>Spicy</b>: undo it, compare two, and “explain it”.",
   space="<b>Faded by level</b>: pictures and frames at Sweet and Mild; lines and space to draw at Medium and Spicy.",
   types="Multiplying comes first (A to E), then <b>dividing</b> (F to J) and <b>all four operations</b> (K to M). <b>A</b> and <b>F</b> are the ones to start with: a part of a part, and how many fit. R (cards to cut out and match) is off until ticked.",
   ex="The worked example is multiplying, dividing, or all four, to go with the sections that are ticked.",
   fad=("pictures and frames to finish, then lines", "Always the pictures and frames"),
   sets=[("A,B", "Parts and lots"), ("C", "Two lengths"), ("D,E", "Multiply"), ("F,G", "How many fit"), ("H", "Share it, find the whole"), ("I", "Turn it over"), ("J", "Area and one side"), ("K,L", "All four"), ("M", "Two operations"), ("N,O,P", "Explain it, make your own"), ("R", "Cut out and match"), ("", "A bit of everything")]),
}
for name, w in WS.items():
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + RCOM + rx(ATQ, "ws", "acom.js") + rd("ws", w["own"])
    body = ("  /* =====================================================================\n"
            f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/algebraic-fractions-md-quiz/build.py: the engine of the teaching tool, cut from its\n"
            "     tool-shell source and wrapped; the quizzes' question makers; then the linear, functions, fractions,\n"
            f"     ratios, equations and algebra families' ws files, and this family's ws/{w['own']}. Change the tool's\n"
            f"     maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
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
