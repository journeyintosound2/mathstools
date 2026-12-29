# the worksheet creators: their banks and their page sources (run by build.py)
IXQ = T_("indices-quiz")
rx = lambda d, *p: open(os.path.join(d, *p), encoding="utf-8").read()
# what every bank begins with, the older families' cards, tables, lines and boxes: as the indices family uses them
_p = rx(IXQ, "ws", "page.py"); _cut = 'PCSS += "\\n" + rx(HERE, "ws", "paper.css")\n'
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/indices-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "ROOT": ROOT, "LQ": LQ, "EQQ": EQQ, "HERE": IXQ, "part": part}
exec(compile(_p[:_p.index(_cut)], "tools/indices-quiz/ws/page.py", "exec"), _w)
WSPRE, SHR, HK, C2, WCOM, FCOM, FRC, TPL, PCSS, WSRC, RCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM", "FRC", "TPL", "PCSS", "WSRC", "RCOM"])
# an answer that is written: as these tools write it
_a = "gK(EQ([].concat(s.sol)[+i]))"
if RCOM.count(_a) != 1: sys.exit("ws/page.py: the line for a written answer has changed")
RCOM = RCOM.replace(_a, 'gK(KX(s, +i))')
# a slanted letter leans on the word after it ("bars of x and"): a hair of space, in the question's own words
_b = "ask:NBW(o.ask)"
if RCOM.count(_b) != 1: sys.exit("ws/page.py: the line that writes a question has changed")
RCOM = RCOM.replace(_b, 'ask:NBW(o.ask).replace(/<\\/i><\\/span> (?=[a-z(])/g, \'</i></span><b class="lsp"></b> \')')
PCSS += "\n" + rx(HERE, "ws", "paper.css")
T = "/interactive-tools/stage-4/algebra/"; QU = "/online-quizzes/stage-4/algebra/letters-and-terms/"
WN_, HW_, OM_, GW_, WG_ = [f'<a href="{T}{p}/">{t}</a>' for p, t in [("what-can-n-be", "What Can n Be?"), ("how-would-you-say-it", "How Would You Say It?"), ("does-the-order-matter", "Does the Order Matter?"), ("groups-of-what", "Groups of What?"), ("what-goes-into-every-term", "What Goes Into Every Term?")]]
QL_ = lambda p, t: f'<a href="{QU}{p}.html">{t}</a>'
WS = {
 "letters-words-and-patterns": dict(core="lwp", eng=["eq", "al", "wn", "hw"], makers=["p3_terms.js", "q_pn.js"], own="lws.js", title="Letters, Words and Patterns",
   desc="Differentiated A4 worksheets on pronumerals, algebraic notation, words and patterns (Stage 4, MA4-ALG-C-01): what a letter stands for, one number, any number or none, writing expressions the short way and in full, terms, coefficients and constants, words as expressions with a number tried first, which step comes first, saying an expression in words, stories as expressions, number patterns from an expression, mistakes to put right, making one to fit, fluency, and cards to cut out and match: a sentence, its expression, and what it is worth when n is 5. Every page has an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {WN_} and {HW_}, and their Student Quiz ({QL_("pronumerals-words-and-patterns", "Pronumerals, Words and Patterns")}). Stage 4, <b>MA4-ALG-C-01</b>. A letter stands for a number. When you aren’t sure, put a number in and see.',
   lv="<b>Sweet</b>: one operation, with a number tried first. <b>Mild</b>: two operations, two letters, and words that go the other way round. <b>Medium</b>: brackets, powers and the fraction bar. <b>Spicy</b>: stories, sentences with two meanings, and “explain it”.",
   space="<b>Faded by level</b>: a number to try first and frames to finish at Sweet and Mild; lines at Medium and Spicy.",
   types="Letters come first (A to E), then <b>words</b> (F to I) and <b>patterns</b> (J, K). <b>A</b> and <b>F</b> are the ones to start with: what a letter stands for, and trying a number before the letter. O (cards to cut out and match) is off until ticked.",
   ex="The worked example is about writing it short, words, or a pattern, to go with the sections that are ticked.",
   fad=("a number to try first, then lines", "Always the frames"),
   sets=[("A,B", "What a letter stands for"), ("C,D", "Short, and in full"), ("E", "Name the parts"), ("F,G", "Words to an expression"), ("H", "Say it back"), ("I", "Stories"), ("J,K", "Patterns"), ("L,M", "Explain it, make your own"), ("O", "Cut out and match"), ("", "A bit of everything")]),
 "laws-multiplying-and-dividing": dict(core="lmd", eng=["eq", "al", "om"], makers=["p3_terms.js", "q_md.js"], own="mds.js", title="Laws, Multiplying and Dividing",
   desc="Differentiated A4 worksheets on the laws of arithmetic with letters, and multiplying and dividing terms (Stage 4, MA4-ALG-C-01): turning a rectangle, which operations can be swapped, an easier order, grouping that matters, the same for every number or only for some, groups of a term, tiles of ab, multiplying terms, 3a × 2a beside 3a + 2a, sharing and how many fit, simple algebraic fractions, × and ÷ before + and −, missing terms, testing with a number, mistakes to put right, making one to fit, and fluency. Every page has an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool {OM_} and its Student Quiz ({QL_("multiplying-dividing-and-mixed-operations", "Multiplying, Dividing and Mixed Operations")}). Stage 4, <b>MA4-ALG-C-01</b>. A letter stands for a number. So whatever is true for every number is true for the letter.',
   lv="<b>Sweet</b>: whole numbers first, then one letter, with pictures. <b>Mild</b>: two letters, and a number to test it with. <b>Medium</b>: squares, simple fractions, and less to help. <b>Spicy</b>: what is missing, terms that won’t join, and “explain it”.",
   space="<b>Faded by level</b>: pictures and frames at Sweet and Mild; lines at Medium and Spicy.",
   types="The laws come first (A to D), then <b>multiplying</b> (E to H), <b>dividing</b> (I, J) and <b>mixed operations</b> (K). <b>A</b> and <b>F</b> are the ones to start with: turn a rectangle, and cut a rectangle into tiles.",
   ex="The worked example is multiplying terms, dividing terms, or a mixed question, to go with the sections that are ticked.",
   fad=("pictures and frames to finish, then lines", "Always the pictures and frames"),
   sets=[("A,B", "Swap them"), ("C,D", "Group them"), ("E,F", "Rows and tiles"), ("G,H", "Multiply terms"), ("I,J", "Divide terms"), ("K", "Mixed operations"), ("L,M", "Missing terms, test it"), ("N,O", "Explain it, make your own"), ("", "A bit of everything")]),
 "brackets-and-factorising": dict(core="bfz", eng=["eq", "al", "gw", "wg"], makers=["p3_terms.js", "p4_brac.js", "q_br.js", "q_fz.js"], own="bfs.js", title="Brackets and Factorising",
   desc="Differentiated A4 worksheets on brackets and factorising (Stage 4, MA4-ALG-C-01): rows of a group, which expression is always the same, the area of a rectangle in parts, expanding with a number or a letter in front, expanding then collecting like terms, quick multiplying in your head, what a term is made of, factors of a term, equal rows, taking out the highest common factor, taking out a letter, is it right and is it finished, expanding and factorising both ways, one law with numbers and letters, mistakes to put right, making one to fit, fluency, bars to cut out and deal into equal rows, and matching cards. Every page has an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {GW_} and {WG_}, and their Student Quizzes ({QL_("brackets-and-expanding", "Brackets and Expanding")} and {QL_("factorising", "Factorising")}). Stage 4, <b>MA4-ALG-C-01</b>. 3(x + 4) is 3 groups of x + 4. Factorising goes back the other way.',
   lv="<b>Sweet</b>: numbers first, then one letter, with pictures. <b>Mild</b>: a number in front of the letter, a minus sign, and the highest number that goes into both. <b>Medium</b>: a letter in every term, and less to help. <b>Spicy</b>: two pairs of brackets, three terms, a minus sign in front, and “explain it”.",
   space="<b>Faded by level</b>: pictures and frames at Sweet and Mild; lines at Medium and Spicy.",
   types="Brackets come first (A to F), then <b>factors</b> (G, H), <b>factorising</b> (I to L) and <b>both ways</b> (M, N). <b>A</b> and <b>I</b> are the ones to start with: rows of a group, and equal rows. R (bars to cut out and deal) and S (cards to cut out and match) are off until ticked.",
   ex="The worked example is expanding, expanding and collecting, or factorising, to go with the sections that are ticked.",
   fad=("pictures and frames to finish, then lines", "Always the pictures and frames"),
   sets=[("A,B", "What brackets mean"), ("C,D", "Expand"), ("E", "Expand and collect"), ("F", "Quick in your head"), ("G,H", "Factors of a term"), ("I,J", "Take out a number"), ("K,L", "Take out a letter, finish it"), ("M,N", "Both ways"), ("O,P", "Explain it, make your own"), ("R", "Cut out and deal"), ("S", "Cut out and match"), ("", "A bit of everything")]),
}
for name, w in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", w["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + RCOM + rx(HERE, "ws", "acom.js") + rx(HERE, "ws", w["own"])
    body = ("  /* =====================================================================\n"
            f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/algebra-quiz/build.py: the engines of the teaching tools, cut from their tool-shell\n"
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
