# the worksheet creator: its bank and its page source (run by build.py)
WSPRE = """  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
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
C1 = rd("parts", "c1_head.js"); HIDEBLK = "let MQ = null;\n" + C1[C1.index("function hideFor"):C1.index("const HOOK = ")]
C2 = rd("parts", "c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
WNAME = "angles-and-parallel-lines"
body = ("  /* =====================================================================\n"
        "     ANGLES AND PARALLEL LINES: THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/angle-chase-quiz/build.py: the teaching tool's engine, cut from its tool-shell source\n"
        "     and wrapped (ENG.ach); the quizzes' question makers; then ws/common.js and ws/angles.js. Change the\n"
        f"     tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {WNAME}\n"
        "     ===================================================================== */\n"
        + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, scene:sceneFor, open:openQ, redraw:() => {} };\n" + "const ENG = {};\n" + ENGS + WSPRE + C2 + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js") + rd("parts", "m_base.js")
        + "".join(rd("parts", p) for p in ["m_na.js", "m_pl.js", "m_rs.js"]) + rd("ws", "common.js") + rd("ws", "angles.js"))
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
open(os.path.join(WSRC, "_apl_core.js"), "w", encoding="utf-8").write(body)
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
IT = "/interactive-tools/stage-4/measurement-space/angle-chase/"
QU = "/online-quizzes/stage-4/measurement-space/angle-chase/"
P = dict(
   title="Angles and Parallel Lines",
   desc="Differentiated A4 worksheets on angle relationships (Stage 4, MA4-ANG-C-01), from the Angle Chase teaching tool: name an angle with three letters, angles in a right angle, on a straight line and at a point, vertically opposite angles, name corresponding, alternate and co-interior angles, trace and test, find x with a reason, are the lines parallel, reason it out one step at a time, angles with an equation, which line has the mistake, in context and fluency. Sweet to Spicy with an answer key and the working.",
   sub=f'Printable A4 worksheets from the <a href="{IT}">Angle Chase</a> teaching tool and its Student Quizzes (<a href="{QU}naming-and-angles-at-a-point.html">Naming and Angles at a Point</a>, <a href="{QU}parallel-lines.html">Parallel Lines</a>, <a href="{QU}reason-it-out.html">Reason It Out</a>). Stage 4, <b>MA4-ANG-C-01</b>. One idea runs through the paper: an answer is an angle <b>and the reason for it</b>.',
   lv="<b>Sweet</b>: multiples of 5, one or two steps, a bank of reasons. <b>Mild</b>: figures turned a little, and “if you can”: sometimes the lines aren’t marked parallel. <b>Medium</b>: turned further, three steps, reasons written. <b>Spicy</b>: a bend between parallel lines, equations, lines only.",
   space="<b>Faded by level</b>: at Sweet and Mild a box for each angle and a bank of reasons; at Medium each step is named and you write the angle and the reason; at Spicy ruled lines.",
   types="The order is the teaching tool’s: names (A), angles at a point (B), lines that cross (C), pairs of angles (D), parallel lines (F, G, H), reason it out (I), equations (J, Spicy only), and working to check (K). <b>Trace and test</b> (E) is a hands-on page: trace one angle, then slide and turn it to test the others, once with parallel lines and once without. E, L (in context) and M (fluency) are off until ticked.",
   ex="The worked example finds an angle in two steps, with a reason for each.")
SETS = ("""          <div class="quick sets">Topic sets:
            <button type="button" data-set="A,B,C">Names and angles at a point</button>
            <button type="button" data-set="D,F,G">Parallel lines</button>
            <button type="button" data-set="E">Trace and test</button>
            <button type="button" data-set="H">Are they parallel?</button>
            <button type="button" data-set="I,J,K">Reason it out</button>
            <button type="button" data-set="">A bit of everything</button>
          </div>
""")
h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
     .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
     .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
     .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes and a bank of reasons, then lines")
     .replace("Always the frames", "Always the boxes and the bank")
     .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS + "\n" + "/* the tool's own rules above are for a screen; the paper's come last */\n" + rd("ws", "paper.css")))
a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1; h = h.replace(a, SETS + a)
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(WSRC, WNAME + ".html"), "w", encoding="utf-8").write(h)
