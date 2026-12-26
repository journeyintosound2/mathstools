#!/usr/bin/env python3
"""Build the Income Tax and Take-home Pay student quiz.

    python3 tools/income-tax-quiz/build.py          (from the repo root, or anywhere)

quiz.js  = quiz-src.js with the teaching tool's engine put in at /*@ENGINE@*/.
           The engine is cut from tools/tool-shell/src/income-tax.html by its section comments
           (the tax rates and PAYG coefficients, the people and receipts, the question maker,
           prep() and the step builder, the graph with its zoom and marker) and given a few small
           hooks (each asserted), so a fix in the tool reaches the quiz the next time this runs.
quiz.css = base.css (the quiz look shared with the other Stage 5 money quizzes) + quiz-extra.css.
The shell page gets ?v= stamps (first 8 of the md5) for both.
"""
import hashlib, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "income-tax.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "number")
NAME = "income-tax"
ENG = os.path.join(OUT, NAME + "-quiz")

t = open(TOOL, encoding="utf-8").read()

def cut(start, end):
    i = t.index(start); j = t.index(end, i)
    return t[i:j]

parts = [
    cut("  /* ---------------- money: dollars", "  /* ---------------- state ----------------"),
    cut("  /* ---------------- questions ----------------", "  /* ---------------- the question card ----------------"),
    cut("  /* ---------------- SVG helpers ----------------", '  const bsvg = $("board");'),
    cut("  const SHOP = {", "  function receiptHTML("),
]
eng = "\n".join(parts)

def sub(old, new, n=1):
    global eng
    c = eng.count(old)
    if c != n:
        sys.exit(f"build.py: expected {n} of {old[:70]!r}, found {c} (did the tool change?)")
    eng = eng.replace(old, new)

# names: no one twice in a paper of ten
sub("""  function who(x, avoid){
    let name = pick(NAMES); for(let t = 0; t < 6 && (name === S.lastName || (avoid && avoid.includes(name))); t++) name = pick(NAMES);
    if(!avoid) S.lastName = name;""", """  function who(x, avoid){
    let name, t = 0; do { name = pick(NAMES); } while((RECENT.includes(name) || (avoid && avoid.includes(name))) && ++t < 40);
    RECENT.unshift(name); RECENT.length = Math.min(RECENT.length, 8);""")
# every string drawn on the graph passes through MASK (the tick labels on the axes do not: they are only a scale)
sub("    t.textContent = str; return t;", "    t.textContent = RAWTXT ? str : MASK(str); return t;")
sub("    const w = tw(s, size, font, 800) + size * .9, h = size * 1.5;", "    s = MASK(s); const w = tw(s, size, font, 800) + size * .9, h = size * 1.5;")
sub("txt(gG, mL - 8, py(v), lab(v, sc, sc ? step / per : step)", "rawTxt(gG, mL - 8, py(v), lab(v, sc, sc ? step / per : step)")
sub("txt(gG, px(t), xRow, s, 11.5 * tf, RC[i]", "rawTxt(gG, px(t), xRow, s, 11.5 * tf, RC[i]")
sub("txt(gG, rt ? px(t) + 4 : px(t) - 4, mT + 9 * tf, s, 11 * tf, RC[i]", "rawTxt(gG, rt ? px(t) + 4 : px(t) - 4, mT + 9 * tf, s, 11 * tf, RC[i]")
sub('txt(gG, px(v), xRow, s, 11.5 * tf, "var(--line-soft)"', 'rawTxt(gG, px(v), xRow, s, 11.5 * tf, "var(--line-soft)"')

src = open(os.path.join(HERE, "quiz-src.js"), encoding="utf-8").read()
assert src.count("/*@ENGINE@*/") == 1
js = src.replace("/*@ENGINE@*/", eng.strip("\n"))
js = calc.js(js)
css = open(os.path.join(HERE, "base.css"), encoding="utf-8").read() + "\n" + open(os.path.join(HERE, "quiz-extra.css"), encoding="utf-8").read()
css = calc.css(css)

os.makedirs(ENG, exist_ok=True)
open(os.path.join(ENG, "quiz.js"), "w", encoding="utf-8").write(js)
open(os.path.join(ENG, "quiz.css"), "w", encoding="utf-8").write(css)
v = lambda s: hashlib.md5(s.encode("utf-8")).hexdigest()[:8]
shell = open(os.path.join(HERE, "shell.html"), encoding="utf-8").read()
shell = calc.html(shell)
shell = shell.replace("@CSSV@", v(css)).replace("@JSV@", v(js))
open(os.path.join(OUT, NAME + ".html"), "w", encoding="utf-8").write(shell)
print("built quiz.js", len(js), "quiz.css", len(css), NAME + ".html", len(shell))
