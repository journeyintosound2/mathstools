# the worksheet creator: its bank and its page source (run by build.py)
RRQ = os.path.join(ROOT, "tools", "ratios-quiz")
rx = lambda d, *p: open(os.path.join(d, *p), encoding="utf-8").read()
# what every bank begins with, the linear family's card, the functions family's tables, the fractions family's lines and boxes: as the ratios family uses them
_p = rx(RRQ, "ws", "page.py"); _cut = 'T = "/interactive-tools/stage-4/ratios-rates/"'
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/ratios-quiz/ws/page.py has changed")
_g = {"os": os, "re": re, "sys": sys, "ROOT": ROOT, "LQ": LQ, "DQA": os.path.join(ROOT, "tools", "data-quiz"), "HERE": RRQ, "part": part, "rd": lambda *p: rx(RRQ, *p)}
exec(compile(_p[:_p.index(_cut)], "tools/ratios-quiz/ws/page.py", "exec"), _g)
WSPRE, SHR, HK, C2, WCOM, FCOM, FRC, TPL, PCSS, WSRC = (_g[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM", "FRC", "TPL", "PCSS", "WSRC"])
RCOM = rx(RRQ, "ws", "rcom.js"); PCSS += "\n" + rd("ws", "paper.css")
_a = '    if(s.t === "bd" && s.mode === "many") return'
if RCOM.count(_a) != 1: sys.exit("ws/page.py: rcom.js has changed")
RCOM = RCOM.replace(_a, '    /* something to write: a line for it, or the answer */\n    if(s.t === "mb") s.rows = null; if(s.t === "mb" && !f.steps) f.steps = (L, key) => (key || !f.n ? "" : wls(f.n)) + s.tpl.split("|").map(t => `<div class="stp ind"><span class="nwf mbL">${t.replace(/@(\\d)@/g, (m, i) => key ? gK(EQ([].concat(s.sol)[+i])) : LNF("wm"))}</span></div>`).join("");\n' + _a)
T = "/interactive-tools/stage-4/algebra/"; QU = "/online-quizzes/stage-4/algebra/solving-equations/"
IT_, KL_, WE_, TW_ = [f'<a href="{T}{p}/">{t}</a>' for p, t in [("is-it-true", "Is It True?"), ("keep-it-level", "Keep It Level"), ("whats-the-equation", "What’s the Equation?"), ("two-ways-back", "Two Ways Back")]]
QL_ = lambda *L: ", ".join(f'<a href="{QU}{p}.html">{t}</a>' for p, t in L)
WS = {
 "equations-scales-to-working": dict(core="esw", eng=["it", "kl"], makers=["p3_scales.js", "q_ec.js", "q_sc.js"], own="ews.js", title="Equations: Scales to Working",
   desc="Differentiated A4 worksheets on solving equations (Stage 4, MA4-EQU-C-01): what = says, expressions and equations, words into algebra, putting a number in, trying numbers in a table, one number, every number or none, reading and drawing scales, one move, two moves, x on both sides, brackets, which move, naming the move, equations with the same answer, working without the scales, mistakes to put right, making an equation, and scales, bags and tiles to cut out. With an answer key that fills every line.",
   sub=f'Printable A4 worksheets from the teaching tools {IT_} and {KL_}, and their Student Quizzes ({QL_(("expressions-equations-and-checking", "Expressions, Equations and Checking"), ("solving-on-the-scales", "Solving on the Scales"))}). Stage 4, <b>MA4-EQU-C-01</b>. The written working always stands beside the scales. As the levels go up, the scales go away and the working stays.',
   lv="<b>Sweet</b>: scales with bags and 1s, and working with gaps to fill. <b>Mild</b>: −1 tiles and parts of a bag, and the student writes the moves. <b>Medium</b>: the working only, with = under =. <b>Spicy</b>: brackets, answers less than 0 or not whole, and blank lines.",
   space="<b>Faded by level</b>: scales and working with gaps at Sweet and Mild; lines with an = sign at Medium; blank lines at Spicy.",
   types="What an equation says comes first (A to F), then <b>solving on the scales</b> (G to K), then <b>the working by itself</b> (L to O). <b>I</b> is the one that matters most: scales and working side by side. F, K and N need Medium or Spicy. R and S (scales, bags and tiles to cut out) are off until ticked.",
   ex="The worked example solves 3x + 2 = 14 on the scales and in writing. With only A to F ticked, it tests a number instead.",
   fad=("scales and gaps, then lines", "Always the scales"),
   sets=[("A,B", "What = says"), ("C", "Words into algebra"), ("D,E", "Check it, find it"), ("G,H", "Scales: one move"), ("I", "Two moves"), ("J", "x on both sides"), ("K,F", "Brackets, how many"), ("L,M", "The moves"), ("O", "Working only"), ("P,Q", "Explain it, make your own"), ("S", "Cut out and do"), ("", "A bit of everything")]),
 "stories-formulas-and-squares": dict(core="sfs", eng=["we", "tw"], makers=["p4_bars.js", "p5_roots.js", "q_sf.js", "q_sq.js"], own="sws.js", title="Equations: Stories, Formulas and Squares",
   desc="Differentiated A4 worksheets on equations in use (Stage 4, MA4-EQU-C-01): what x stands for in a story, bar models to label, cut up and draw, writing, solving and answering a story, choosing a formula and putting numbers in, whether an answer fits, squares drawn on a number line, why x² = c has two answers, one or none, closing in on a square root, exact and rounded answers, ax² = c, squares in formulas, mistakes to put right, and cards to cut out and match. With an answer key that fills in the same frames.",
   sub=f'Printable A4 worksheets from the teaching tools {WE_} and {TW_}, and their Student Quizzes ({QL_(("stories-and-formulas", "Stories and Formulas"), ("solving-x-squared-equals-c", "Solving x² = c"))}). Stage 4, <b>MA4-EQU-C-01</b>. A story is one amount said in two ways: a bar, then an equation. And x² is the area of a square that stands on a number line.',
   lv="<b>Sweet</b>: bars to label, working with gaps, whole-number answers. <b>Mild</b>: bars to cut up, and the student writes the moves. <b>Medium</b>: draw the bar, blank lines under =, and exact answers with √. <b>Spicy</b>: no frames, the same amount on both sides, and a minus in front.",
   space="<b>Faded by level</b>: bars and working with gaps at Sweet and Mild; lines with an = sign at Medium; blank lines at Spicy.",
   types="Stories come first (A to E), then <b>formulas</b> (F to I), then <b>x² = c</b> (J to O). <b>B</b> and <b>J</b> are the ones to start with: a bar for the story, a square for x². M needs Medium or Spicy, and a calculator. S (story, bar, equation and answer cards to cut out) is off until ticked.",
   ex="The worked example is a story, a formula or 3x² = 48, to go with the sections that are ticked.",
   fad=("bars and gaps, then lines", "Always the bars and gaps"),
   sets=[("A,B", "Story and bar"), ("C", "Once or every time"), ("D,E", "The whole story"), ("F,G,H", "Into a formula"), ("I", "Does it fit?"), ("J,K", "Why two answers?"), ("L,M", "Closing in, exact"), ("N", "ax² = c"), ("O", "Squares in formulas"), ("P,Q", "Explain it, make your own"), ("S", "Cut out and match"), ("", "A bit of everything")]),
}
for name, w in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", w["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + RCOM + rd("ws", w["own"])
    body = ("  /* =====================================================================\n"
            f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/equations-quiz/build.py: the engines of the teaching tools, cut from their tool-shell\n"
            "     sources and wrapped; the quizzes' question makers; then the linear, functions, fractions and ratios\n"
            f"     families' ws files, and this family's ws/{w['own']}. Change a tool's maths or these files, then re-run\n"
            f"     build.py and tools/worksheet-frame/rebuild.py . {name}\n"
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
