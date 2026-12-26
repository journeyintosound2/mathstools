#!/usr/bin/env python3
"""Build the Earning Money student quiz.

    python3 tools/earning-money-quiz/build.py          (from the repo root, or anywhere)

quiz.js  = quiz-src.js with the teaching tool's number-line engine put in at /*@ENGINE@*/.
           The engine is cut from tools/tool-shell/src/earning-money.html by its section
           comments and given a few small hooks (each asserted), so a fix in the tool reaches
           the quiz the next time this runs.
quiz.css = base.css (the Circumference quiz's look, copied 2026-12-06) + quiz-extra.css.
The shell page gets ?v= stamps (first 8 of the md5) for both.
"""
import hashlib, os, re, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "earning-money.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "number")
ENG = os.path.join(OUT, "earning-money-quiz")

t = open(TOOL, encoding="utf-8").read()

def cut(start, end):
    i = t.index(start); j = t.index(end, i)
    return t[i:j]

parts = [
    cut("  /* ---------------- money in CENTS", "  /* ---------------- state ----------------"),
    cut("  const isSheet = () =>", "  function person("),
    cut("  /* ---------------- strategies for multiplying", "  /* ---------------- the question card ----------------"),
    cut("  function sheetHTML(", "  /* The card decides"),
    cut("  function renderSheet(){", "  /* ---------------- SVG helpers ----------------"),
    cut("  /* ---------------- SVG helpers ----------------", "  /* ---------------- the graph ----------------"),
]
eng = "\n".join(parts)

def sub(old, new, n=1):
    global eng
    c = eng.count(old)
    if c != n:
        sys.exit(f"build.py: expected {n} of {old[:70]!r}, found {c} (did the tool change?)")
    eng = eng.replace(old, new)

# the quiz decides which models it builds (working backwards is the quiz's own)
sub("  function buildSteps(){", "  function toolBuildSteps(){")
# a fortnight from the weekly pay (w2f), alongside week -> year and week -> month
sub('if(ty === "w2y" || ty === "w2m"){', 'if(ty === "w2y" || ty === "w2m" || ty === "w2f"){')
sub('const { moves } = payMoves(52, { green:ty === "w2y", tail:v => ty === "w2y"',
    'const { moves } = payMoves(ty === "w2f" ? 2 : 52, { green:ty === "w2y" || ty === "w2f", tail:v => ty === "w2f" ? ` So a fortnight pays ${fmt$(v)}.` : ty === "w2y"')
sub("      } else monthSteps(true);", '      } else if(ty === "w2m") monthSteps(true);')
sub('const tp = ty === "week" || ty === "all" ? 1 : ty === "fort" ? 2 :', 'const tp = ty === "week" || ty === "all" ? 1 : ty === "fort" || ty === "w2f" ? 2 :')
# the marker zooms out when dragged past the edge, never in past the step's view
sub("const probeCamTarget = () => Math.max(MIN_CAM, probeP() * 1.3);", "const probeCamTarget = () => Math.max(stepCam(), probeP() * 1.15);")
# the timesheet lives on the question card
sub('const tb = $("bSheet").querySelector("table"); if(!tb) return;', 'const tb = $("qCard").querySelector("table.sheet"); if(!tb) return;')
# every string drawn on the board passes through MASK
sub("    t.textContent = str; return t;", "    t.textContent = MASK(str); return t;")
sub("    const w = tw(s, size, font) + size * .9, h = size * 1.45;", "    s = MASK(s); const w = tw(s, size, font) + size * .9, h = size * 1.45;")
sub('${i.html}</span>`).join("");', '${MASK(i.html)}</span>`).join("");')
sub('const s = $("stmt"), si = $("stmtIn"), html = show.m || "";',
    'const hid = show.hideAll && MQ && !MQ.settled, s = $("stmt"), si = $("stmtIn"), html = hid ? `<span class="cQ">?</span>` : MASK(show.m || "");')
sub('h = k === 0 ? "" : `<span><b>${n}. ${show.t}</b>${show.tip || ""}</span>`;',
    'h = k === 0 ? "" : `<span><b>${n}. ${MASK(show.t)}</b>${hid ? "Check your answer to see this step." : MASK(show.tip || "")}</span>`;')
# the marker hides what it would give away
sub('labels.push({ row:"t", x, s:fmt$(v), size:fs * .9, col:"var(--probe)"', 'labels.push({ row:"t", x, s:PH("t", fmt$(v)), size:fs * .9, col:"var(--probe)"')
sub('labels.push({ row:"h", x, s:hl(p), size:fs * .86, col:"var(--probe)"', 'labels.push({ row:"h", x, s:PH("h", hl(p)), size:fs * .86, col:"var(--probe)"')
sub('if(m3) labels.push({ row:"w", x, s:sal ? moW(h / M1) : `${fh(h)} h`,', 'if(m3) labels.push({ row:"w", x, s:PH("w", sal ? moW(h / M1) : `${fh(h)} h`),')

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
open(os.path.join(OUT, "earning-money.html"), "w", encoding="utf-8").write(shell)
print("built quiz.js", len(js), "quiz.css", len(css), "earning-money.html", len(shell))
