# the two worksheet creators: their banks and their page sources (run by build.py)
_p = rf("ws", "page.py"); _cut = 'WSRC = os.path.join('
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/fractions-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "LQ": LQ, "FQ": FQ, "part": part, "rd": lambda *p: part(p[-1])}
exec(compile(_p[:_p.index(_cut)], "tools/fractions-quiz/ws/page.py", "exec"), _w)          # what every bank begins with, the linear family's card, the functions family's tables
WSPRE, SHR, HK, C2, WCOM, FCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM"])
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = "\n".join(open(os.path.join(d, "ws", "paper.css"), encoding="utf-8").read() for d in (DQA, LQ, FQ, FRQ, PAQ, HERE))
FRC = rf("ws", "frc.js")
for a, b in [("  const tplP = (s, key) => { let t = s.tpl;", "  const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); const s = plW(s0); let t = s.tpl;"),                 # numbers written on a picture
             ("  function bdP(s, key){\n", '  function bdP(s, key){\n    if(s.t === "pk") return pkP(s, key);\n'),                                                                # things to shade or ring
             ("|| s.t === \"cf\" && s.rows.some(", "|| !!s.over && s.over.P.W > 460 || s.t === \"cf\" && s.rows.some("),
             ("wls(f.n != null ? f.n : L >= 2 ? 2 : 1)", "wls(f.n != null ? f.n : s.over ? 0 : L >= 2 ? 2 : 1)"),
             ("/^\\s*(@0@)\\s*$/.test(s.tpl)", "/^\\s*@0@[ a-z]*$/.test(s0.tpl)"), ("/^\\s*@0@\\s*$/.test(s.tpl)", "/^\\s*@0@[ a-z]*$/.test(s.tpl)"),                                    # a blank with a word after it
             ('s.opts.map(z => z.h)', 's.opts.map(z => z.h && z.h.svg ? picS(z.h.svg, .15, 46) : z.h)')]:                                   # a picture to choose
    if FRC.count(a) != 1: sys.exit(f"ws/page.py: frc.js has changed: {a!r} × {FRC.count(a)}")
    FRC = FRC.replace(a, b)
