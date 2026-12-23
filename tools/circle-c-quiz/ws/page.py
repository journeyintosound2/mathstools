# the worksheet page's words and styles (run by bank.py with ROOT, DQA, WSRC, TOOLCSS, PCSS_A, PCSS_B)
import os, re
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
T1 = "/interactive-tools/stage-5/measurement-space/prove-it-in-circles/"
QU = "/online-quizzes/stage-5/measurement-space/circle-proofs/"
P = dict(
   title="Circle Proofs",
   desc="Differentiated A4 worksheets on proving circle theorems and using them (Stage 5 Path, MA5-CIR-P-01), from the Prove It in Circles teaching tool: what should I draw in, put the lines of a proof in order, prove the fifteen circle theorems with a frame that fades from gaps to blank lines, ten new results to prove, which theorem, several steps with a reason for each, a number and then x, find the flaw, and which theorems a proof may use. A printed list of the theorems, Sweet to Spicy, with an answer key.",
   sub=f'Printable A4 worksheets from the <a href="{T1}">Prove It in Circles: Circle Theorems</a> teaching tool and its Student Quizzes (<a href="{QU}which-theorem.html">Which Theorem?</a> and <a href="{QU}circle-proofs.html">Circle Proofs</a>). Stage 5 Path, <b>MA5-CIR-P-01</b>. One habit runs through the paper: <b>every line has a reason</b>, and it can use only the lines above it and theorems that are proved already.',
   lv="<b>Sweet</b>: short proofs with a few gaps and a bank of reasons, one theorem at a time. <b>Mild</b>: longer proofs, more gaps, two steps. <b>Medium</b>: every second line or reason is missing, no bank, three steps, one false line to find. <b>Spicy</b>: blank lines and nothing drawn in, two circles, and a circular argument.",
   space="<b>Faded by level</b>: a frame with gaps and a bank of reasons at Sweet and Mild; at Medium the student writes every second part; at Spicy numbered blank lines, and the figure has nothing drawn in. The list of theorems is printed at the top of page 1, and it isn't printed with J, Know the theorems.",
   types="A to D are about writing proofs, E and F about choosing theorems, G to I about what a proof is. <b>In C and D, one question is one whole proof</b>, so it takes a half or a third of a page. I and J are off until ticked.",
   ex="The worked example is the proof of the first theorem (or, with only E and F ticked, a question with three steps).")
SETS = ("""          <div class="quick sets">Topic sets:
            <button type="button" data-set="A,B,C">First proofs</button>
            <button type="button" data-set="C,D">Write proofs</button>
            <button type="button" data-set="E,F">Which theorem?</button>
            <button type="button" data-set="G,H,I">What is a proof?</button>
            <button type="button" data-set="J">Know the theorems</button>
            <button type="button" data-set="">A bit of everything</button>
          </div>
""")
LIST = """            <div>
              <label for="listSel">List of theorems on page 1</label>
              <select id="listSel">
                <option value="fade" selected>At Sweet and Mild</option>
                <option value="always">At every level</option>
                <option value="figs">At every level, with a figure for each (half a page)</option>
                <option value="never">No list</option>
              </select>
            </div>
"""
h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
     .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"]))
def sub(a, b):
    global h
    assert h.count(a) == 1, (a, h.count(a)); h = h.replace(a, b)
sub("The numbers &mdash; tick one level", "The proofs &mdash; tick one level")
sub("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: gaps and a bank, every second part, then blank lines")
sub("Always the frames", "Always gaps and a bank of reasons")
sub("Lines only", "Blank lines only")
sub("""              </select>
            </div>
          </div>
          <p class="note">""" + P["space"], """              </select>
            </div>
""" + LIST + """          </div>
          <p class="note">""" + P["space"])
sub("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS + "\n" + "/* the tool's own rules above are for a screen; the paper's come last */\n" + PCSS_A + "\n" + PCSS_B)
a = '          <div class="typeGrid" id="typeGrid"></div>\n'; sub(a, SETS + a)
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(WSRC, "circle-proofs.html"), "w", encoding="utf-8").write(h)
