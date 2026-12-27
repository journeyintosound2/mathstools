# the two worksheet creators: their banks and their page sources (run by build.py)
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
FRC = re.sub(r"\bturnQ\b", "ytQ", FRC.replace(_a, _a.replace("fromQ", "fromI")))
T = "/interactive-tools/stage-4/number/"; QU = "/online-quizzes/stage-4/number/integers/"
HF_, WM_, WP_, WD_ = [f'<a href="{T}{p}/">{t}</a>' for p, t in [("how-far-which-way", "How Far, Which Way?"), ("what-is-the-minus-doing", "What Is the Minus Doing?"), ("why-is-it-positive", "Why Is It Positive?"), ("where-do-the-brackets-go", "Where Do the Brackets Go?")]]
QL_ = lambda *L: ", ".join(f'<a href="{QU}{p}.html">{t}</a>' for p, t in L)
WS = {
 "integers-size-order-and-stories": dict(core="iso", eng=["hf", "wm"], makers=["q_so.js", "q_ss.js", "q_mx.js"], own="iso.js", title="Integers: Size, Order and Stories",
   desc="Differentiated A4 worksheets on integers (Stage 4, MA4-INT-C-01): positive and negative integers in situations, integers on number lines, which is greater and which is further from zero, ordering, every integer that fits, what each sign means, adding with arrows, subtracting with tiles and zero pairs, missing numbers and brick walls, number sentences for stories, bank balances, spot the mistake, a number line strip to fold at zero and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {HF_} and {WM_}, and their Student Quizzes ({QL_(("size-and-order", "Size and Order"), ("signs-and-stories", "Signs and Stories"))}). Stage 4, <b>MA4-INT-C-01</b>. An integer says two things: which side of zero, and how far.',
   lv="<b>Sweet</b>: small numbers, with lines and tiles to draw on. <b>Mild</b>: scales, zero pairs and tables. <b>Medium</b>: larger numbers, and reasons. <b>Spicy</b>: back to the start of a story, and make your own.",
   space="<b>Faded by level</b>: number lines, tiles and boxes at Sweet and Mild; lines to write on at Medium and Spicy.",
   types=f"Where an integer is comes first (A to E), then what the signs do (F to J), then stories (K, L). <b>A strip to fold at zero</b> (P) is a page to cut and use. P and Q are off until ticked. No section needs a calculator. For all four operations, see <a href=\"/worksheet-creators/stage-4/number/multiplying-and-dividing-integers.html\">Multiplying and Dividing Integers</a>.",
   ex="The worked example compares two negative integers. With only F to O or Q ticked, it takes out a negative number with zero pairs.",
   sets=[("A,B", "Which side, how far"), ("C,D,E", "Greater, and in order"), ("F,G,H,I", "Add and subtract"), ("J", "Missing numbers"), ("K,L", "Stories and tables"), ("M,N,O", "Explain it, make your own"), ("P", "A strip to fold"), ("", "A bit of everything")]),
 "multiplying-and-dividing-integers": dict(core="mdi", eng=["wp", "wd"], makers=["q_md.js", "q_bo.js", "q_mx.js"], own="mdi.js", title="Multiplying and Dividing Integers",
   desc="Differentiated A4 worksheets on multiplying and dividing integers and the order of operations (Stage 4, MA4-INT-C-01): groups of a negative number, the opposite of groups, multiplication grids, dividing to undo a multiplication, the sign of three and four factors, missing numbers and product walls, rates now and ago, what comes first, brackets to put in, the fraction bar, one line for a story, estimate then calculate, spot the mistake, substitution and the number plane, and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {WP_} and {WD_}, and their Student Quizzes ({QL_(("multiplying-and-dividing", "Multiplying and Dividing"), ("order-of-operations", "Order of Operations"))}). Stage 4, <b>MA4-INT-C-01</b>. Every sign has a reason: groups, or the opposite of groups.',
   lv="<b>Sweet</b>: jumps to draw, patterns and tables. <b>Mild</b>: both signs, three factors, and which brackets are needed. <b>Medium</b>: larger numbers, reasons, and brackets to put in. <b>Spicy</b>: work backwards, two pairs of brackets, and explain.",
   space="<b>Faded by level</b>: number lines, tables and boxes at Sweet and Mild; lines to write on at Medium and Spicy.",
   types="Multiplying and dividing come first (A to H), then <b>brackets and stories</b> (I to M). Only M asks for a calculator, at Medium and Spicy: use the <a href=\"/calculator/\">MMT-100AU calculator</a> or your own. R is off until ticked. For adding and subtracting, see <a href=\"/worksheet-creators/stage-4/number/integers-size-order-and-stories.html\">Integers: Size, Order and Stories</a>.",
   ex="The worked example shows why a negative times a negative is positive. With only I to M ticked, it works out a row with brackets.",
   sets=[("A,B", "Why is it positive?"), ("C,D,E", "Multiply and divide"), ("F,G", "Missing numbers and rates"), ("I,J,K", "Brackets and fraction bars"), ("L", "One line for a story"), ("M", "Estimate, then calculate"), ("H,N,O", "Explain it"), ("P,Q", "Make your own, in other topics"), ("", "A bit of everything")])
}
for name, w in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", w["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + w["makers"]); own = WCOM + FCOM + FRC + rd("ws", "icom.js") + rd("ws", w["own"])
    body = ("  /* =====================================================================\n"
            f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/integers-quiz/build.py: the engines of the teaching tools, cut from their tool-shell sources\n"
            "     and wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's\n"
            f"     ws/fcom.js, the fractions family's ws/frc.js, and this family's ws/icom.js and ws/{w['own']}. Change a tool's\n"
            f"     maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(w["eng"]) + C2 + mk_ + own).replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {name}: two things called {twice}")
    open(os.path.join(WSRC, f"_{w['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", w["title"]).replace("@DESC@", w["desc"]).replace("@SUBTITLE@", w["sub"]).replace("@LEVELNOTE@", w["lv"]).replace("@SPACENOTE@", w["space"]).replace("@TYPENOTE@", w["types"]).replace("@EXNOTE@", w["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: pictures and boxes, then lines").replace("Always the frames", "Always the boxes")
         .replace("/*@PAPER_CSS@*/", PCSS))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in w["sets"]) + "          </div>\n" + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", w["core"], len(body))
