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
F0 = rd("parts", "f0_head.js"); SHR = F0[F0.index("/* @SHARED@"):]; SHR = SHR[SHR.index("*/") + 2:]
HK = "  const HOOK = { $:() => null, hide:(k, s) => s, scene:sceneFor, on:() => {}, redraw:() => {} };\n"
C2 = part("c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
WCOM = open(os.path.join(LQ, "ws", "common.js"), encoding="utf-8").read()
for a, b in [("eqH(it.steps[0].L)", "eqR(it.steps[0].R)"),
             ('readOpts:o => Object.assign(o, { space:document.getElementById("spaceSel").value }),', 'readOpts:o => { const s = document.getElementById("storySel"); STORYQ = s ? s.value : "zom"; return Object.assign(o, { space:document.getElementById("spaceSel").value, story:STORYQ }); },'),
             ('reset:() => { document.getElementById("spaceSel").value = "fade"; }', 'reset:() => { document.getElementById("spaceSel").value = "fade"; const s = document.getElementById("storySel"); if(s) s.value = "zom"; }'),
             ('if(URLP.get("key") === "1")', 'if(URLP.get("story") && document.getElementById("storySel")){ document.getElementById("storySel").value = URLP.get("story"); ch = true; }\n      if(URLP.get("key") === "1")'),
             ('".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP"', '".ptAns, .mrow, .keyAns, .mcP, .stp, .rBank, .solL, .eqP, .tblP, .valT, .lad"')]:
    if WCOM.count(a) != 1: sys.exit(f"ws/page.py: common.js has changed: {a[:70]!r} × {WCOM.count(a)}")
    WCOM = WCOM.replace(a, b)
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read() + "\n" + open(os.path.join(LQ, "ws", "paper.css"), encoding="utf-8").read()
A = "/interactive-tools/stage-5/algebra/"; QU = "/online-quizzes/stage-5/algebra/non-linear-relationships/"
btn = lambda L: "".join(f'            <button type="button" data-set="{k}">{t}</button>\n' for k, t in L)
STORYBOX = """            <div>
              <label for="storySel">The outbreak’s story</label>
              <select id="storySel">
                <option value="zom" selected>Zombies</option>
                <option value="vid">A viral video</option>
                <option value="ill">A new illness</option>
              </select>
            </div>
"""
WS = {
 "which-relationship": dict(core="wrs", eng=["am", "gs", "ob"], makers=["q_wr.js", "q_eg.js", "q_om.js"], own="wrs.js", title="Which Relationship?", story=True,
   desc="Differentiated A4 worksheets on telling linear, quadratic and exponential relationships apart (Stage 5, MA5-NLI-C-01 and MA5-NLI-C-02): take away, then divide, the same start three ways, growing tile patterns, stories from other subjects, read a graph, three graphs on one grid, sort equations, two deals, a percentage every year, colour a town, roll an outbreak with dice, doses against zombies, spot the mistake and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}add-or-multiply/">Add or Multiply?</a>, <a href="{A}growing-steps/">Growing Steps</a> and <a href="{A}outbreak/">Outbreak</a>, and their Student Quizzes (<a href="{QU}which-relationship.html">Which Relationship?</a>, <a href="{QU}outbreak-missions.html">Outbreak Missions</a>). Stage 5, <b>MA5-NLI-C-01</b> and <b>MA5-NLI-C-02</b>. What stays the same: the step, the change in the step, or the multiplier?',
   lv="<b>Sweet</b>: whole numbers, with the first boxes filled in. <b>Mild</b>: numbers that go down, and a start that isn’t 0. <b>Medium</b>: fractions and percentages, less help, and equations. <b>Spicy</b>: lists that are none of the three, and working backwards.",
   space="<b>Faded by level</b>: at Sweet the first step and the first multiplier are done; at Medium and Spicy there are lines to write on. The outbreak’s story is for K, L, M and some of N: choose zombies, a viral video or a new illness. Nobody dies in any of them.",
   types="The order is the teaching tools’: lists, patterns and stories (A to D), graphs and equations (E, F, G), money (H, I), earlier topics (J), and an outbreak (K, L, M). <b>Roll an outbreak</b> (L) is a hands-on page for pairs, with two dice. L and O are off until ticked.",
   ex="The worked example takes away, then divides.",
   sets=[("A,B,C,D", "Tell them apart"), ("E,F,G", "Graphs and equations"), ("H,I", "Money"), ("K,L,M", "An outbreak"), ("G,J", "Earlier topics"), ("", "A bit of everything")]),
 "parabolas-and-exponentials": dict(core="pae", eng=["am", "gs"], makers=["q_wr.js", "q_eg.js", "q_pb.js"], own="pae.js", title="Parabolas and Exponentials", story=False,
   desc="Differentiated A4 worksheets on parabolas and exponential graphs (Stage 5, MA5-NLI-C-01 and MA5-NLI-C-02): grow a square, plot a parabola and name its features, stretch it, flip it, lift it, read its equation, braking distances and falling balls, plot an exponential, mirror images, read its start and multiplier, doubling and halving, where a line meets a curve, fold a parabola from paper, spot the mistake and fluency. Sweet to Spicy with an answer key.",
   sub=f'Printable A4 worksheets from the teaching tools <a href="{A}growing-steps/">Growing Steps</a> and <a href="{A}add-or-multiply/">Add or Multiply?</a>, and their Student Quizzes (<a href="{QU}parabolas.html">Parabolas</a>, <a href="{QU}exponential-graphs.html">Exponential Graphs</a>). Stage 5, <b>MA5-NLI-C-01</b> and <b>MA5-NLI-C-02</b>. A parabola is found by squaring; an exponential graph by multiplying again and again.',
   lv="<b>Sweet</b>: y = x² and y = 2ˣ, whole numbers, tables that are started. <b>Mild</b>: moved up and down, and negative values of x. <b>Medium</b>: turned over, fractions, less help. <b>Spicy</b>: both at once, working backwards, and equations from two facts.",
   space="<b>Faded by level</b>: at Sweet and Mild a place for every step; at Medium and Spicy lines to work on.",
   types="Parabolas come first (A to G), then exponential graphs (H to K), then both with a line (L). <b>Fold a parabola</b> (M) is a hands-on page: students fold the paper itself. M and O are off until ticked.",
   ex="The worked example plots a parabola; with only exponential sections ticked, it plots an exponential graph.",
   sets=[("A,B,C,D", "Make a parabola"), ("E,F", "Features and equations"), ("G", "Parabolas at work"), ("H,I,J", "Exponential graphs"), ("K", "Doubling and halving"), ("L", "A line and a curve"), ("M", "Fold a parabola"), ("", "A bit of everything")]),
}
for name, W in WS.items():
    if not os.path.exists(os.path.join(HERE, "ws", W["own"])): continue
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}: THE WORKSHEET'S BANK (built file: do not edit)\n"
            "     Written by tools/nonlinear-quiz/build.py: the teaching tools' engines, cut from their tool-shell sources and\n"
            f"     wrapped; the quizzes' question makers; then the linear family's ws/common.js, ws/ncom.js and ws/{W['own']}.\n"
            f"     Change a tool's maths or these files, then re-run build.py and tools/worksheet-frame/rebuild.py . {name}\n"
            "     ===================================================================== */\n"
            + WSPRE + ("" if "q_om.js" in W["makers"] else "  let STORYQ = null;\n") + SHR + HK + "const ENG = {};\n" + engines(W["eng"]) + C2 + "".join(part(p) for p in ["f1_relations.js", "c3_inputs.js", "c4_items.js", "f2_answers.js", "f3_common.js"] + W["makers"]) + WCOM + rd("ws", "ncom.js") + rd("ws", W["own"]))
    body = body.replace("/*@ENGINES@*/", "")
    open(os.path.join(WSRC, f"_{W['core']}_core.js"), "w", encoding="utf-8").write(body)
    h = (TPL.replace("@TITLE@", W["title"]).replace("@DESC@", W["desc"]).replace("@SUBTITLE@", W["sub"]).replace("@LEVELNOTE@", W["lv"])
         .replace("@SPACENOTE@", W["space"]).replace("@TYPENOTE@", W["types"]).replace("@EXNOTE@", W["ex"])
         .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes, then lines").replace("Always the frames", "Always the boxes")
         .replace("/*@PAPER_CSS@*/", PCSS + "\n" + rd("ws", "paper.css")))
    a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1
    h = h.replace(a, '          <div class="quick sets">Topic sets:\n' + btn(W["sets"]) + "          </div>\n" + a)
    if W["story"]:
        a = '                <option value="lines">Lines only</option>\n              </select>\n            </div>\n'; assert h.count(a) == 1
        h = h.replace(a, a + STORYBOX)
    left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
    assert not left, left
    open(os.path.join(WSRC, name + ".html"), "w", encoding="utf-8").write(h)
    print("worksheet bank", W["core"], len(body))
