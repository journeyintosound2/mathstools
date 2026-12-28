# the worksheet creator: its bank and its page source (run by build.py)
rx = lambda d, *p: open(os.path.join(d, *p), encoding="utf-8").read()
# what every bank begins with, the older families' cards, tables, lines and boxes: as the equations family uses them
_p = rx(EQQ, "ws", "page.py"); _cut = 'T = "/interactive-tools/stage-4/algebra/"'
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/equations-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "ROOT": ROOT, "LQ": LQ, "HERE": EQQ, "part": part, "rd": lambda *p: rx(EQQ, *p)}
exec(compile(_p[:_p.index(_cut)], "tools/equations-quiz/ws/page.py", "exec"), _w)
WSPRE, SHR, HK, C2, WCOM, FCOM, FRC, TPL, PCSS, WSRC, RCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM", "FRC", "TPL", "PCSS", "WSRC", "RCOM"])
PCSS += "\n" + rx(HERE, "ws", "paper.css")
T = "/interactive-tools/stage-4/number/"; QU = "/online-quizzes/stage-4/number/powers-and-roots/"
LN_, MO_, HL_, IL_, PL_ = [f'<a href="{p if p[0] == "/" else T + p}">{t}</a>' for p, t in [("what-is-the-little-number-doing/", "What Is the Little Number Doing?"), ("what-is-it-made-of/", "What Is It Made Of?"), ("how-long-is-the-edge/", "How Long Is the Edge?"), ("/interactive-tools/stage-5/number/index-laws/numbers.html", "Index Laws with Numbers"), ("/interactive-tools/stage-5/number/powers-ladder/numbers.html", "The Powers Ladder with Numbers")]]
QL_ = lambda *L: ", ".join(f'<a href="{QU}{p}.html">{t}</a>' for p, t in L)
WS = {
 "powers-and-prime-factors": dict(core="ppf", eng=["eq", "ln", "mo"], makers=["p3_powers.js", "p4_tree.js", "q_pw.js", "q_pf.js"], own="pws.js", title="Powers and Prime Factors",
   desc="Differentiated A4 worksheets on powers and prime factors (Stage 4, MA4-IND-C-01): base, index and what a power means, writing powers in full and in index notation, working powers out, square and cube numbers, powers of 10, what comes first, comparing powers, missing numbers, tests for 2, 3, 4, 5, 6 and 10, prime and composite numbers, factor trees to finish and to draw, prime factors in index form, reading what goes into a number, square and cube numbers from their prime factors, mistakes to put right, making one to fit, fluency, and cards to cut out and match. Every page has an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {LN_} and {MO_}, and their Student Quizzes ({QL_(("powers-and-index-notation", "Powers and Index Notation"), ("divisibility-and-prime-factors", "Divisibility and Prime Factors"))}). Stage 4, <b>MA4-IND-C-01</b>. An index counts equal numbers that are multiplied. Prime factors are what a number is made of.',
   lv="<b>Sweet</b>: powers written in full for you, trees with some of the numbers in. <b>Mild</b>: the same frames, with less filled in. <b>Medium</b>: write it in full and draw the tree yourself. <b>Spicy</b>: larger numbers, blank lines, and “explain it”.",
   space="<b>Faded by level</b>: frames and trees to finish at Sweet and Mild; lines and space to draw at Medium and Spicy.",
   types="Powers come first (A to H), then <b>prime factors</b> (I to N). <b>A</b> and <b>L</b> are the ones to start with: what the little number counts, and what a number is made of. R (cards to cut out and match) is off until ticked. Two more pages to cut up are in the teaching tools: <b>Fold It</b> and the <b>prime tiles</b>.",
   ex="The worked example is a power, a factor tree, or both, to go with the sections that are ticked.",
   fad=("frames and trees to finish, then lines", "Always the frames"),
   sets=[("A,B", "What an index says"), ("C,D", "Work it out"), ("E", "Powers of 10"), ("F", "What comes first?"), ("G,H", "Compare, work backwards"), ("I,J", "What goes in?"), ("K,L", "Primes and trees"), ("M,N", "Use the prime factors"), ("O,P", "Explain it, make your own"), ("R", "Cut out and match"), ("", "A bit of everything")]),
 "roots-and-index-laws": dict(core="ril", eng=["eq", "hl", "il", "pl"], makers=["p3_powers.js", "p5_chart.js", "q_rt.js", "q_il.js"], own="ril.js", title="Roots and Index Laws",
   desc="Differentiated A4 worksheets on roots and the index laws with numbers (Stage 4, MA4-IND-C-01): the edge of a square and of a cube, going back from a square or a cube, drawing a square of any area on a times table chart, one decimal place without the root key, exact or about, the square and the root of a product, how far the root sign goes, square and cube numbers to sort, working out both sides, multiplying, dividing and raising powers, an index of 0, choosing the law, missing indices, which powers can’t be joined, changing the base, mistakes to put right, making one to fit, fluency, and cards to cut out and match. Every page has an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {HL_}, {IL_} and {PL_}, and their Student Quizzes ({QL_(("square-roots-and-cube-roots", "Square Roots and Cube Roots"), ("index-laws-with-numbers", "Index Laws with Numbers"))}). Stage 4, <b>MA4-IND-C-01</b>. A square root is the edge of a square. An index law is what happens to a row of equal numbers.',
   lv="<b>Sweet</b>: pictures to count, and frames to finish. <b>Mild</b>: the same frames, with less filled in. <b>Medium</b>: no pictures, so draw or write them yourself. <b>Spicy</b>: larger numbers, two steps, and “explain it”.",
   space="<b>Faded by level</b>: pictures and frames at Sweet and Mild; lines and space to draw at Medium and Spicy.",
   types="Roots come first (A to H), then the <b>index laws</b>, with numbers and no letters (I to Q). <b>C</b> and <b>I</b> are the ones to start with: a square drawn on the times table chart, and both sides worked out before there is a rule. U (cards to cut out and match) is off until ticked. The <b>times table chart</b> with squares to cut out is in How Long Is the Edge?",
   ex="The worked example is a square root, an index law, or both, to go with the sections that are ticked.",
   fad=("pictures and frames to finish, then lines", "Always the pictures and frames"),
   sets=[("A,B", "What a root asks"), ("C,D", "Between two whole numbers"), ("E", "Exact or about"), ("F,G", "Products, and how far the bar goes"), ("H", "Square and cube numbers"), ("I", "Both sides first"), ("J,K,L", "The three laws"), ("M", "An index of 0"), ("N,O", "Choose the law"), ("P,Q", "Different bases"), ("R,S", "Explain it, make your own"), ("U", "Cut out and match"), ("", "A bit of everything")]),
}
for name, w in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", w["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + RCOM + rx(HERE, "ws", "icom.js") + rx(HERE, "ws", w["own"])
    body = ("  /* =====================================================================\n"
            f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/indices-quiz/build.py: the engines of the teaching tools, cut from their tool-shell\n"
            "     sources and wrapped; the quizzes' question makers; then the linear, functions, fractions, ratios and\n"
            f"     equations families' ws files, and this family's ws/{w['own']}. Change a tool's maths or these files,\n"
            f"     then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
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
