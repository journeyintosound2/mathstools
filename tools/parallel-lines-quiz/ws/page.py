# the worksheet creator: its bank and its page source (run by build.py)
rx = lambda d, *p: open(os.path.join(d, *p), encoding="utf-8").read()
# what the bank begins with, the older families' cards, tables, lines and boxes: as the fractions family uses them
_p = rx(FRQ, "ws", "page.py"); _cut = 'T = "/interactive-tools/"; QU = '
if _p.count(_cut) != 1: sys.exit("ws/page.py: tools/fractions-quiz/ws/page.py has changed")
_w = {"os": os, "re": re, "sys": sys, "ROOT": ROOT, "LQ": LQ, "FQ": FQ, "DQA": DQA, "HERE": FRQ, "part": part, "rd": lambda *p: rx(FRQ, *p)}
exec(compile(_p[:_p.index(_cut)], "tools/fractions-quiz/ws/page.py", "exec"), _w)
WSPRE, SHR, HK, C2, WCOM, FCOM, TPL, PCSS, WSRC = (_w[k] for k in ["WSPRE", "SHR", "HK", "C2", "WCOM", "FCOM", "TPL", "PCSS", "WSRC"])
FRC = rx(FRQ, "ws", "frc.js"); PCSS += "\n" + rx(FRQ, "ws", "paper.css") + "\n" + rx(HERE, "ws", "paper.css")
NAME, CORE = SLUG, "pls"
TOOL_ = '<a href="/interactive-tools/stage-4/measurement-space/angles-parallel-lines/">Slide It or Turn It? Angles on Parallel Lines</a>'
QUIZ_ = f'<a href="/online-quizzes/stage-4/measurement-space/{SLUG}.html">Parallel Lines: Slide, Turn, Explain</a>'
APL_ = '<a href="/worksheet-creators/stage-4/measurement-space/angles-and-parallel-lines.html">Angles and Parallel Lines</a>'
w = dict(title="Parallel Lines: Slide, Turn, Explain",
  desc="Differentiated A4 worksheets on why angles on parallel lines are equal or add to 180° (Stage 4, MA4-ANG-C-01): a page to do with tracing paper, one angle that gives all eight, the move that takes one angle to another, sliding an angle beside its partner to make a straight line, every angle of one size, reasons to finish and to write, lines that aren’t parallel, what changes when a line moves, drawing a parallel line through a point, only two sizes, gates and streets, mistakes to put right, drawing your own, and discs to cut out when there is no tracing paper. Every page has an answer key.",
  sub=f'Printable A4 worksheets from the teaching tool {TOOL_} and its Student Quiz ({QUIZ_}). Stage 4, <b>MA4-ANG-C-01</b>. On parallel lines, one crossing is a copy of the other: slide a tracing along, or give it a half-turn, and it fits. For naming the pairs, and finding <i>x</i> with a reason, use {APL_}.',
  lv="<b>Sweet</b>: level lines, and sentences to finish. <b>Mild</b>: lines that are turned. <b>Medium</b>: lines that aren’t parallel, and reasons to write. <b>Spicy</b>: work backwards, and “explain it”.",
  space="<b>Faded by level</b>: sentences to finish at Sweet and Mild; lines at Medium and Spicy.",
  types="<b>A</b> is the one to start with: a page to do with <b>tracing paper</b>. <b>B</b> goes with it: one angle gives you all eight. G is quicker with tracing paper too, and I and M need a ruler and a protractor. N (discs to cut out) is for a class with no tracing paper, and is off until ticked. Print at 100% (not “fit to page”).",
  ex="The worked example slides an angle beside its partner, to make a straight line.",
  fad=("sentences to finish, then lines", "Always the sentences"),
  sets=[("A,B", "Trace it: one gives eight"), ("C,D", "Slide, turn, side by side"), ("E", "Every angle of one size"), ("F", "Say why it works"), ("G,H", "Not parallel, and what changes"), ("I,M", "Draw it"), ("J,K", "Two sizes, real things"), ("L", "Spot the mistake"), ("N", "Discs to cut out"), ("", "A bit of everything")])
mk_ = "".join(part(p) for p in ["c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "mkEng", "m1_lines.js", "m2_board.js", "q_pl.js"]); own = WCOM + FCOM + FRC + rx(HERE, "ws", "pls.js")
body = ("  /* =====================================================================\n"
        f"     {w['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/parallel-lines-quiz/build.py: the engine that the fractions family's cards use, the\n"
        "     quiz's figure and its question makers, then the linear, functions and fractions families' ws files,\n"
        "     and this family's ws/pls.js. Change those files, then re-run build.py and\n"
        f"     tools/worksheet-frame/rebuild.py . {NAME}\n"
        "     ===================================================================== */\n"
        + WSPRE + SHR + HK + "const ENG = {};\n" + FE.engines(["hm"]) + C2 + mk_ + own).replace("/*@ENGINES@*/", "")
top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
if twice: sys.exit(f"ws/page.py: two things called {twice}")
open(os.path.join(WSRC, f"_{CORE}_core.js"), "w", encoding="utf-8").write(body)
h = (TPL.replace("@TITLE@", w["title"]).replace("@DESC@", w["desc"]).replace("@SUBTITLE@", w["sub"]).replace("@LEVELNOTE@", w["lv"]).replace("@SPACENOTE@", w["space"]).replace("@TYPENOTE@", w["types"]).replace("@EXNOTE@", w["ex"])
     .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: " + w["fad"][0]).replace("Always the frames", w["fad"][1])
     .replace("/*@PAPER_CSS@*/", PCSS))
a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in w["sets"]) + "          </div>\n" + a)
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(WSRC, NAME + ".html"), "w", encoding="utf-8").write(h)
print("worksheet bank", CORE, len(body))
