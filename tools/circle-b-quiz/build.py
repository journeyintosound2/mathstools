#!/usr/bin/env python3
"""Build the four Tangents and Secants student quizzes and the bank of the worksheet creator
(Stage 5 Path, MA5-CIR-P-01, "Prove and apply tangent and secant properties").

    python3 tools/circle-b-quiz/build.py          (from the repo root, or anywhere)
    python3 tools/worksheet-frame/rebuild.py . tangents-and-secants        (FROM THE REPO ROOT)
    node tools/build-pwa.mjs

It shares the quiz itself (the card, the marking, the model panel, the certificate) with Chords and Angles in Circles:
tools/circle-a-quiz/parts/c*.js, and lib.py, which cuts a teaching tool's engine out of its tool-shell source. A change
to a shared part means running BOTH build.py files. This folder has only what is new:
    parts/b1_head.js    what these quizzes are          parts/b4_items.js   the reasons, the slips, the hints
    parts/m_tan.js      Tangents                        parts/m_seg.js      The Alternate Segment
    parts/m_prod.js     Products of Lengths             parts/b6_plans.js   the papers
    parts/b10_names.js  the words                       extra.css           the equation buttons, the segments
Two engines:  ENG.jt = Just Touching: Tangents to a Circle     ENG.spr = Same Product: Chords, Secants and Tangents
Each page loads only the engines it needs: cbq/quiz-<scope>.js (tan, seg: jt; prod: spr; mix: both). CSS: cbq/quiz.css.
The worksheet bank: tools/worksheet-frame/src/_ccb_core.js = both engines, all the makers, circle-a-quiz/ws/common.js,
ws/circles.js. The page source (tools/worksheet-frame/src/tangents-and-secants.html) comes from the Data page template.
"""
import hashlib, os, re, sys
sys.dont_write_bytecode = True
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
CA = os.path.join(ROOT, "tools", "circle-a-quiz")
sys.path.insert(0, CA)
from lib import engine, tool_css
DQA = os.path.join(ROOT, "tools", "data-quiz")
PYQ = os.path.join(ROOT, "tools", "pythagoras-quiz")
OUT = os.environ.get("CBQ_OUT") or os.path.join(ROOT, "online-quizzes", "stage-5", "measurement-space", "tangents-and-secants")
ENGD = os.path.join(OUT, "cbq")
BOARD = ["buildSteps", "sceneAt", "renderBoard", "renderSprite", "layoutBoard", "tipOf", "declutter", "derive", "makeQ", "makeUse", "proveQ", "makeAsk", "RS", "CONF", "reasonText", "USE", "FAMS",
         "onC", "dirV", "add2", "sub2", "mul2", "norm", "vs", "isInt", "PT", "ANG", "NUM", "LV", "WHY", "UN", "CM", "CEN"]
TOOLS = {
  "jt": ("just-touching.html", ["clashR", "DG", "tanPts", "tanV", "st90", "tPair", "TWO", "SAT", "twoT", "triIn"] + BOARD, ['HIDE("tip:" + id, NB(tip))', 'HIDE("v:" + key, lab)', 'HIDE("v:" + key, h)']),
  "spr": ("same-product.html", ["NAMES", "CHS", "SECS", "TSEC", "powP", "cen3"] + BOARD, ['HIDE("tip:" + id, NB(tip))', 'HIDE("v:" + key, lab)', 'HIDE("v:" + key, h)'])
}
ENGS = {k: engine(k, f, need, hooks) for k, (f, need, hooks) in TOOLS.items()}
rd = lambda *p: open(os.path.join(HERE, *p), encoding="utf-8").read()
ca = lambda *p: open(os.path.join(CA, *p), encoding="utf-8").read()
TOOLCSS = tool_css("same-product.html")

