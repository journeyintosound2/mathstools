# the worksheet page's words and styles (run by build.py with ROOT, DQA, WSRC, TOOLCSS, PCSS_A, PCSS_B)
import os, re
TPL = open(os.path.join(DQA, "ws", "page.html"), encoding="utf-8").read()
PCSS = open(os.path.join(DQA, "ws", "paper.css"), encoding="utf-8").read()
T1 = "/interactive-tools/stage-5/measurement-space/just-touching/"
T2 = "/interactive-tools/stage-5/measurement-space/same-product/"
QU = "/online-quizzes/stage-5/measurement-space/tangents-and-secants/"
P = dict(
   title="Tangents and Secants",
   desc="Differentiated A4 worksheets on tangents and secants (Stage 5 Path, MA5-CIR-P-01), from the Just Touching and Same Product teaching tools: a tangent is perpendicular to the radius, two tangents from an external point, a triangle round a circle, the alternate segment, circles that cross and circles that touch, measure the products, which equation, intersecting chords, two secants, a tangent and a secant, angles and lengths with x, seven fill-the-gap proofs, always, sometimes or never, spot the mistake, and constructing the tangents with a compass. A value and a reason for every step, Sweet to Spicy, with an answer key.",
   sub=f'Printable A4 worksheets from the <a href="{T1}">Just Touching</a> and <a href="{T2}">Same Product</a> teaching tools and their Student Quizzes (<a href="{QU}tangents.html">Tangents</a>, <a href="{QU}the-alternate-segment.html">The Alternate Segment</a>, <a href="{QU}products-of-lengths.html">Products of Lengths</a>). Stage 5 Path, <b>MA5-CIR-P-01</b>. Two habits run through the paper: <b>a value, then its reason in brackets</b>, and for lengths, <b>the equation before the arithmetic</b>. The circles are drawn to scale. Print at 100% (not &ldquo;fit to page&rdquo;) for the measuring and the constructions.',
   lv="<b>Sweet</b>: one step, the usual diagram, choose the equation, a bank of reasons. <b>Mild</b>: turned diagrams, two steps, four equations to choose from. <b>Medium</b>: three steps, the radius, linear equations, reasons written. <b>Spicy</b>: a line to draw in, square roots, quadratic equations, lines only.",
   space="<b>Faded by level</b>: at Sweet and Mild a box for each value, a bank of reasons, and the equations to choose from; at Medium each step is named and you write the value and the reason; at Spicy ruled lines. The proofs fade in the same way: a few gaps and a word bank, more gaps, no bank, then whole lines to write.",
   types="The order is the teaching tools' tabs. <b>Just Touching</b>: A to F. <b>Same Product</b>: G to K. Then with x (L), proofs (M), always, sometimes or never (N), spot the mistake (O), the construction (P) and fluency (Q). E, F, G, N, P and Q are off until ticked; L needs Medium or Spicy.",
   ex="The worked example follows the sections you tick: an angle in the alternate segment found in three steps, or a length from two secants.")
SETS = ("""          <div class="quick sets">Topic sets:
            <button type="button" data-set="A,B">Two tangents</button>
            <button type="button" data-set="C,D">The alternate segment</button>
            <button type="button" data-set="E,F">Two circles</button>
            <button type="button" data-set="G,H,I,J,K">Products of lengths</button>
            <button type="button" data-set="M">Proofs</button>
            <button type="button" data-set="N,O">Talk about it</button>
            <button type="button" data-set="">A bit of everything</button>
          </div>
""")
h = (TPL.replace("@TITLE@", P["title"]).replace("@DESC@", P["desc"]).replace("@SUBTITLE@", P["sub"]).replace("@LEVELNOTE@", P["lv"])
     .replace("@SPACENOTE@", P["space"]).replace("@TYPENOTE@", P["types"]).replace("@EXNOTE@", P["ex"])
     .replace("The numbers &mdash; tick one level", "The questions &mdash; tick one level")
     .replace("Faded by level: frames at Sweet and Mild, lines at Medium and Spicy", "Faded by level: boxes and a bank of reasons, then lines")
     .replace("Always the frames", "Always the boxes and the bank")
     .replace("/*@PAPER_CSS@*/", PCSS + "\n" + TOOLCSS + "\n" + "/* the tool's own rules above are for a screen; the paper's come last */\n" + PCSS_A + "\n" + PCSS_B))
a = '          <div class="typeGrid" id="typeGrid"></div>\n'; assert h.count(a) == 1; h = h.replace(a, SETS + a)
left = [m for m in re.findall(r"@[A-Z_]+@", h) if m not in ("@FRAME_CSS@", "@HEAD@", "@FRAME_JS@", "@CORE@")]
assert not left, left
open(os.path.join(WSRC, "tangents-and-secants.html"), "w", encoding="utf-8").write(h)
