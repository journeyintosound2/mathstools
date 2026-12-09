#!/usr/bin/env python3
"""Register the Simplifying Algebraic Fractions student quizzes (4) and worksheet creator. Run from the repo root.
Every edit checks its anchor first and is skipped if already done; nothing is written unless every anchor is found."""
import hashlib, os, re, sys
R = os.getcwd()
def rd(p): return open(os.path.join(R, p), encoding="utf-8").read()
def wr(p, t): open(os.path.join(R, p), "w", encoding="utf-8").write(t)
def md5(p): return hashlib.md5(open(os.path.join(R, p), "rb").read()).hexdigest()[:8]
done = []

Q = "/online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/"
W = "/worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html"
T = "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/"
TILES = "The teaching tool's factor tiles beside the question at Sweet and Mild and on request at Medium and Spicy (they stop before the answer, which stays hidden until checked). Answers typed as a fraction (top and bottom boxes), with free nudges for an unsimplified or index-form answer."
QUIZ = [
  ("simplify", "simplify", "Simplify",
   "Ten questions, Sweet to Spicy, on simplifying algebraic fractions with indices: one and two pronumerals (6x³/2x, 12a²b/18ab³), leftovers on top and underneath, the missing index, the highest common factor, negatives, filling in the working, checking with numbers, a worded question and spot the mistake; Spicy adds indices to 8, where a fraction has no value, and negative indices. " + TILES + " Saves to the student dashboard.",
   ["student quiz", "simplifying algebraic fractions", "algebraic fractions", "indices", "index laws", "highest common factor", "cancelling", "factor tiles", "spot the mistake", "stage 5", "path"]),
  ("multiply-and-divide", "multiply-divide", "Multiply and Divide",
   "Ten questions, Sweet to Spicy, on multiplying and dividing algebraic fractions with pronumerals and indices in the denominator: one fraction from two (a²/3b × 6b²/a⁵), turning the second over to divide, negatives, filling in the working, a missing fraction, a worded question and spot the mistake; Spicy adds three fractions at once. " + TILES + " Saves to the student dashboard.",
   ["student quiz", "multiplying algebraic fractions", "dividing algebraic fractions", "reciprocal", "pronumerals in the denominator", "indices", "factor tiles", "spot the mistake", "stage 5", "path"]),
  ("add-and-subtract", "add-subtract", "Add and Subtract",
   "Ten questions, Sweet to Spicy, on adding and subtracting algebraic fractions with pronumerals and indices in the denominator: the lowest common denominator, renaming, different numbers, powers and pronumerals underneath (3/2x + 5/3x, 1/x + 1/x², 2/a − 3/b, 5/6a²b − 1/4ab³), filling in the working, a missing fraction, why a factor can't come out of a sum, a worded question and spot the mistake. " + TILES + " Saves to the student dashboard.",
   ["student quiz", "adding algebraic fractions", "subtracting algebraic fractions", "lowest common denominator", "common denominator", "pronumerals in the denominator", "factor tiles", "spot the mistake", "stage 5", "path"]),
  ("mixed", "mixed", "Mixed",
   "Ten questions at one level, Sweet to Spicy: three on simplifying, three on multiplying and dividing, four on adding and subtracting algebraic fractions. " + TILES + " Saves to the student dashboard.",
   ["student quiz", "algebraic fractions", "simplifying algebraic fractions", "four operations", "indices", "pronumerals in the denominator", "factor tiles", "mixed", "stage 5", "path"]),
]
WS_NOTE = ("Printable A4 worksheets, Sweet to Spicy, on the teaching tool's factor tiles: join the pairs on the tiles (printed, then left to write as the level rises), "
  "simplify, the index law as pairs (the missing index), multiply and divide, the common denominator (each bottom's tiles in their columns, the LCD row to fill), "
  "add and subtract, fill the missing values in a worked solution, true for every value (a table of substitutions, and where the question has no value; Spicy: "
  "a wrong answer that works for one value), work backwards, worded questions and spot the mistake. Negative indices, three fractions and fluency to add. "
  "Choose the operations; rows to fill faded by level. Answer key with every pair joined and struck, and the working.")

# ---------- 1. the worksheet frame's MAP ----------
p = "tools/worksheet-frame/rebuild.py"; t = rd(p)
if "'simplifying-algebraic-fractions'" not in t:
    a = "  'expanding-brackets': ('worksheet-creators/stage-5/algebra/expanding-brackets.html', 'eb'),\n"
    assert t.count(a) == 1, "rebuild.py anchor"
    t = t.replace(a, a + "  'simplifying-algebraic-fractions': ('worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html', 'saf'),\n")
    wr(p, t); done.append(p)