C1 = ca("parts", "c1_head.js")
HEAD = rd("parts", "b1_head.js") + C1[C1.index("(() => {\n"):].replace(
    'tool:"circles-chords-and-angles-mixed-student-quiz", title:"Chords and Angles in Circles: Mixed", short:"Mixed", mastery:"circles-chords-and-angles-mixed"',
    'tool:"circles-tangents-and-secants-mixed-student-quiz", title:"Tangents and Secants: Mixed", short:"Mixed", mastery:"circles-tangents-and-secants-mixed"')
assert "tangents-and-secants-mixed" in HEAD
COMMON = lambda: HEAD + ca("parts", "c2_engine.js") + ca("parts", "c3_inputs.js") + ca("parts", "c4_items.js") + rd("parts", "b4_items.js")
TAIL = lambda: rd("parts", "b6_plans.js") + "".join(ca("parts", p) for p in ["c6_paper.js", "c7_model.js", "c8_marking.js", "c9_card.js"]) + rd("parts", "b10_names.js") + ca("parts", "c10_end.js")
MAKERS = {"tan": "m_tan.js", "seg": "m_seg.js", "prod": "m_prod.js"}
NEEDS = {"tan": ["jt"], "seg": ["jt"], "prod": ["spr"], "mix": ["jt", "spr"]}

def bundle(scope):
    src = COMMON() + "".join(rd("parts", MAKERS[s]) for s in (["tan", "seg", "prod"] if scope == "mix" else [scope])) + TAIL()
    assert src.count("/*@ENGINES@*/") == 1
    return src.replace("/*@ENGINES@*/", "const ENG = {};\n" + "".join(ENGS[k] for k in NEEDS[scope]))

# ---------- the worksheet: its bank, then its page ----------
def worksheet():
    A = open(os.path.join(CA, "build.py"), encoding="utf-8").read()
    i = A.index('WSPRE = """') + len('WSPRE = """'); WSPRE = A[i:A.index('"""', i)]
    HIDEBLK = C1[C1.index("function hideFor"):C1.index("const HOOK = ")]
    C2 = ca("parts", "c2_engine.js"); C2 = C2[C2.index("/* @WS@"):]
    body = ("  /* =====================================================================\n"
        "     TANGENTS AND SECANTS — THE WORKSHEET'S BANK (built file: do not edit)\n"
        "     Written by tools/circle-b-quiz/build.py: the teaching tools' engines, cut from their tool-shell\n"
        "     sources and wrapped (ENG.jt Just Touching, ENG.spr Same Product); the quizzes' question makers;\n"
        "     then circle-a-quiz/ws/common.js and draw.js, and ws/circles.js. Change a tool's maths or these files, then\n"
        "     re-run build.py and tools/worksheet-frame/rebuild.py . tangents-and-secants\n"
        "     ===================================================================== */\n"
        + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, redraw:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS.values()) + WSPRE + C2 + ca("parts", "c3_inputs.js") + ca("parts", "c4_items.js") + rd("parts", "b4_items.js")
        + "".join(rd("parts", p) for p in MAKERS.values()) + ca("ws", "common.js") + ca("ws", "draw.js") + rd("ws", "circles.js"))
    WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
    open(os.path.join(WSRC, "_ccb_core.js"), "w", encoding="utf-8").write(body)
    exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"), dict(ROOT=ROOT, DQA=DQA, WSRC=WSRC, TOOLCSS=TOOLCSS, PCSS_A=ca("ws", "paper.css"), PCSS_B=rd("ws", "paper.css")))
if os.path.exists(os.path.join(HERE, "ws", "circles.js")): worksheet()

