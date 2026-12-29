# the two worksheet creators: their banks and their page sources (run by build.py)
CHQ, PYQ, PBQ = T_("chance-quiz"), T_("pythagoras-quiz"), T_("probability-b-quiz")
_c = open(os.path.join(CHQ, "ws", "page.py"), encoding="utf-8").read(); _cut = 'T = "/interactive-tools/'
if _c.count(_cut) != 1: sys.exit("ws/page.py: tools/chance-quiz/ws/page.py has changed")
exec(compile(_c[:_c.index(_cut)], "tools/chance-quiz/ws/page.py", "exec"))          # what every bank begins with, the fractions family's card with chance's changes, and every paper's style
PCSS += "\n" + open(os.path.join(PYQ, "ws", "paper.css"), encoding="utf-8").read()
FRC, PRB_ = (re.sub(r"\bplW\b", "plWz", t) for t in (FRC, PRB_))          # p4_lin.js has a plW of its own
for a, b in [("  function fromQ(it, sig, o){", "  function fromQ0(it, sig, o){"),                          # plw.js has a fromQ that knows equations and grids too
             (".test(s.tpl) ? w + t : t + w;", ".test(s.tpl) ? w + t : w + t;"),                    # the working goes above the answer
             ("const tplP = (s0, key) => { if(s0.over) return ovP(s0, key);", 'const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); if(s0.tpl.includes("<table")) return tabP(s0, key); if(s0.tpl.includes("|")) return s0.tpl.split("|").map(t => tplP(Object.assign({}, s0, { tpl:t }), key)).join("");'),
             ("wls(f.n != null ? f.n :", 'wls(s.t === "num" && (s.tpl.includes("|") || s.tpl.includes("<table")) ? 0 : f.n != null ? f.n :')]:
    if FRC.count(a) != 1: sys.exit(f"ws/page.py: the fractions family's paper has changed: {a!r} × {FRC.count(a)}")
    FRC = FRC.replace(a, b)
