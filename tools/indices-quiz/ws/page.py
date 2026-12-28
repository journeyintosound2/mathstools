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
LN_, MO_ = [f'<a href="{T}{p}/">{t}</a>' for p, t in [("what-is-the-little-number-doing", "What Is the Little Number Doing?"), ("what-is-it-made-of", "What Is It Made Of?")]]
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
}
for name, w in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", w["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + RCOM + rx(HERE, "ws", w["own"])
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
