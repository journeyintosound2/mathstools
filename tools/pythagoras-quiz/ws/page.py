# the two worksheet creators: their banks and their page sources (run by build.py)
PBQ, CHQ = T_("probability-b-quiz"), T_("chance-quiz")
_c = open(os.path.join(CHQ, "ws", "page.py"), encoding="utf-8").read(); _cut = 'T = "/interactive-tools/'
if _c.count(_cut) != 1: sys.exit("ws/page.py: tools/chance-quiz/ws/page.py has changed")
exec(compile(_c[:_c.index(_cut)], "tools/chance-quiz/ws/page.py", "exec"))          # what every bank begins with, the fractions family's card with chance's changes, and every paper's style
FRC = re.sub(r"\bnmH\(", "nmHR(", re.sub(r"\bnmT\(z\)", "nmTR(z)", FRC))          # a root in a list or on a line
for a, b in [(".test(s.tpl) ? w + t : t + w;", ".test(s.tpl) ? w + t : w + t;"),                    # the working goes above the answer
             ("(s.L ? s.L.map(z => z.k === \"t\" ? z.t : nmTR(z)).join()", "(s.L ? s.L.map(nmTR).sort().join()"),      # the same cards in another order are the same question
             ("const tplP = (s0, key) => { if(s0.over) return ovP(s0, key);", 'const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); if(s0.tpl.includes("|")) return s0.tpl.split("|").map(t => tplP(Object.assign({}, s0, { tpl:t }), key)).join("");'),      # working in several lines
             ("wls(f.n != null ? f.n :", 'wls(s.t === "num" && s.tpl.includes("|") ? 0 : f.n != null ? f.n :'),
             ('/[?:=]$/.test(lab)', '/[?:=…]$/.test(lab)'), ('TICKS(lab + (/[?:]$/.test(lab)', 'TICKS(lab + (/[?:…]$/.test(lab)'), ('RING(lab + (/[?:]$/.test(lab)', 'RING(lab + (/[?:…]$/.test(lab)'),
             ('${+h + 30}"`), .172, 150);', '${+h + 30}"`), .25, 150);')]:                                      # a longer number line
    if FRC.count(a) != 1: sys.exit(f"ws/page.py: the fractions family's paper has changed: {a!r} × {FRC.count(a)}")
    FRC = FRC.replace(a, b)
