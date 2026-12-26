#!/usr/bin/env python3
"""Build the Paying Over Time student quiz.

    python3 tools/paying-over-time-quiz/build.py          (from the repo root, or anywhere)

quiz.js  = quiz-src.js with the teaching tool's engine put in at /*@ENGINE@*/.
           The engine is cut from tools/tool-shell/src/paying-over-time.html by its section comments
           (money and dates, the businesses and the rules, people and things, the schedules and prep(),
           the Compare options, the step builder, the staircase graph and its hover) and given a few
           small hooks (each asserted), so a fix in the tool reaches the quiz the next time this runs.
quiz.css = base.css (the quiz look shared with the other Stage 5 money quizzes) + quiz-extra.css.
The shell page gets ?v= stamps (first 8 of the md5) for both.
"""
import hashlib, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "paying-over-time.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "number")
NAME = "paying-over-time"
ENG = os.path.join(OUT, NAME + "-quiz")

t = open(TOOL, encoding="utf-8").read()

def cut(start, end):
    i = t.index(start); j = t.index(end, i)
    return t[i:j]

parts = [
    cut("  /* ---------------- money: dollars", "  /* ---------------- state ----------------"),
    cut("  /* ---------------- questions ----------------", "  /* ---------------- the question card ----------------"),
    cut("  /* ---------------- SVG helpers ----------------", '  const bsvg = $("board");'),
]
eng = "\n".join(parts)

def sub(old, new, n=1):
    global eng
    c = eng.count(old)
    if c != n:
        sys.exit(f"build.py: expected {n} of {old[:70]!r}, found {c} (did the tool change?)")
    eng = eng.replace(old, new)

# every string drawn on the staircase passes through MASK (the axes do not: they are only a scale)
sub("    t.textContent = str; return t;", "    t.textContent = RAWTXT ? str : MASK(str); return t;")
sub("    const w = tw(s, size, font, 800) + size * .9, h = size * 1.5;", "    s = MASK(s); const w = tw(s, size, font, 800) + size * .9, h = size * 1.5;", 2)
sub("txt(gG, mL - 8, py(v), yfmt(v)", "rawTxt(gG, mL - 8, py(v), yfmt(v)")
sub('txt(gG, px(0), xRow, "Today"', 'rawTxt(gG, px(0), xRow, "Today"')
sub("txt(gG, x, xRow, tk.s,", "rawTxt(gG, x, xRow, tk.s,")
sub('txt(gG, (mL + W - mR) / 2, H - 9 * tf, "Date"', 'rawTxt(gG, (mL + W - mR) / 2, H - 9 * tf, "Date"')
sub("const tt = txt(gG, 12 * tf, (mT + H - mB) / 2, yT,", "const tt = rawTxt(gG, 12 * tf, (mT + H - mB) / 2, yT,")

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