# ---------- 2. the registry ----------
p = "portal/shared/mmtToolRegistry.js"; t = rd(p)
if "simplifying-algebraic-fractions-mixed-quiz" not in t:
    i = t.index('toolId: "expanding-brackets-mixed-quiz"'); j = t.index("\n  },\n", i) + len("\n  },\n")
    ent = ""
    for slug, tid, title, note, tags in QUIZ:
        n = {"simplify":"simplifying algebraic fractions with indices: one and two pronumerals, leftovers on top and underneath, the missing index, the HCF, negatives, indices to 8, where a fraction has no value, negative indices",
             "multiply-and-divide":"multiplying and dividing algebraic fractions with pronumerals and indices in the denominator: one fraction from two, turning the second over, negatives, a missing fraction, three fractions",
             "add-and-subtract":"adding and subtracting algebraic fractions with pronumerals and indices in the denominator: the lowest common denominator, renaming, different numbers, powers and pronumerals underneath, a factor that can't come out of a sum",
             "mixed":"3 simplify + 3 multiply and divide + 4 add and subtract at the level chosen"}[slug]
        ent += ('  {\n'
          f'    toolId: "simplifying-algebraic-fractions-{tid}-quiz", title: "Simplifying Algebraic Fractions: {title} — Student Quiz", category: "Quiz",\n'
          '    enabled: true, resultCollection: "achievements", richCollection: null,\n'
          f'    achievementToolName: "simplifying-algebraic-fractions-{slug}-student-quiz", topics: ["algebra"], stage: "Stage 5",\n'
          f'    launchUrl: "{Q}{slug}.html",\n'
          '    supportsAdventureAttempts: false, supportsSkillBreakdown: true,\n'
          f'    notes: "MA5-ALG-P-01 (Path) {n}, Sweet to Spicy. The teaching tool\'s factor tiles beside the question at Sweet and Mild, on request at Medium and Spicy (recorded); answers typed as a fraction; fill the missing values in a worked solution, true for every value, a missing fraction, worded questions, spot the mistake. Saves types[] in the object shape (sf-* categories) + level, scope and model facets.",\n'
          '  },\n')
    t = t[:j] + ent + t[j:]
    wr(p, t); done.append(p)

# ---------- 3. toolLinks rows, after the teaching tool's row under MA5-ALG-P-01 ----------
p = "resources/toolLinks.js"; t = rd(p)
if Q + "simplify.html" not in t:
    i = t.index('url: "' + T + '",'); j = t.index("\n    },\n", i) + len("\n    },\n")
    js = lambda s: s.replace("\\", "\\\\").replace('"', '\\"')
    rows = ""
    for slug, tid, title, note, tags in QUIZ:
        rows += ('    {\n'
          f'      title: "Simplifying Algebraic Fractions: {title} — Student Quiz",\n'
          '      kind: "Student quiz",\n'
          f'      url: "{Q}{slug}.html",\n'
          '      ideas: ["fractions-pronumerals"],\n'
          f'      note: "{js(note)}",\n'
          '      tags: [' + ", ".join('"' + x + '"' for x in tags) + ']\n'
          '    },\n')
    rows += ('    {\n'
      '      title: "Simplifying Algebraic Fractions — Worksheet Creator",\n'
      '      kind: "Worksheet maker",\n'
      f'      url: "{W}",\n'
      '      ideas: ["fractions-pronumerals"],\n'
      f'      note: "{js(WS_NOTE)}",\n'
      '      tags: ["worksheet generator", "printable", "simplifying algebraic fractions", "algebraic fractions", "factor tiles", "indices", "index laws", "highest common factor", "lowest common denominator", "multiplying algebraic fractions", "dividing algebraic fractions", "adding algebraic fractions", "subtracting algebraic fractions", "pronumerals in the denominator", "negative indices", "substitution", "working backwards", "spot the mistake", "answer key", "stage 5", "path"]\n'
      '    },\n')
    t = t[:j] + rows + t[j:]
    wr(p, t); done.append(p)

# ---------- 4. toolFamilies: the tool's row folds in its worksheet and quizzes ----------
p = "resources/toolFamilies.js"; t = rd(p)
if '"' + T + '"' not in t:
    a = '  "/interactive-tools/stage-5/algebra/expanding-brackets/": ['
    assert t.count(a) == 1, "toolFamilies anchor"
    blk = '  "' + T + '": [\n    "' + W + '",\n' + ",\n".join('    "' + Q + s + '.html"' for s, *_ in QUIZ) + "\n  ],\n"
    t = t.replace(a, blk + a)
    wr(p, t); done.append(p)

