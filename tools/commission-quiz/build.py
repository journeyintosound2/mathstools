#!/usr/bin/env python3
"""Build the Commission, Piecework and Royalties student quiz.

    python3 tools/commission-quiz/build.py          (from the repo root, or anywhere)

quiz.js  = quiz-src.js with the teaching tool's number-line engine put in at /*@ENGINE@*/.
           The engine is cut from tools/tool-shell/src/commission-piecework-royalties.html by its
           section comments and given a few small hooks (each asserted), so a fix in the tool reaches
           the quiz the next time this runs. The tool's own question makers (makeCom, makePie,
           makeRoy) and step builders come with it: the quiz asks the questions the class saw.
quiz.css = base.css (the Circumference quiz's look, as the Simple Interest quiz) + quiz-extra.css.
The shell page gets ?v= stamps (first 8 of the md5) for both.
"""
import hashlib, os, sys
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "quiz-frame", "calc"))
import calc  # the MMT-100AU, docked: the one calculator for every quiz

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
TOOL = os.path.join(ROOT, "tools", "tool-shell", "src", "commission-piecework-royalties.html")
OUT = os.path.join(ROOT, "online-quizzes", "stage-5", "number")
NAME = "commission-piecework-royalties"
ENG = os.path.join(OUT, NAME + "-quiz")

t = open(TOOL, encoding="utf-8").read()

def cut(start, end):
    i = t.index(start); j = t.index(end, i)
    return t[i:j]

parts = [
    cut("  /* ---------------- money in CENTS", "  /* ---------------- state ----------------"),
    cut("  /* ---------------- questions ----------------", "  /* ---------------- the question card ----------------"),
    cut("  /* ---------------- SVG helpers ----------------", "  /* ---------------- the graph:"),
]
eng = "\n".join(parts)

def sub(old, new, n=1):
    global eng
    c = eng.count(old)
    if c != n:
        sys.exit(f"build.py: expected {n} of {old[:70]!r}, found {c} (did the tool change?)")
    eng = eng.replace(old, new)

# names: no one twice in a paper of ten
sub("""  function who(){
    let name = pick(NAMES); if(name === S.lastName) name = pick(NAMES);
    S.lastName = name;
    return { name };
  }""", """  function who(){
    let name, t = 0; do { name = pick(NAMES); } while(RECENT.includes(name) && ++t < 40);
    RECENT.unshift(name); RECENT.length = Math.min(RECENT.length, 8);
    return { name };
  }""")
# the marker zooms out when dragged past the edge, never in past the step's view
sub("const probeCamTarget = () => Math.max(cur().minCam, S.probe.h * 1.3);",
    "const probeCamTarget = () => Math.max(sceneCam(cur()), S.probe.h * 1.15);")
# every string drawn on the board passes through MASK
sub("    t.textContent = str; return t;", "    t.textContent = MASK(str); return t;")
sub("    const w = tw(s, size, font) + size * .9, h = size * 1.45;", "    s = MASK(s); const w = tw(s, size, font) + size * .9, h = size * 1.45;")
sub('svg.setAttribute("aria-label", said.length ? `Number lines: ${said.join("; ")}.`', 'svg.setAttribute("aria-label", said.length ? MASK(`Number lines: ${said.join("; ")}.`)')
sub('${i.html}</span>`).join("");', '${MASK(i.html)}</span>`).join("");')
sub('const sig = items.map(i => i.html + i.a.toFixed(3)).join("|");', 'const sig = items.map(i => i.html + i.a.toFixed(3)).join("|") + (MQ && MQ.settled ? "#" : "");')
sub('const s = $("stmt"), si = $("stmtIn"), html = show.m || "";',
    'const hid = show.hideAll && MQ && !MQ.settled, s = $("stmt"), si = $("stmtIn"), html = hid ? `<span class="cQ">?</span>` : MASK(show.m || "");')
sub('h = k === 0 ? "" : `<span><b>${n}. ${show.t}</b>${show.tip || ""}</span>`;',
    'h = k === 0 ? "" : `<span><b>${n}. ${MASK(show.t)}</b>${hid ? "Check your answer to see this step." : MASK(show.tip || "")}</span>`;')
# the marker hides what it would give away
sub('labels.push({ row:"t", x, s:r$(v), size:fs * .9, col:"var(--probe)"', 'labels.push({ row:"t", x, s:PH("t", r$(v)), size:fs * .9, col:"var(--probe)"')
sub('labels.push({ row:"h", x, s:sc.ll(p), size:fs * .86, col:"var(--probe)"', 'labels.push({ row:"h", x, s:PH("h", sc.ll(p)), size:fs * .86, col:"var(--probe)"')
sub('if(m3) labels.push({ row:"w", x, s:sc.wl(p * sc.third.ratio), size:fs * .86,', 'if(m3) labels.push({ row:"w", x, s:PH("w", sc.wl(p * sc.third.ratio)), size:fs * .86,')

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
