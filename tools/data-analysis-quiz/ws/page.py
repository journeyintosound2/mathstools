# the two worksheet creators: their banks and their page sources (run by build.py)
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
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
IT = "/interactive-tools/stage-4/statistics-probability/"
QU = "/online-quizzes/stage-4/statistics-probability/analysing-data/"
WS = {
 "mean-median-mode-and-range": dict(core="mmr", eng=["wt"], makers=["m_wt.js"], page="mmr.js",
   title="Mean, Median, Mode and Range",
   desc="Differentiated A4 worksheets on the mean, median, mode and range (Stage 4, MA4-DAT-C-02), from the What’s Typical? teaching tool: share out towers, put values in order, count the modes, uniform, unimodal, bimodal and multimodal data, all four measures from a graph or a frequency table, the balance point, building data that fit the clues, missing values, what a measure tells us, finding the mistake, and using a calculator or a spreadsheet. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the <a href="{IT}whats-typical/">What’s Typical?</a> teaching tool and its Student Quiz (<a href="{QU}whats-typical.html">What’s Typical?</a>). Stage 4, <b>MA4-DAT-C-02</b>. All the data are made up.',
   lv="<b>Sweet</b>: towers and short lists, with boxes to fill. <b>Mild</b>: a zero, a mean that isn’t whole, two values in the middle. <b>Medium</b>: longer lists, graphs and tables. <b>Spicy</b>: frequency tables, and one more value that moves the mean.",
   space="<b>Faded by level</b>: at Sweet and Mild boxes for each step; from Medium lines to write on.",
   types="The order is the teaching tool’s: the mean (A), the median (B), the mode (C), the range (D), then all four together (E). F to K use them. <b>No calculator is needed at Sweet and Mild</b>, except in K, which is about using one. In G there are usually many right answers: the key gives one, and says how many there are.",
   ex="The worked example finds all four measures of one short list.",
   sets=[("A,F", "The mean"), ("B,C,D", "Median, mode, range"), ("E,K", "All four"), ("G,H", "Work backwards"), ("I,J", "Explain it"), ("", "A bit of everything")],
   a4=("Always the frames", "Always the boxes"), fd="Faded by level: boxes for each step, then lines"),
 "outliers-shape-and-conclusions": dict(core="osc", eng=["wm", "wc"], makers=["m_wm.js", "m_wc.js"], page="osc.js",
   title="Outliers, Shape and Conclusions",
   desc="Differentiated A4 worksheets on outliers, shape and conclusions (Stage 4, MA4-DAT-C-02), from the What Moves? and What Can We Conclude? teaching tools: clusters, gaps and outliers, keep it, fix it or take it out, up, down or the same for each measure, before and after, which measure to use and why, symmetrical and skewed data, comparing two sets of data, census or sample, true, false or can’t tell with evidence, estimates, and a two-page class activity: take your own random sample from a school of 120. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the <a href="{IT}what-moves/">What Moves?</a> and <a href="{IT}what-can-we-conclude/">What Can We Conclude?</a> teaching tools and their Student Quizzes (<a href="{QU}what-moves.html">What Moves?</a>, <a href="{QU}what-can-we-conclude.html">What Can We Conclude?</a>). Stage 4, <b>MA4-DAT-C-02</b>. All the data are made up.',
   lv="<b>Sweet</b>: dot plots, and choices to circle. <b>Mild</b>: all four measures, a reason for each choice. <b>Medium</b>: several values join or leave, column graphs and stem-and-leaf plots. <b>Spicy</b>: two good arguments, and statements that sound true.",
   space="<b>Faded by level</b>: at Sweet and Mild choices and a bank of reasons; from Medium lines to write on.",
   types="The order is the teaching tools’: what stands out (A, B), what moves the measures (C, D), which measure to use (E), shape (F), comparing two (G), census or sample (H, I), then conclusions (J). <b>K is a class activity on two pages, the last pages of the paper</b>: every student draws a different random sample of 10 from a made-up school of 120 and finds its mean, then the class plots all the means. No dice or cards are needed. Give everybody the same copy, because the key has the mean of every sample.",
   ex="The worked example shows what one value far from the rest does to each measure.",
   sets=[("A,B", "What stands out?"), ("C,D,E", "What moves?"), ("F,G", "Shape and comparing"), ("H,I,J", "Conclusions"), ("K", "Take your own sample"), ("", "A bit of everything")],
   a4=("Always the frames", "Always the choices and the bank"), fd="Faded by level: choices and a bank of reasons, then lines"),
}
for WNAME, P in WS.items():
    parts = ("  /* =====================================================================\n"
        f"     {P['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/data-analysis-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and wrapped;\n"
        f"     the quizzes' question makers; the drawing board; then ws/common.js and ws/{P['page']}. Change those, then re-run build.py\n"
        f"     and tools/worksheet-frame/rebuild.py . {WNAME}\n"
        "     ===================================================================== */\n"
        + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, scene:sceneFor, redraw:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS[k] for k in P["eng"]) + WSPRE + C2
        + rd("parts", "c3_inputs.js") + rd("parts", "c4_items.js") + rd("parts", "c5_pics.js") + "".join(rd("parts", m) for m in P["makers"]) + rd("ws", "common.js") + rd("ws", P["page"]))
    open(os.path.join(WSRC, f"_{P['core']}_core.js"), "w", encoding="utf-8").write(parts)
    sets = '          <div class="quick sets">Topic sets:\n' + "".join(f'            <button type="button" data-set="{a}">{b}</button>\n' for a, b in P["sets"]) + "          </div>\n"
    h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
         .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
         .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", P["fd"]).replace(*P["a4"])
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS + "\n" + "/* the tools' own rules above are for a screen; the paper's come last */\n" + open(os.path.join(ROOT, "tools", "angle-chase-quiz", "ws", "paper.css"), encoding="utf-8").read() + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1; h = h.replace(a, sets + a)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, WNAME + ".html"), "w", encoding="utf-8").write(h)