PRB_ = re.sub(r"\bplS\b", "whS", ra("ws", "prob.js"))
assert PRB_.count("P.aria), .172)") == 1
PRB_ = PRB_.replace("P.aria), .172)", "P.aria), P.W < 385 ? .2 : .172)")
assert PRB_.count("nbS(x, y, vs(f.ans, 4), key") == 1
PRB_ = PRB_.replace("nbS(x, y, vs(f.ans, 4), key", "nbS(x, y, vs(f.ans, 4) + (/%<\\/text>/.test(P.s) ? \"%\" : \"\"), key")                                                     # p4_people.js has a plS of its own
T = "/interactive-tools/stage-5/statistics-probability/"; QU = "/online-quizzes/stage-5/statistics-probability/venn-diagrams-tables-and-claims/"
A_ = lambda p, t: f'<a href="{T}{p}/">{t}</a>'
Q_ = lambda p, t: f'<a href="{QU}{p}.html">{t}</a>'
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "venn-diagrams-and-two-way-tables": dict(core="vtt", eng=["vd", "sp", "to"], makers=["q_vn.js", "q_tw.js", "q_ao.js"], own="vtt.js", title="Venn Diagrams and Two-way Tables",
   desc="Differentiated A4 worksheets on Venn diagrams and two-way tables (Stage 5, MA5-PRO-P-01): sort numbers into two and three circles, find the rule, which picture tells the truth, read and fill in Venn diagrams and two-way tables, set symbols, change one picture into the other, and, or and not, mutually exclusive events, the chance of this or that, the fewest and the most, spot the mistake, a survey of your own and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {A_("venn-diagrams", "Venn Diagrams: Guess My Rules")}, {A_("same-people-two-pictures", "Same People, Two Pictures")} and {A_("this-that-or-both", "This, That or Both?")}, and their Student Quizzes ({Q_("venn-diagrams-and-sets", "Venn Diagrams and Sets")}, {Q_("two-way-tables", "Two-way Tables")}, {Q_("and-or-not", "And, Or, Not")}). Stage 5, <b>MA5-PRO-P-01</b>. One place for everybody, and the whole circle counts.',
   lv="<b>Sweet</b>: small crowds, and some done for you. <b>Mild</b>: more to fill in, and ‘not’. <b>Medium</b>: three circles, percentages and symbols. <b>Spicy</b>: work back from what you know, and explain.",
   space="<b>Faded by level</b>: boxes at Sweet and Mild; lines, and reasons to write, at Medium and Spicy.",
   types="Sorting comes first (A to C), then Venn diagrams (D to F), two-way tables (G, H), both at once (I), and then chances (J to M). The sorting reviews factors, multiples, primes, shapes and expressions. <b>Ask your own class</b> (P) is a page to do. P and Q are off until ticked.",
   ex="The worked example fills in a Venn diagram. With only the tables ticked it fills in a table, with only A and B it sorts four numbers, and with only J to O it counts winning tickets.",
   sets=[("A,B,C", "Sort and choose"), ("D,E", "Venn diagrams"), ("G,H", "Two-way tables"), ("I", "The same people"), ("F", "Set symbols"), ("J,K,L", "Or, and what is counted twice"), ("M,N,O", "Explain it"), ("P", "Ask your class"), ("", "A bit of everything")]),
 "conditions-and-claims": dict(core="cac", eng=["wi", "sw", "to"], makers=["q_gv.js"], own="cac.js", title="Conditions and Claims",
   desc="Differentiated A4 worksheets on conditional statements and claims (Stage 5, MA5-PRO-P-01): who is still in, a chance when we know something, turned round, if and then, the language of given, of and knowing that, does knowing change it, percentages of a group, from a table to a tree diagram, false alarms, judge a claim and write the reason, mend a claim, what else we need to know, spot the mistake, find a claim of your own and fluency. Sweet to Spicy, with sentence starters and an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {A_("who-is-it", "Who Is It?")} and {A_("says-who", "Says Who?")}, and their Student Quiz ({Q_("given-that", "Given That")}). Stage 5, <b>MA5-PRO-P-01</b>. Given means that only these people count now. Every claim is made up.',
   lv="<b>Sweet</b>: small crowds, boxes, and sentences to finish. <b>Mild</b>: the group that counts is for you to find. <b>Medium</b>: percentages, and reasons in your own words. <b>Spicy</b>: 1000 at a time, and claims to mend.",
   space="<b>Faded by level</b>: boxes and sentence starters at Sweet, shorter starters at Mild; lines at Medium and Spicy.",
   types="Who is left comes first (A, B), then turning it round (C to E), then what a clue changes (F to I), then claims (J to L). Reasons are written as sentences, and the key has a model answer for each one. <b>A claim of your own</b> (O) is a page to do. O and P are off until ticked. G and I need a calculator at Medium and Spicy.",
   ex="The worked example asks who is still in. With only J, K and L ticked it judges a claim.",
   sets=[("A,B", "Who is still in?"), ("C,D,E", "Turned round"), ("F", "Does it help?"), ("G,H,I", "Percentages and trees"), ("J,K,L", "Judge the claim"), ("M,N", "Explain it"), ("O", "A claim of your own"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_chance.js", "p4_people.js"] + W["makers"])
    own = WCOM + FCOM + FRC + PRB_ + rd("ws", "pbb.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/probability-b-quiz/build.py: a teaching tool's engine, cut from its tool-shell source and wrapped;\n"
            "     the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js, the\n"
            f"     fractions family's ws/frc.js, Multistage Probability's ws/prob.js, and this family's ws/pbb.js and ws/{W['own']}. Change a tool's maths or these files,\n"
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