# ---------- 5. homepage mini cards (build-home fills stages, codes, family, ideas, note, date) ----------
p = "index.html"; t = rd(p)
SEARCH = "simplifying algebraic fractions algebraic fractions pronumerals in the denominator indices index laws highest common factor hcf lowest common denominator lcd common denominator multiplying dividing adding subtracting reciprocal turn it over cancelling factor tiles prime factors negative indices substitution sweet mild medium spicy algebraic techniques b stage 5 path years 9 10 algebra ma5-alg-p-01"
if 'href="worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html"' not in t:
    m = re.search(r'<a class="resource-card mini" href="worksheet-creators/stage-5/algebra/expanding-brackets.html"[^>]*>.*?</a>\n', t, re.S)
    assert m, "worksheet mini card anchor"
    card = ('<a class="resource-card mini" href="worksheet-creators/stage-5/algebra/simplifying-algebraic-fractions.html" target="_blank" rel="noopener" data-type="worksheet" data-stage="Stage 5" data-topic="Algebra" '
      f'data-search="worksheet worksheet creator printable answer key factor tiles fill the working true for every value working backwards spot the mistake {SEARCH}">\n'
      '  <span class="mini-ico" aria-hidden="true">📝</span>\n'
      '  <span class="mini-body"><h4>Simplifying Algebraic Fractions</h4><span class="mini-topic">Algebra · Algebraic techniques</span></span>\n</a>\n')
    t = t[:m.end()] + card + t[m.end():]
    done.append(p + " (worksheet card)")
if 'href="online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/mixed.html"' not in t:
    m = re.search(r'<a class="resource-card mini" href="online-quizzes/stage-5/algebra/expanding-brackets/mixed.html"[^>]*>.*?</a>\n', t, re.S)
    assert m, "quiz mini card anchor"
    cards = ""
    for slug, tid, title, note, tags in QUIZ:
        cards += (f'<a class="resource-card mini" href="online-quizzes/stage-5/algebra/simplifying-algebraic-fractions/{slug}.html" target="_blank" rel="noopener" data-type="quiz" data-stage="Stage 5" data-topic="Algebra" '
          f'data-search="student quiz online quiz {title.lower()} fill the working worked solution spot the mistake {SEARCH}">\n'
          '  <span class="mini-ico" aria-hidden="true">✅</span>\n'
          f'  <span class="mini-body"><h4>Simplifying Algebraic Fractions: {title}</h4><span class="mini-topic">Algebra · Algebraic techniques</span></span>\n</a>\n')
    t = t[:m.end()] + cards + t[m.end():]
    done.append(p + " (quiz cards)")
wr(p, t)

# ---------- 6. the ?v= chain ----------
def bump(target, refs, name):
    new = md5(target)
    for f in refs:
        s = rd(f)
        n = len(re.findall(re.escape(name) + r"\?v=[0-9a-f]{8}", s))
        assert n >= 1, f"no {name}?v= in {f}"
        s2 = re.sub(re.escape(name) + r"\?v=[0-9a-f]{8}", name + "?v=" + new, s)
        if s2 != s: wr(f, s2); done.append(f"{f}: {name}?v={new}")
bump("portal/shared/mmtToolRegistry.js", ["portal/shared/resultUtils.js", "portal/student/index.html", "portal/teacher/index.html", "day-book/cloud.js"], "mmtToolRegistry.js")
bump("portal/shared/resultUtils.js", ["portal/shared/quizInsights.js", "portal/student/index.html", "portal/teacher/index.html", "day-book/cloud.js"], "resultUtils.js")
bump("portal/shared/quizInsights.js", ["portal/student/index.html", "portal/teacher/index.html", "portal/teacher/analytics.js", "portal/teacher/reports.js", "day-book/cloud.js"], "quizInsights.js")
bump("portal/teacher/analytics.js", ["portal/teacher/index.html"], "analytics.js")
bump("portal/teacher/reports.js", ["portal/teacher/index.html"], "reports.js")
bump("day-book/cloud.js", ["day-book/index.html", "day-book/plan.js"], "cloud.js")
bump("day-book/plan.js", ["index.html", "resources/index.html"], "plan.js")
bump("resources/toolLinks.js", ["resources/index.html", "day-book/index.html", "portal/teacher/index.html"], "toolLinks.js")
bump("resources/toolFamilies.js", ["resources/index.html", "day-book/index.html"], "toolFamilies.js")

print("\n".join(done) or "nothing to do")
