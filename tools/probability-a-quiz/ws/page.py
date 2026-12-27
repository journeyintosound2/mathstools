# the two worksheet creators: their banks and their page sources (run by build.py)
_p = rf("ws", "page.py"); _cut = 'WSRC = os.path.join('
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/fractions-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "LQ": LQ, "FQ": FQ, "part": part, "rd": lambda *p: part(p[-1])}
exec(compile(_p[:_p.index(_cut)], "tools/fractions-quiz/ws/page.py", "exec"), _w)          # what every bank begins with, the linear family's card, the functions family's tables
WSPRE, SHR, HK, C2, WCOM, FCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM"])
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = "\n".join(open(os.path.join(d, "ws", "paper.css"), encoding="utf-8").read() for d in (DQA, LQ, FQ, FRQ, HERE))
FRC = rf("ws", "frc.js")
for a, b in [("  const tplP = (s, key) => { let t = s.tpl;", "  const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); const s = plW(s0); let t = s.tpl;"),                 # numbers written on a picture
             ("  function bdP(s, key){\n", '  function bdP(s, key){\n    if(s.t === "pk") return pkP(s, key);\n'),                                                                # things to shade or ring
             ("|| s.t === \"cf\" && s.rows.some(", "|| !!s.over || s.t === \"cf\" && s.rows.some("),
             ("/^\\s*(@0@)\\s*$/.test(s.tpl)", "/^\\s*@0@[ a-z]*$/.test(s0.tpl)"), ("/^\\s*@0@\\s*$/.test(s.tpl)", "/^\\s*@0@[ a-z]*$/.test(s.tpl)"),                                    # a blank with a word after it
             ('s.opts.map(z => z.h)', 's.opts.map(z => z.h && z.h.svg ? picS(z.h.svg, .15, 46) : z.h)')]:                                   # a picture to choose
    if FRC.count(a) != 1: sys.exit(f"ws/page.py: frc.js has changed: {a!r} × {FRC.count(a)}")
    FRC = FRC.replace(a, b)
T = "/interactive-tools/stage-5/statistics-probability/"; QU = "/online-quizzes/stage-5/statistics-probability/multistage-probability/"
A_ = lambda p, t: f'<a href="{T}{p}/">{t}</a>'
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "multistage-experiments": dict(core="mse", eng=["tw"], makers=["q_eo.js", "q_ss.js", "q_al.js", "q_mx.js"], own="mse.js", title="Multistage Experiments",
   desc="Differentiated A4 worksheets on multistage chance experiments (Stage 5, MA5-PRO-C-01): list every outcome, fill in a grid and use it, send a crowd down a tree diagram, tree diagrams with chances, a share of a share as an area, put it back or keep it, both, exactly one or none, independent and dependent events, at least one, three stages, work backwards, set a price that breaks even, spot the mistake, plan a stall and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {A_("two-shots", "Two Shots")}, {A_("does-it-remember", "Does It Remember?")} and {A_("at-least-one", "At Least One")}, and their Student Quizzes (<a href="{QU}every-outcome.html">Every Outcome</a>, <a href="{QU}a-share-of-a-share.html">A Share of a Share</a>, <a href="{QU}at-least-one.html">At Least One</a>). Stage 5, <b>MA5-PRO-C-01</b>. Start with a crowd of people, then write the chances.',
   lv="<b>Sweet</b>: whole people, and a box for every step. <b>Mild</b>: more of each tree to fill in. <b>Medium</b>: chances only, and a crowd you choose. <b>Spicy</b>: work back from the ends, and explain.",
   space="<b>Faded by level</b>: boxes at Sweet and Mild; lines, and reasons to write, at Medium and Spicy.",
   types="Every outcome comes first (A, B), then a share of a share (C to G), then what changes the chances (F, H), at least one (I) and three stages (J). <b>A stall of your own</b> (O) is a page to do. O and P are off until ticked. I needs a calculator at Medium and Spicy.",
   ex="The worked example finds the chance of exactly one of two. With only A and B ticked it counts squares on a grid, and with only I it counts who is left.",
   sets=[("A,B", "Every outcome"), ("C,D,E", "A share of a share"), ("F,H", "Put back or keep"), ("G,K", "In words, and back"), ("I,J", "At least one, three stages"), ("L", "Set the price"), ("M,N", "Explain it"), ("O", "A stall of your own"), ("", "A bit of everything")]),
 "plan-run-and-judge-a-simulation": dict(core="prs", eng=["sn"], makers=["q_al.js", "q_sm.js"], own="prs.js", title="Plan, Run and Judge a Simulation",
   desc="Differentiated A4 worksheets on simulations (Stage 5, MA5-PRO-C-01): choose a stand-in with the same chance, paint it, write a plan, read random digits, run it by hand with a tally, plot the share so far, estimate and predict, luck or a mistake, what is wrong with the plan, compare with the exact chance, collect a full set, spinners to cut out, random digits and a recording sheet. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tool {A_("stand-in", "Stand-In")} and its Student Quiz (<a href="{QU}simulations.html">Simulations</a>). Stage 5, <b>MA5-PRO-C-01</b>. A stand-in has the same chance, and one go tells the whole story once.',
   lv="<b>Sweet</b>: two in a go, with a coin, a die or ten digits. <b>Mild</b>: three in a go. <b>Medium</b>: numbers from 00 to 99, and more to decide. <b>Spicy</b>: rules of your own, and explain.",
   space="<b>Faded by level</b>: starters at Sweet and Mild; lines, and reasons to write, at Medium and Spicy.",
   types="Choosing and planning come first (A to C), then running it (D to F, K), then judging it (G to J, L). <b>Spinners to cut out</b> (M), <b>random digits</b> (N) and <b>a recording sheet</b> (O) are pages for a simulation done by hand. They are off until ticked. The digits are new each time.",
   ex="The worked example plans, runs and judges one simulation: two shots at 7 in 10.",
   sets=[("A,B", "The same chance"), ("C", "Write the plan"), ("D,E", "Run it"), ("F,G", "Estimate and predict"), ("K", "Collect a full set"), ("H,I,J,L", "Judge it"), ("M,N,O", "Do one by hand"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_chance.js"] + W["makers"])
    own = (WCOM + FCOM + FRC + rd("ws", "prob.js") + rd("ws", W["own"])).replace("stand-in", "stand\u2060-\u2060in")
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/probability-a-quiz/build.py: a teaching tool's engine, cut from its tool-shell source and wrapped;\n"
            "     the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js, the\n"
            f"     fractions family's ws/frc.js and this family's ws/prob.js and ws/{W['own']}. Change a tool's maths or these files,\n"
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
