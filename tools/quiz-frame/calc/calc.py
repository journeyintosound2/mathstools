"""The one calculator for every quiz: the site's MMT-100AU, docked beside the question.

A quiz's build.py puts it in with three calls (sys.path needs tools/quiz-frame/calc):

    import calc
    js   = calc.js(js)            # its source has  /*@DOCK@*/  and then
                                  #   const Calc = MMT_DOCK({ key, input, put, opened });
    css  = calc.css(css)          # takes the old home-made calculator's rules out, puts dock.css in
    html = calc.html(html, note)  # its shell has  <!--@CALC@-->

A page with no build.py (the Circumference quiz) keeps the same three between marks, and
    python3 tools/quiz-frame/calc/calc.py
writes them again and re-stamps the page.
"""
import hashlib, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
rd = lambda f: open(os.path.join(HERE, f), encoding="utf-8").read()
OLD0 = "/* the calculator: a button in the top bar, another beside Check, and a panel you can drag */"
OLD1 = "  .ck{ height:42px; }\n}\n"
DEAD = re.compile(r"^(?:\.(?:ck|calcModes|cMode|calcStat|csLab|csRows|csRow|csK|csD|csV|csPut|csNote|csErr)\b|#csData\b).*\n", re.M)


def one(s, mark, new, what):
    if s.count(mark) != 1:
        sys.exit(f"calc.py: expected one {mark!r} in the {what}, found {s.count(mark)}")
    return s.replace(mark, new)


def js(s):
    return one(s, "/*@DOCK@*/", rd("dock.js").rstrip("\n"), "script")


def css(s):
    i, j = s.find(OLD0), s.find(OLD1)
    if i < 0 or j < i:
        sys.exit("calc.py: the old calculator's rules are not where they were in the style sheet")
    return DEAD.sub("", s[:i] + rd("dock.css").lstrip("\n") + s[j + len(OLD1):])


def html(s, note=""):
    n = f'\n    <p class="calcNote">{note}</p>' if note else ""
    return one(s, "<!--@CALC@-->", rd("dock.html").rstrip("\n").replace("@NOTE@", n), "shell")


# pages without a build.py: folder, script, style, page; each file has the marks below
BY_HAND = [("online-quizzes/stage-4/measurement-space", "circumference-quiz/quiz.js", "circumference-quiz/quiz.css", "circumference.html")]
MARKS = {"js": ("/* @mmt-calc */", "/* @/mmt-calc */"), "css": ("/* @mmt-calc */", "/* @/mmt-calc */"), "html": ("<!-- @mmt-calc -->", "<!-- @/mmt-calc -->")}


def between(s, kind, new, f):
    a, b = MARKS[kind]
    if s.count(a) != 1 or s.count(b) != 1:
        sys.exit(f"calc.py: the marks are missing in {f}")
    return s[:s.index(a) + len(a)] + "\n" + new.strip("\n") + "\n" + s[s.index(b):]


if __name__ == "__main__":
    for d, fj, fc, fh in BY_HAND:
        p = lambda f: os.path.join(ROOT, d, f)
        rf = lambda f: open(p(f), encoding="utf-8").read()
        sj, sc = between(rf(fj), "js", rd("dock.js"), fj), between(rf(fc), "css", rd("dock.css"), fc)
        sh = between(rf(fh), "html", "  " + rd("dock.html").replace("@NOTE@", ""), fh)
        for f, t in ((fj, sj), (fc, sc)):
            v = hashlib.md5(t.encode()).hexdigest()[:8]
            sh = re.sub(re.escape(f) + r"\?v=[0-9a-f]{8}", f"{f}?v={v}", sh)
            open(p(f), "w", encoding="utf-8").write(t)
        open(p(fh), "w", encoding="utf-8").write(sh)
        print("calculator written into", d + "/" + fh)
