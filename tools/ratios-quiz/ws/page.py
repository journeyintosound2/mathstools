# the worksheet creator: its bank and its page source (run by build.py)
FRQ = os.path.join(ROOT, "tools", "fractions-quiz"); FQ = os.path.join(ROOT, "tools", "functions-quiz")
rx = lambda d, *p: open(os.path.join(d, *p), encoding="utf-8").read()
_p = rx(FRQ, "ws", "page.py"); _cut = "WSRC = os.path.join("
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/fractions-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "LQ": LQ, "FQ": FQ, "part": part, "rd": lambda *p: part(p[-1])}
exec(compile(_p[:_p.index(_cut)], "tools/fractions-quiz/ws/page.py", "exec"), _w)          # what every bank begins with, the linear family's card, the functions family's tables
WSPRE, SHR, HK, C2, WCOM, FCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM"])
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = rx(DQA, "ws", "page.html"); PCSS = "\n".join(rx(d, "ws", "paper.css") for d in (DQA, LQ, FQ, FRQ, HERE))
_w = '  const whyLine = h => `<div class="keyWhy ind">${h}</div>`;'
if WCOM.count(_w) != 1: sys.exit("ws/page.py: common.js has changed: whyLine")
WCOM = WCOM.replace(_w, rd("ws", "gap.js") + _w.replace("${h}", "${gapP(h)}"))
FRC = rx(FRQ, "ws", "frc.js"); _a = "const q = fromQ(it, sig, o); if(used.has(q.sigK)) continue;"
if FRC.count(_a) != 1: sys.exit(f"ws/page.py: frc.js has changed: {_a!r} × {FRC.count(_a)}")
FRC = FRC.replace(_a, _a.replace("fromQ", "fromR"))
T = "/interactive-tools/stage-4/ratios-rates/"; QU = "/online-quizzes/stage-4/ratios-rates/"
HM_, WB_ = [f'<a href="{T}{p}/">{t}</a>' for p, t in [("how-many-times-as-much", "How Many Times as Much?"), ("stacked-bar-ratio", "What Is One Box Worth?")]]
QL_ = lambda *L: ", ".join(f'<a href="{QU}{p}.html">{t}</a>' for p, t in L)
WS = {
 "stacked-bar-ratio": dict(core="sbr", eng=["hm", "wb"], makers=["q_cs.js", "q_rp.js"], own="rwb.js", title="Ratios with Bars",
   desc="Differentiated A4 ratio worksheets on the stacked bar model (Stage 4, MA4-RAT-C-01): write a ratio and draw it, how many more or how many times, equivalent ratios, simplest form, a part of the whole, comparing mixes, where an amount goes, sharing an amount, one part known, the difference known, drawing the bars yourself, mixes and ratios that change, scales, and mistakes to put right. With an answer key that fills every box.",
   sub=f'Printable A4 worksheets from the teaching tools {HM_} and {WB_}, and their Student Quizzes ({QL_(("comparing-and-simplifying-ratios", "Comparing and Simplifying Ratios"), ("stacked-bar-ratio", "Ratio Problems"))}). Stage 4, <b>MA4-RAT-C-01</b>. Every ratio is boxes of the same size: find what the amount goes with, then what one box is worth.',
   lv="<b>Sweet</b>: the bars are drawn, with the amount on them. <b>Mild</b>: the bars are drawn, and the student puts the amount on. <b>Medium</b>: the student draws the bars, with three shares and different units. <b>Spicy</b>: fractions, before and after, and a total or a ratio to find first.",
   space="<b>Faded by level</b>: bars to write in at Sweet and Mild; a box to draw them in from Medium.",
   types="Comparing comes first (A to F), then <b>problems on the bars</b> (G to K), then where they turn up (L to N). <b>K</b> is the one that matters most: a student who can draw the bars owns the model. Q is off until ticked. Only the maps in M, from Medium, are easier with a calculator.",
   ex="The worked example shares $60 in the ratio 2 : 3. With only A to F ticked, it joins boxes to simplify a ratio.",
   sets=[("A,B", "What is a ratio?"), ("C,D", "The same ratio"), ("E,F", "Parts and mixes"), ("G", "Where does it go?"), ("H,I,J", "Total, part, difference"), ("K,N", "Draw it and use it"), ("L", "Mixes and changes"), ("M", "Scales"), ("O,P", "Explain it, make your own"), ("", "A bit of everything")]),
}
CY_, IW_ = [f'<a href="{T}{p}/">{t}</a>' for p, t in [("can-you-stack-them", "Can You Stack Them?"), ("is-it-worth-it", "Is It Worth It?")]]
WS["rates-and-distance-time-graphs"] = dict(core="rdt", eng=["cy", "iw"], makers=["g_pad.js", "p3_rates.js", "q_ru.js", "q_br.js", "q_dt.js"], own="rdt.js", title="Rates and Distance–Time Graphs",
   desc="Differentiated A4 worksheets on rates and distance–time graphs (Stage 4, MA4-RAT-C-01): ratio or rate, what goes with 1, double number lines and ratio tables to fill in, using a rate, the same rate in different units with km/h and m/s, best buys, speed, distance and time, rates people use, stories that aren’t rates, reading a distance–time graph, the speed of each part, graphs and stories, graphs to draw, two people on one graph, mistakes to put right, and lines to cut out and slide. With an answer key that fills every box and draws every graph.",
   sub=f'Printable A4 worksheets from the teaching tools {CY_} and {IW_}, and their Student Quizzes ({QL_(("rates-and-their-units", "Rates and Their Units"), ("best-buys-speed-and-other-rates", "Best Buys, Speed and Other Rates"), ("distance-time-graphs", "Distance–Time Graphs"))}). Stage 4, <b>MA4-RAT-C-01</b>. Every double number line is one line, with one amount above it and the other below.',
   lv="<b>Sweet</b>: whole numbers, with every line and table drawn. <b>Mild</b>: dollars and cents, half hours, and what 100 g costs. <b>Medium</b>: the student chooses the method, uses minutes, and changes km/h to m/s. <b>Spicy</b>: more than one step, offers, the way home, and when two people meet.",
   space="<b>Faded by level</b>: lines and frames to fill in at Sweet and Mild; from Medium, more room for working.",
   types="Rates and their units come first (A to F), then <b>best buys, speed and other rates</b> (G to J), then <b>graphs</b> (K to O). <b>N</b> is the one that matters most for the graphs: a student who can draw one from a story can read one. R (lines to cut out and slide) and S are off until ticked. A calculator helps in F, G and I from Medium.",
   ex="The worked example finds what goes with 1 hour. With only graphs ticked, it finds the speed of one part of a trip.",
   fad=("lines and frames to fill in, then room for working", "Always the lines"),
   sets=[("A,B", "What is a rate?"), ("B,C,D", "Lines and tables"), ("E,F", "Use it, change its units"), ("G", "Best buys"), ("H", "Speed"), ("I,J", "Real rates, or not"), ("K,L", "Read a graph"), ("M,N", "Stories and drawing"), ("O", "Two people, whole trips"), ("P,Q", "Explain it, make your own"), ("R", "Cut out and slide"), ("", "A bit of everything")])
for name, w in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", w["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + rd("ws", "rcom.js") + rd("ws", w["own"])
    body = ("  /* =====================================================================\n"
            f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/ratios-quiz/build.py: the engines of the teaching tools, cut from their tool-shell sources\n"
            "     and wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's\n"
            f"     ws/fcom.js, the fractions family's ws/frc.js, and this family's ws/rcom.js and ws/{w['own']}. Change a tool's\n"
            f"     maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(w["eng"]) + C2 + mk_ + own).replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {name}: two things called {twice}")
    open(os.path.join(WSRC, f"_{w['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", w["title"]).replace("@DESC@", w["desc"]).replace("@SUBTITLE@", w["sub"]).replace("@LEVELNOTE@", w["lv"]).replace("@SPACENOTE@", w["space"]).replace("@TYPENOTE@", w["types"]).replace("@EXNOTE@", w["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: " + w.get("fad", ("bars to write in, then bars to draw", ""))[0]).replace("Always the frames", w.get("fad", ("", "Always the bars"))[1])
         .replace("/*@PAPER_CSS@*/", PCSS))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in w["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", w["core"], len(body))