T = "/interactive-tools/stage-4/algebra/"; QU = "/online-quizzes/stage-4/algebra/patterns-and-lines/"
A_ = lambda p, t: f'<a href="{T}{p}/">{t}</a>'
Q_ = lambda p, t: f'<a href="{QU}{p}.html">{t}</a>'
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "points-and-patterns": dict(core="ptp", makers=["q_pt.js", "q_pr.js"], own="ptp.js", title="Points and Patterns",
   desc="Differentiated A4 worksheets on the number plane and growing patterns (Stage 4, MA4-LIN-C-01): read and plot points that aren't on the grid lines, corners and scales, what a set of points has in common, draw the next figure and figure 0, tables, rules in words and as equations, far figures and back again, first or zero, spot the mistake, a pattern of your own on dot paper, a hiding game for two and blank number planes. Sweet to Spicy, with an answer key. For teachers.",
   sub=f'Printable A4 worksheets from the teaching tools {A_("whats-between", "What’s Between?")} and {A_("what-is-figure-0", "What Is Figure 0?")}, with two Student Quizzes ({Q_("points-on-the-plane", "Points on the Plane")}, {Q_("patterns-and-rules", "Patterns and Rules")}). Stage 4, <b>MA4-LIN-C-01</b>. A point is a pair of numbers, and a pattern is a start and a step.',
   lv="<b>Sweet</b>: whole numbers and halves, and patterns that grow. <b>Mild</b>: all four quadrants, and figure 0. <b>Medium</b>: tenths, below zero, going down. <b>Spicy</b>: work out the scale, gaps in tables, two ideas at once.",
   space="<b>Faded by level</b>: boxes at Sweet and Mild; lines at Medium and Spicy.",
   types="A to G are about <b>points</b>, and H to N about <b>patterns</b>. Only ask for the points if the patterns come later. P, Q and R are pages to do: a pattern of your own on dot paper, a <b>hiding game</b> for two, and blank number planes. P to S are off until ticked.",
   ex="The worked example builds a rule from a pattern of figures. With only A to G ticked it reads a point.",
   sets=[("A,B,C", "Points"), ("D,E", "Which is which?"), ("F,G", "Scales and rules"), ("H", "Draw the next one"), ("I,J", "Figure 0 and the rule"), ("K,L", "Far, back, first or zero"), ("M,N", "Going down, or not steady"), ("O", "Explain it"), ("P", "Make a pattern"), ("Q", "Hide and find"), ("R", "Number planes"), ("", "A bit of everything")]),
 "lines-and-where-they-meet": dict(core="lwm", makers=["q_pr.js", "q_fw.js", "q_ls.js", "q_mx.js"], own="lwm.js", title="Lines and Where They Meet",
   desc="Differentiated A4 worksheets on linear relationships (Stage 4, MA4-LIN-C-01): one relationship as a number pattern, a table, a set of pairs, a graph and an equation, find the start and the step in each, from an equation to a graph and back, which one is lying, room for one more point, above or below a line, solve with a graph, dots or a line, a step race, where two lines meet, which deal is better, spot the mistake, a card sort to cut out and grid paper. Sweet to Spicy, with an answer key. For teachers.",
   sub=f'Printable A4 worksheets from the teaching tools {A_("where-is-the-3", "Where Is the 3?")}, {A_("room-for-one-more", "Is There Room for One More?")} and {A_("whos-in-front", "Who’s in Front?")}, with two Student Quizzes ({Q_("one-relationship-five-ways", "One Relationship, Five Ways")}, {Q_("lines-and-solutions", "Lines and Solutions")}). Stage 4, <b>MA4-LIN-C-01</b>. The same start and the same step, in five places.',
   lv="<b>Sweet</b>: whole numbers that go up. <b>Mild</b>: halves, and lines that go down. <b>Medium</b>: below zero. <b>Spicy</b>: gaps in tables, work backwards, and lines that meet between whole numbers.",
   space="<b>Faded by level</b>: tables to fill and boxes at Sweet and Mild; lines at Medium and Spicy.",
   types="A to H go from any <b>one of the five ways</b> to any other. I to L are about <b>one line</b>: every point on it is a solution. M to P are about <b>two lines</b>. S is a page of cards to <b>cut out and sort</b>, and T is grid paper. S to U are off until ticked.",
   ex="The worked example goes from a table to an equation and a graph. With only M to P ticked it finds where two lines meet.",
   sets=[("A", "All five ways"), ("B", "The start and the step"), ("C,D", "Equation and graph"), ("E,F", "Match, and who is lying"), ("G,H", "Change it, and stories"), ("I,J", "On the line, or not"), ("K", "Solve with a graph"), ("L", "Dots, or a line"), ("M,N", "Races and meeting places"), ("O,P", "Two lines, two deals"), ("Q,R", "Explain it"), ("S", "Cut out and sort"), ("", "A bit of everything")]),
}
_p = os.path.join(ROOT, "interactive-tools", "stage-4", "algebra", "visual-patterns", "patterns.js"); VPV = hashlib.md5(open(_p, encoding="utf-8").read().encode("utf-8")).hexdigest()[:8]
if C2.count('stroke="${PLN.grid}" stroke-width="1"') != 1: sys.exit("ws/page.py: c2_engine.js: the grid has changed")
C2 = C2.replace('stroke="${PLN.grid}" stroke-width="1"', 'stroke="#aebbca" stroke-width="1"')          # a grid that is written on has to survive the photocopier
for x, y in [("Math.max(24, 10 + 7.2 *", "Math.max(24, 10 + (o.look ? f * .56 : 7.2) *"), ("b = o.look ? 27", "b = o.look ? f * 1.6 + 7")]:          # a close look has bigger numbers on paper
    if C2.count(x) != 1: sys.exit(f"ws/page.py: c2_engine.js: {x!r} has changed")
    C2 = C2.replace(x, y)
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["pics.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "tapped", "p4_lin.js"] + W["makers"])
    for x, y in [("fs:o.fs || 13 };\n  }", "fs:o.fs || 17 };\n  }"), ("const fs = o.fs || 15,", "const fs = o.fs || 18,"), ("sq:win[0] < 0 ? 31 : 42, fs:13 }", "sq:win[0] < 0 ? 31 : 42, fs:17 }"), ("33, fs:13 }, o);", "33, fs:16 }, o);"), ("fs:12 }), cls:\"smP\"", "fs:16 }), cls:\"smP\"")]:          # the numbers of a picture are bigger on paper
        if mk_.count(x) != (0 if "win[0] < 0" in x or "33, fs" in x else 1) and mk_.count(x) != 1: sys.exit(f"ws/page.py: the pictures have changed: {x!r} × {mk_.count(x)}")
        mk_ = mk_.replace(x, y)
    if mk_.count('y="${p1(Y(y0) + 19)}"') != 1: sys.exit("ws/page.py: pics.js: the numbers of a close look have moved")
    mk_ = mk_.replace('y="${p1(Y(y0) + 19)}"', 'y="${p1(Y(y0) + g.f * 1.15 + 6)}"')
    if W["makers"][0] == "q_pt.js":
        if mk_.count("vs(v), 14, COLF.mut") != 2: sys.exit("ws/page.py: q_pt.js: the square a point is in has changed")
        mk_ = mk_.replace("vs(v), 14, COLF.mut", "vs(v), 18, COLF.mut")
    mk_ = re.sub(r"\btn\b", "tnT", mk_)          # the functions family's paper has a tn of its own
    own = WCOM + FCOM + FRC + PRB_ + rd("ws", "plw.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/patterns-lines-quiz/build.py: the pictures (pics.js) and the quizzes' question\n"
            "     makers (paper needs no engine); then the linear family's ws/common.js, the functions family's\n"
            f"     ws/fcom.js, the fractions family's ws/frc.js, Multistage Probability's ws/prob.js, and this family's ws/plw.js and ws/{W['own']}.\n"
            f"     Change any of these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines([]) + C2 + mk_ + own).replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {name}: two things called {twice}")
    open(os.path.join(WSRC, f"_{W['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", W["title"]).replace("@DESC@", W["desc"]).replace("@SUBTITLE@", W["sub"]).replace("@LEVELNOTE@", W["lv"])
         .replace("@SPACENOTE@", W["space"]).replace("@TYPENOTE@", W["types"]).replace("@EXNOTE@", W["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes, then lines").replace("Always the frames", "Always the boxes")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + btn(W["sets"]) + "          </div>\n" + a)
    i = h.index("<script>"); h = h[:i] + f'<script src="../../../interactive-tools/stage-4/algebra/visual-patterns/patterns.js?v={VPV}"></script>\n' + h[i:]
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", W["core"], len(body))
