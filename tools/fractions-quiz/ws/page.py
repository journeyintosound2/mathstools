# the two worksheet creators: their banks and their page sources (run by build.py)
WSPRE = """  const $ = id => document.getElementById(id);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const shuffle = a => { const b = a.slice(); for(let i = b.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
  const wordN = n => WORDS[n] || String(n);
  const empty = v => v == null || String(v).trim() === "";
  const CFG = { scope:"mix" };
  const reduceMotion = true;
"""
G0 = rd("parts", "p0_head.js"); SHR = G0[G0.index("/* @SHARED@"):]; SHR = SHR[SHR.index("*/") + 2:]
HK = "  const HOOK = { $:() => null, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => {} };\n"
C2 = part("c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
WCOM = open(os.path.join(LQ, "ws", "common.js"), encoding="utf-8").read()
for a, b in [("eqH(it.steps[0].L)", '""'), ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .tblP, .valT, .fQ, .fGrid, .sen, .lets, .tkR"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
n = len(re.findall(r"\bFRB\b", WCOM)); assert n == 1, n          # the linear family's box for a slope has the same name as this family's fraction with a box
WCOM = re.sub(r"\bFRB\b", "FRSL", WCOM)
FCOM = open(os.path.join(FQ, "ws", "fcom.js"), encoding="utf-8").read()
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = "\n".join(open(os.path.join(d, "ws", "paper.css"), encoding="utf-8").read() for d in (DQA, LQ, FQ))
T = "/interactive-tools/"; QU = "/online-quizzes/stage-4/number/fractions-and-decimals/"
WB_, HM_, AF_, RD_ = [f'<a href="{T}stage-4/number/{p}/">{t}</a>' for p, t in [("which-is-bigger", "Which Is Bigger?"), ("how-many-fit", "How Many Fit?"), ("adding-fractions", "Adding and Subtracting Fractions"), ("rounding-decimals", "Decimal Zoom Rounding")]]
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
WS = {
 "comparing-fractions-and-decimals": dict(core="cfd", eng=["wb", "eo"], makers=["q_cm.js", "q_mx.js"], own="cfd.js", title="Comparing and Ordering Fractions and Decimals",
   desc="Differentiated A4 worksheets on comparing and ordering fractions and decimals (Stage 4, MA4-FRC-C-01): equivalent fractions with bars to shade, the highest common factor and simplest form, mixed numbers, which fraction is bigger and why, decimals side by side, numbers on a number line above and below zero, order fractions, decimals and percentages, find a number in between, decimals that stop or repeat, exact or about, spot the mistake, fraction strips to cut out and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {WB_} and {RD_}, and their Student Quiz (<a href="{QU}compare-and-order.html">Compare and Order</a>). Stage 4, <b>MA4-FRC-C-01</b>. Think about the size of the parts first, then count them.',
   lv="<b>Sweet</b>: bars to shade and lines to read. <b>Mild</b>: count both in the same parts. <b>Medium</b>: say why first, and below zero. <b>Spicy</b>: find numbers that fit, and explain.",
   space="<b>Faded by level</b>: bars and boxes at Sweet and Mild; lines, and reasons to write, at Medium and Spicy.",
   types="The same amount comes first (A to C), then which is bigger (D to H), then two ways to write one amount and when to round (I, J). <b>Fraction strips</b> (N) is a page to cut out. N, O and P are off until ticked. No section needs a calculator, but J is quicker with one at Medium and Spicy.",
   ex="The worked example compares two fractions that are both one part short of 1. With only A to C ticked it writes a fraction in smaller parts.",
   sets=[("A,B", "Equal amounts"), ("C,I", "Mixed numbers and decimals"), ("D,E", "Which is bigger?"), ("F,G,H", "On a line, in order"), ("J,K", "Exact or about, around us"), ("L,M", "Explain it"), ("N", "Fraction strips to cut out"), ("", "A bit of everything")]),
 "operating-with-fractions-and-decimals": dict(core="ofd", eng=["hm", "mx"], makers=["q_mn.js", "q_md.js", "q_mx.js"], own="ofd.js", title="Operating with Mixed Numbers, Fractions and Decimals",
   desc="Differentiated A4 worksheets on adding, subtracting, multiplying and dividing mixed numbers, fractions and decimals (Stage 4, MA4-FRC-C-01): take a fraction from a whole number, count up, missing numbers and pyramids, more or less than you started with, multiply on squares, how many fit, why dividing by a fraction is multiplying by it turned over, estimate then calculate, problems, fractions in equations, probability and area, spot the mistake, pieces to cut out and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools {AF_} (its tabs Mixed numbers and From a whole) and {HM_}, and their Student Quizzes (<a href="{QU}mixed-numbers-and-from-a-whole.html">Mixed Numbers and From a Whole</a>, <a href="{QU}multiply-and-divide.html">Multiply and Divide</a>). Stage 4, <b>MA4-FRC-C-01</b>. Decide about how big the answer is before you work it out.',
   lv="<b>Sweet</b>: bars and squares, with a box for every step. <b>Mild</b>: cut one whole up, and count in the same parts. <b>Medium</b>: some is left over, and less is printed. <b>Spicy</b>: work backwards, and explain.",
   space="<b>Faded by level</b>: a box for each step at Sweet and Mild; lines at Medium and Spicy.",
   types="Adding and taking away come first (A to F), then multiplying and dividing (G to L). Adding and subtracting fractions less than 1 has <a href=\"/worksheet-creators/stage-4/number/adding-subtracting-fractions.html\">a worksheet creator of its own</a>. <b>Pieces to cut out</b> (Q) is a page to do. Q, R and S are off until ticked. Only L asks for a calculator, at Medium and Spicy.",
   ex="The worked example takes one mixed number from another. With only G to L or Q ticked it counts how many pieces fit.",
   sets=[("A,B,C", "Mixed numbers, + and −"), ("D,E,F", "Look first, find an easier way"), ("G,H,I", "Multiply"), ("J,K", "Divide"), ("L,M", "Estimate, and around us"), ("N", "In other topics"), ("O,P", "Explain it"), ("Q", "Pieces to cut out"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js"] + W["makers"]); own = WCOM + FCOM + rd("ws", "frc.js") + rd("ws", W["own"])
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/fractions-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, the functions family's ws/fcom.js,\n"
            f"     and this family's ws/frc.js and ws/{W['own']}. Change a tool's maths or these files, then re-run build.py and\n"
            f"     tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines(W["eng"]) + C2 + mk_ + own)
    body = body.replace("/*@ENGINES@*/", "")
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
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", W["core"], len(body))
