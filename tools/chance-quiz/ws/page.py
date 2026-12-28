# the two worksheet creators: their banks and their page sources (run by build.py)
_p = rf("ws", "page.py"); _cut = 'WSRC = os.path.join('
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/fractions-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "LQ": LQ, "FQ": FQ, "part": part, "rd": lambda *p: part(p[-1])}
exec(compile(_p[:_p.index(_cut)], "tools/fractions-quiz/ws/page.py", "exec"), _w)          # what every bank begins with, the linear family's card, the functions family's tables
WSPRE, SHR, HK, C2, WCOM, FCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM"])
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = "\n".join(open(os.path.join(d, "ws", "paper.css"), encoding="utf-8").read() for d in (DQA, LQ, FQ, FRQ, PAQ, PBQ, HERE))
FRC = re.sub(r"\bOUTQ\b", "OUTZ", rf("ws", "frc.js"))          # p4_class.js has an OUTQ of its own
for a, b in [("  const tplP = (s, key) => { let t = s.tpl;", "  const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); const s = plW(s0); let t = s.tpl;"),                 # numbers written on a picture
             ("  function bdP(s, key){\n", '  function bdP(s, key){\n    if(s.t === "pk") return pkP(s, key);\n'),                                                                # things to shade or ring
             ("if(s.mode === \"ord\") return ORDP(s.L, key);", "if(s.mode === \"ord\") return s.L[0].k === \"t\" ? ORDW(s, key) : ORDP(s.L, key);"),                                       # events in words: letters to order
             ("key ? gK(ansH(s.fields[+i])) : LNF()); if(/bx n1/", "key ? gK(ansH(s.fields[+i])) : LNF(s.fields.length > 1 && stripT(s.tpl).length > 22 ? \"xs\" : \"\")); if(/bx n1/"),
             ("    return LETS(X) + `<div", "    return (X[0].k === \"t\" ? LETW(X) : LETS(X)) + `<div"),
             ("s.X.map(nmT).sort()", "s.X.map(z => z.k === \"t\" ? z.t : nmT(z)).sort()"), ("s.L.map(nmT).join()", "s.L.map(z => z.k === \"t\" ? z.t : nmT(z)).join()"),
             ("|| s.t === \"cf\" && s.rows.some(", "|| !!s.over && s.over.P.W > 460 || s.t === \"cf\" && s.rows.some("),
             ("s.opts.findIndex(z => z.ok), key) : s.t === \"num\"", "s.opts.findIndex(z => z.ok), key) + (it.sy ? QL(\"Say why.\", it.sy, key) : \"\") : s.t === \"num\""),                 # a reason to write
             ("s.t === \"cf\" && s.rows.some(r => stripT(r.h).length > 34)", "s.t === \"cf\" && (s.labs.map(z => stripT(z[1])).join(\"\").length > 26 || s.rows.some(r => stripT(r.h).length > 34))"),
             ("wls(f.n != null ? f.n : L >= 2 ? 2 : 1)", "wls(f.n != null ? f.n : s.over ? 0 : L >= 2 ? 2 : 1)"),
             ("/^\\s*(@0@)\\s*$/.test(s.tpl)", "/^\\s*@0@[ a-z]*$/.test(s0.tpl)"), ("/^\\s*@0@\\s*$/.test(s.tpl)", "/^\\s*@0@[ a-z]*$/.test(s.tpl)"),                                    # a blank with a word after it
             ('s.opts.map(z => z.h)', 's.opts.map(z => z.h && z.h.svg ? picS(z.h.svg, .15, 46) : z.h)')]:                                   # a picture to choose
    if FRC.count(a) != 1: sys.exit(f"ws/page.py: frc.js has changed: {a!r} × {FRC.count(a)}")
    FRC = FRC.replace(a, b)