assert "map(nmT)" not in FRC and "nmHR(" in FRC and "nmTR(" in FRC
T = "/interactive-tools/stage-4/measurement-space/"; QU = "/online-quizzes/stage-4/measurement-space/squares-on-the-sides/"
A_ = lambda p, t: f'<a href="{T}{p}/">{t}</a>'
Q_ = lambda p, t: f'<a href="{QU}{p}.html">{t}</a>'
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "squares-on-dot-paper": dict(core="sdp", makers=["q_sa.js"], own="sdp.js", title="Squares and Square Roots on Dot Paper",
   desc="Differentiated A4 worksheets on the areas of squares and their sides (Stage 4, MA4-PYT-C-01 and MA4-IND-C-01): upright and tilted squares on dot paper, cut off the corners, draw a square of a given area at true size, from the area back to the side, between two whole numbers, square roots on a number line, twice as long and twice as big, which areas can be made, spot the mistake, two investigations, a page to cut out, and centimetre dot paper. Sweet to Spicy, with an answer key. For teachers.",
   sub=f'Printable A4 worksheets from the teaching tool {A_("how-big-is-the-square", "How Big Is the Square?")}, with a Student Quiz ({Q_("squares-areas-and-sides", "Squares, Areas and Sides")}). Stage 4, <b>MA4-PYT-C-01</b> and <b>MA4-IND-C-01</b>. A square has an area, and a square root is the length of its side.',
   lv="<b>Sweet</b>: upright squares, halves to count, whole sides. <b>Mild</b>: tilted squares, and sides between two whole numbers. <b>Medium</b>: exact roots, and decimals. <b>Spicy</b>: sides given as roots, work backwards, and explain.",
   space="<b>Faded by level</b>: boxes at Sweet and Mild; lines at Medium and Spicy.",
   types="Areas come first (A to D), then back to the side (E to H), then thinking about both (I to L). M, N, O and P are pages to do: two investigations, a page to cut out and <b>centimetre dot paper</b>. M to Q are off until ticked. Dots in C, N and P are 1 cm apart when you print at 100%.",
   ex="The worked example finds a tilted square by taking off its corners. With only E to H ticked it goes from an area back to a side.",
   sets=[("A,B", "How big is it?"), ("C,D", "Draw it"), ("E,F", "Back to the side"), ("G,H", "Roots on a line"), ("I", "Twice as long"), ("J", "Which areas?"), ("K,L", "Explain it"), ("M", "Investigate: every size"), ("N", "Investigate: across and up"), ("O", "Cut out: two into one"), ("P", "Dot paper"), ("", "A bit of everything")]),
 "squares-on-the-sides": dict(core="sqs", makers=["q_sa.js", "q_th.js", "q_fs.js", "q_ra.js", "q_mx.js"], own="sqs.js", title="Pythagoras’ Theorem",
   desc="Differentiated A4 worksheets on Pythagoras’ theorem as a fact about areas (Stage 4, MA4-PYT-C-01): the hypotenuse, the missing square, draw the squares on dot paper, the theorem in words and letters, find the hypotenuse, find a shorter side, exactly and as a decimal, is it a right angle, Pythagorean triads, stories to draw first, triangles to find, join or take away, spot the mistake, pieces to cut out, and a sheet for testing the corners in your room. Sweet to Spicy, with an answer key. For teachers.",
   sub=f'Printable A4 worksheets from the teaching tools {A_("squares-on-the-sides", "Squares on the Sides")}, {A_("the-missing-square", "The Missing Square")}, {A_("is-the-corner-right", "Is the Corner Right?")} and {A_("the-short-cut", "The Short Cut")}, and their Student Quizzes ({Q_("the-theorem", "The Hypotenuse and the Theorem")}, {Q_("find-a-side", "Find a Side")}, {Q_("right-angled", "Right-Angled?")}). Stage 4, <b>MA4-PYT-C-01</b>. Areas join; sides don’t.',
   lv="<b>Sweet</b>: the squares are drawn, and the sides are whole. <b>Mild</b>: the squares are drawn, with less help, and roots are exact. <b>Medium</b>: only the triangle, and decimals. <b>Spicy</b>: roots, two steps, and explain.",
   space="<b>Faded by level</b>: boxes on the squares at Sweet; lines at Medium and Spicy.",
   types="The squares come first (A to F), then a missing side (G to I), then the converse (J and K), then problems (L to N). Q is a page to <b>cut out</b>, R a <b>recording sheet</b> for the corners in your room, and S <b>goes further</b> than the dot points: shapes that aren’t squares. Q to T are off until ticked. G, H, I, J and L need a calculator at Medium and Spicy.",
   ex="The worked example finds a hypotenuse, area first. With only J and K ticked it tests a corner.",
   sets=[("A,B", "The three squares"), ("C,D", "Draw them"), ("E,F", "Say the theorem"), ("G,H", "Find a side"), ("I", "Exact and about"), ("J,K", "Is it a right angle?"), ("L,M", "Problems"), ("N", "Which way in?"), ("O,P", "Explain it"), ("Q", "Cut out"), ("R", "Test your room"), ("S", "Going further"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["pics.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "tapped", "p4_sq.js"] + W["makers"])
    own = WCOM + FCOM + FRC + PRB_ + rd("ws", "pyw.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/pythagoras-quiz/build.py: the pictures (pics.js) and the quizzes' question\n"
            "     makers (paper needs no engine); then the linear family's ws/common.js, the functions family's\n"
            f"     ws/fcom.js, the fractions family's ws/frc.js, Multistage Probability's ws/prob.js, and this family's ws/pyw.js and ws/{W['own']}.\n"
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
         .replace("/*@PAPER_CSS@*/", PCSS))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + btn(W["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", W["core"], len(body))
