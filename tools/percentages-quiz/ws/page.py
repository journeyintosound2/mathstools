# the worksheet creator Working with Percentages: its bank and its page source (run by build.py)
_p = rf("ws", "page.py"); _cut = 'WSRC = os.path.join('
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/fractions-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "LQ": LQ, "FQ": FQ, "part": part, "rd": lambda *p: part(p[-1])}
exec(compile(_p[:_p.index(_cut)], "tools/fractions-quiz/ws/page.py", "exec"), _w)          # what every bank begins with, the linear family's card, the functions family's tables
WSPRE, SHR, HK, C2, WCOM, FCOM = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM"])
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = "\n".join(open(os.path.join(d, "ws", "paper.css"), encoding="utf-8").read() for d in (DQA, LQ, FQ, FRQ, HERE))
QU = "/online-quizzes/stage-4/number/percentages/"; name, core, title = "working-with-percentages", "wwp", "Working with Percentages"
SETS = [("A,B", "See it first"), ("C,D", "Of an amount"), ("E", "One amount out of another"), ("F,G,H", "Up and down"), ("I,J", "Back, and two changes"), ("K", "GST"), ("L,M", "Profit and loss"), ("N,O,P", "Explain it"), ("Q", "The percentage fan"), ("", "A bit of everything")]
mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "p3_pct.js", "q_pp.js", "q_ud.js", "q_gp.js"])
FRC = rf("ws", "frc.js")
for a, b in [('<span class="rbI frI0">${nmH(z)}</span>', '<span class="rbI frI0">${cdH(z)}</span>'), ('(key ? gK(nmH(z)) : LNF("xs"))', '(key ? gK(cdH(z)) : LNF("s"))'),      # cards with words on them
             ('|| s.t === "cf" && s.rows.some(', '|| s.t === "bd" && s.mode === "ord" || s.t === "cf" && s.rows.some(')]:
    if FRC.count(a) != 1: sys.exit(f"ws/page.py: frc.js has changed: {a!r} × {FRC.count(a)}")
    FRC = FRC.replace(a, b)
own = WCOM + FCOM + FRC + rd("ws", "wwp.js")
body = ("  /* =====================================================================\n"
        f"     {title.upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/percentages-quiz/build.py: the engine of 100% of What?, cut from its tool-shell source and\n"
        "     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js,\n"
        "     the fractions family's ws/frc.js and this family's ws/wwp.js. Change a tool's maths or these files, then re-run\n"
        f"     build.py and tools/worksheet-frame/rebuild.py . {name}\n"
        "     ===================================================================== */\n"
        + WSPRE + SHR + HK + "const ENG = {};\n" + engines(["pw"]) + C2 + mk_ + own).replace("/*@ENGINES@*/", "")
top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
if twice: sys.exit(f"ws/page.py: two things called {twice}")
open(os.path.join(WSRC, f"_{core}_core.js"), "w", encoding="utf-8").write(body)
h = (TPL.replace("@TITLE@", title)
     .replace("@DESC@", "Differentiated A4 worksheets on percentages (Stage 4, MA4-FRC-C-01): shade and read a percentage ruler, what is 100%, percentages, fractions and decimals of an amount, one amount as a percentage of another in the same units, percentage increase and decrease, one multiplication, percentage change, back to 100%, two changes in a row, receipts and GST, profit and loss out of the cost and the selling price, spot the mistake, a percentage fan to use with paper strips and fluency. Sweet to Spicy with an answer key.")
     .replace("@SUBTITLE@", f'Printable A4 worksheets from the teaching tool <a href="/interactive-tools/stage-4/number/percent-of-what/">100% of What?</a> and its Student Quizzes (<a href="{QU}parts-and-percentages.html">Parts and Percentages</a>, <a href="{QU}up-down-and-back-to-the-start.html">Up, Down and Back to the Start</a>, <a href="{QU}gst-profit-and-loss.html">GST, Profit and Loss</a>). Stage 4, <b>MA4-FRC-C-01</b>. Each time, ask first: a percentage of what?')
     .replace("@LEVELNOTE@", "<b>Sweet</b>: bars and tables to fill in. <b>Mild</b>: build from 10% and 5%, and match the units. <b>Medium</b>: work back, with a calculator for some. <b>Spicy</b>: two changes in one number, and explain.")
     .replace("@SPACENOTE@", "<b>Faded by level</b>: a box for each step at Sweet and Mild; lines at Medium and Spicy.")
     .replace("@TYPENOTE@", "Parts of an amount come first (A to E), then change (F to J), then money (K to M). <b>The percentage fan</b> (Q) is a page to cut and use. Q, R and S are off until ticked. Sweet and Mild need no calculator. At Medium and Spicy, use the <a href=\"/calculator/\">MMT-100AU calculator</a> or your own for C, E, F and H to M.")
     .replace("@EXNOTE@", "The worked example follows the sections you tick: a percentage of an amount, back to the price before, or the GST in a price.")
     .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes, then lines").replace("Always the frames", "Always the boxes")
     .replace("/*@PAPER_CSS@*/", PCSS))
a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in SETS) + "          </div>\n" + a)
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
print("worksheet bank", core, len(body))