PRB_ = re.sub(r"\bplS\b", "whS", ra("ws", "prob.js"))
assert PRB_.count("t.replace(/[A-Za-z][a-z’]+(?:") == 1
PRB_ = PRB_.replace("t.replace(/[A-Za-z][a-z’]+(?:", "t.replace(/(?:\\ba )?[A-Za-z][a-z’]+(?:")          # “a multiple of”: the a is a word too
assert PRB_.count("P.aria), .172)") == 1
PRB_ = PRB_.replace("P.aria), .172)", "P.aria), P.W < 385 ? .2 : .172)")
assert PRB_.count("nbS(x, y, vs(f.ans, 4), key") == 1
PRB_ = PRB_.replace("nbS(x, y, vs(f.ans, 4), key", "nbS(x, y, vs(f.ans, 4) + (/%<\\/text>/.test(P.s) ? \"%\" : \"\"), key")                                                     # p4_class.js has a plS of its own
T = "/interactive-tools/stage-4/statistics-probability/"; QU = "/online-quizzes/stage-4/statistics-probability/chance-experiments/"
A_ = lambda p, t: f'<a href="{T}{p}/">{t}</a>'
Q_ = lambda p, t: f'<a href="{QU}{p}.html">{t}</a>'
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "chance-and-complements": dict(core="cco", eng=["ai", "wg", "ee"], makers=["q_ss.js", "q_so.js", "q_ce.js"], own="cco.js", title="Chance and Complements",
   desc="Differentiated A4 worksheets on sample spaces, chance and complementary events (Stage 4, MA4-PRO-C-01): list what could happen, who is in, equally likely or not, the line from impossible to certain, which bag, change a bag to fit a chance, share out 1, could the table be right, make a table of your own, everyone else, complementary or not, take it from 1, one event in five pictures, work backwards, spot the mistake, a class game with its record sheet, and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {A_("are-you-in", "Are You In?")}, {A_("which-bag", "Which Bag?")} and {A_("everyone-else", "Everyone Else")}, and their Student Quizzes ({Q_("sample-space-and-chance", "Sample Space and Chance")}, {Q_("sharing-out-1", "Sharing Out 1")}, {Q_("complementary-events", "Complementary Events")}). Stage 4, <b>MA4-PRO-C-01</b>. All the outcomes share 1.',
   lv="<b>Sweet</b>: small sample spaces that you can see, and chances as “3 out of 8”. <b>Mild</b>: fractions from counts, and parts that aren’t equal. <b>Medium</b>: decimals and percentages, and missing chances. <b>Spicy</b>: work backwards, and explain.",
   space="<b>Faded by level</b>: boxes at Sweet and Mild; lines, and reasons to write, at Medium and Spicy.",
   types="Counting comes first (A to D), then sharing out 1 (E to I), then everyone else (J to N). <b>Are you in?</b> (Q) is a class game with a sheet to fill in. Q and R are off until ticked.",
   ex="The worked example counts who is in. With only E to I ticked it finds a missing chance, and with only J to N it takes a chance from 1.",
   sets=[("A,B,C", "Count who is in"), ("D", "Impossible to certain"), ("E,F", "Bags"), ("G,H,I", "Share out 1"), ("J,K,L", "Everyone else"), ("M,N", "Pictures, and backwards"), ("O,P", "Explain it"), ("Q", "Class game"), ("", "A bit of everything")]),
 "expected-and-observed": dict(core="exo", eng=["ct"], makers=["q_so.js", "q_eo.js", "q_mx.js"], own="exo.js", title="Expected and Observed",
   desc="Differentiated A4 worksheets on expected and observed probability (Stage 4, MA4-PRO-C-01): count it or try it, how many we expect, what we got, putting groups together, watching a share settle, fair or biased, fewer goes or more, random numbers on a calculator, use a result to predict, a stall at the fair, spot the mistake, and three recording sheets: drop it, test a paper die, and a random number machine. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool {A_("count-it-or-try-it", "Count It or Try It?")}, and for the experiments in {A_("bin-toss", "Bin Toss")} and {A_("fair-day", "Fair Day")}, with a Student Quiz ({Q_("expected-and-observed", "Expected and Observed")}). Stage 4, <b>MA4-PRO-C-01</b>. What we expect, and what we got.',
   lv="<b>Sweet</b>: one step, with counts. <b>Mild</b>: fractions, and tables with a gap. <b>Medium</b>: decimals and percentages, and groups of different sizes. <b>Spicy</b>: work backwards, judge a result, and explain.",
   space="<b>Faded by level</b>: boxes at Sweet and Mild; lines, and reasons to write, at Medium and Spicy.",
   types="Expected and observed come first (A to D), then what more goes can tell you (E to G), then random numbers and using a result (H to J). The <b>recording sheets</b> (M, N, O) are pages for an experiment of your own. M to P are off until ticked. B, C, D, H and I need a calculator at Medium and Spicy.",
   ex="The worked example compares what we expect with what we got. With only the recording sheets ticked there isn’t one.",
   sets=[("A", "Count it or try it?"), ("B,C", "Expect and observe"), ("D,E", "Put it together"), ("F,G", "Fair or biased?"), ("H", "Random numbers"), ("I,J", "Use it"), ("K,L", "Explain it"), ("M", "Record: drop it"), ("N", "Record: a paper die"), ("O", "Record: random numbers"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_chance.js", "p4_class.js"] + W["makers"])
    own = WCOM + FCOM + FRC + PRB_ + rd("ws", "chw.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/chance-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and wrapped;\n"
            "     the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js, the\n"
            f"     fractions family's ws/frc.js, Multistage Probability's ws/prob.js, and this family's ws/chw.js and ws/{W['own']}. Change a tool's maths or these files,\n"
            f"     then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(W["eng"]) + C2 + mk_ + own).replace("/*@ENGINES@*/", "")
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