# ---------- the quizzes ----------
css = (open(os.path.join(DQA, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(DQA, "quiz-extra.css"), encoding="utf-8").read() + "\n"
       + open(os.path.join(PYQ, "extra.css"), encoding="utf-8").read() + "\n" + TOOLCSS + "\n" + ca("extra.css") + "\n" + rd("extra.css"))
os.makedirs(ENGD, exist_ok=True)
open(os.path.join(ENGD, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
JS = {}
for scope in ["tan", "seg", "prod", "mix"]:
    JS[scope] = bundle(scope)
    open(os.path.join(ENGD, f"quiz-{scope}.js"), "w", encoding="utf-8").write(JS[scope])

PAGES = [
  ("tangents", "tan", "Tangents",
   "Ten questions on tangents to a circle, Sweet to Spicy: how many tangents through a point, a tangent is perpendicular to the radius, the two tangents from an external point are equal, the triangle and the quadrilateral they make, a triangle round a circle, circles that cross and circles that touch, a tangent to two circles, lengths with Pythagoras' theorem and with x, always, sometimes or never, and spot the mistake. The answer and the reason are marked separately."),
  ("the-alternate-segment", "seg", "The Alternate Segment",
   "Ten questions on the angle between a tangent and a chord, Sweet to Spicy: click the alternate segment, which angle is equal, can we use the fact here, one and two steps, the obtuse angle, the angle at the centre, a diameter, a parallel chord, a cyclic quadrilateral, angles written with x, always, sometimes or never, and spot the mistake. The answer and the reason are marked separately."),
  ("products-of-lengths", "prod", "Products of Lengths",
   "Ten questions on intersecting chords, secants and tangents, Sweet to Spicy: choose the equation, then find the length; the part inside the circle, a chord cut in half, the radius, two products in one question, lengths written with x (quadratic equations at Spicy), always, sometimes or never, and spot the mistake. The equation, the length and the reason are marked separately."),
  ("tangents-and-secants-mixed", "mix", "Tangents and Secants: Mixed",
   "Ten questions mixing tangents, the alternate segment, and products of lengths, Sweet to Spicy. The answer and the reason are marked separately."),
]
shell = ca("shell.html")
for a, b, n in [('href="caq/quiz.css', 'href="cbq/quiz.css', 1), ('src="caq/quiz-', 'src="cbq/quiz-', 1),
                ('<path d="M13 46A24 24 0 0 0 51 46" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/><path d="M13 46L34 7L51 46" fill="none" stroke="#7c3aed" stroke-width="2.2" stroke-linejoin="round"/><text x="33.5" y="25" ',
                 '<path d="M2 55H62" fill="none" stroke="#a16207" stroke-width="2.6" stroke-linecap="round"/><path d="M32 55L53 19L14 15Z" fill="none" stroke="#7c3aed" stroke-width="2.2" stroke-linejoin="round"/><text x="45" y="51" ', 1)]:
    assert shell.count(a) == n, a; shell = shell.replace(a, b)
for slug, scope, title, desc in PAGES:
    short = "Tangents and Secants, Mixed" if scope == "mix" else title
    h = (shell.replace("@TITLE@", title).replace("@SHORT@", short).replace("@SCOPE@", scope).replace("@SLUG@", slug)
         .replace("@DESC@", desc).replace("@CSSV@", v(css)).replace("@JSV@", v(JS[scope])))
    assert h.count("cloudflareinsights") == 1, "exactly one Cloudflare line"
    left = re.findall(r"@[A-Z]+@", h)
    assert not left, left
    p = os.path.join(OUT, slug + ".html")
    old = open(p, encoding="utf-8").read() if os.path.exists(p) else None
    if old and "<!-- mmt-links:quiz -->" in old:
        a = old.index("<!-- mmt-links:quiz -->"); b = old.index("<!-- /mmt-links:quiz -->") + len("<!-- /mmt-links:quiz -->")
        h = h.replace("<!-- mmt-links:quiz --><!-- /mmt-links:quiz -->", old[a:b])
    open(p, "w", encoding="utf-8").write(h)
print("built", ", ".join(f"quiz-{s}.js {len(j)}" for s, j in JS.items()), "quiz.css", len(css), "+", len(PAGES), "pages")
