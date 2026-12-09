#!/usr/bin/env python3
"""Register the Binomial Numerators additions (MA5-ALG-P-02) on the site. Idempotent: safe to run twice.
   python3 _install_bn.py <repo root> [--tool-url URL] [--ws-url URL]
Edits only these, each by an anchor it checks first (it stops, changing nothing, if an anchor is missing):
  portal/shared/mmtToolRegistry.js   the quiz's entry, after the core Algebraic Fractions quiz
  resources/toolLinks.js             three rows under MA5-ALG-P-02 (tool tab, quiz, worksheet)
  resources/toolFamilies.js          the new quiz in the Algebraic Fractions family
  index.html                         the quiz's mini card, after the core quiz's card
  CLAUDE.md                          a NEW block at the top of the NEW list
then bumps every ?v= stamp whose file changed (md5, first 8), following the chain until nothing changes."""
import hashlib, os, re, sys

ROOT = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("--") else ".")
def arg(name, default):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default
TOOL_URL = arg("--tool-url", "/interactive-tools/stage-5/algebra/algebraic-fractions/?tab=2")
WS_URL = arg("--ws-url", "/worksheet-creators/stage-5/algebra/algebraic-fractions.html?tops=bin")
QUIZ_URL = "/online-quizzes/stage-5/algebra/algebraic-fractions-binomial.html"
P = lambda *a: os.path.join(ROOT, *a)
def rd(rel): return open(P(rel), encoding="utf-8").read()
def wr(rel, s): open(P(rel), "w", encoding="utf-8").write(s)
plan = {}

# ---------------------------------------------------------------- the registry
REG = "portal/shared/mmtToolRegistry.js"
reg = rd(REG)
if 'toolId: "algebraic-fractions-binomial-quiz"' not in reg:
    i = reg.find('toolId: "algebraic-fractions-quiz"')
    if i < 0: sys.exit("registry: no algebraic-fractions-quiz entry to follow")
    j = reg.find("\n  },\n", i)
    if j < 0: sys.exit("registry: can't find the end of the algebraic-fractions-quiz entry")
    j += len("\n  },\n")
    entry = '''  {
    toolId: "algebraic-fractions-binomial-quiz", title: "Algebraic Fractions with Binomial Numerators — Student Quiz", category: "Quiz",
    enabled: true, resultCollection: "achievements", richCollection: null,
    achievementToolName: "algebraic-fractions-binomial-student-quiz", topics: ["algebra"], stage: "Stage 5",
    launchUrl: "''' + QUIZ_URL + '''",
    supportsAdventureAttempts: false, supportsSkillBreakdown: true,
    notes: "MA5-ALG-P-02 adding and subtracting algebraic fractions with binomial numerators and numerical denominators ((x + 1)/2 − (x − 2)/3), Sweet to Spicy: what a binomial top means, same and related denominators, renaming the whole top, the lowest common denominator, different denominators, negative numbers on top (from Mild), taking away a top with a negative number (the sign changes), coefficients, simplest form, a whole and a fraction, substituting and solving, worded questions, working backwards, spot the mistake (the number not renamed, the sign slip, (2x + 6)/6 = 2x + 1, a check with x = −k). The teaching tool's two-lane bar model (its Path tab) beside every question; it stops a step before the answer, which stays hidden until checked. Tops typed like 5x + 7; brackets left in or like terms not collected are a free nudge. Same page engine as the core quiz (window.AFQ = { scope: 'bin' }). Saves types[] in the object shape (bn-* categories) + level and calc facets. masteryTopic algebraic-fractions-binomial.",
  },
'''
    reg = reg[:j] + entry + reg[j:]
    plan[REG] = reg

# ---------------------------------------------------------------- toolLinks: three rows under MA5-ALG-P-02
TL = "resources/toolLinks.js"
tl = rd(TL)
if QUIZ_URL not in tl:
    i = tl.find('"MA5-ALG-P-02": [')
    if i < 0: sys.exit("toolLinks: no MA5-ALG-P-02 list")
    j = tl.find("\n  ],", i)
    if j < 0: sys.exit("toolLinks: can't find the end of the MA5-ALG-P-02 list")
    before = tl[:j].rstrip()
    sep = "" if before.endswith(",") or before.endswith("[") else ","
    rows = '''
    {
      title: "Algebraic Fractions: Binomial Numerators (Path tab)",
      kind: "Teacher tool",
      url: "''' + TOOL_URL + '''",
      ideas: ["binomial-numerators"],
      note: "The Path tab of Adding and Subtracting Algebraic Fractions: (x + 1)/2 − (x − 2)/3 in two lanes, the x parts and the numbers. x stretches and 1 doesn't, so 3x and 7 never join. Renaming cuts every piece in both lanes (the WHOLE top is multiplied); taking away takes away the WHOLE second fraction, so a number that was taken away comes back. Count each lane, put them back over one denominator, simplify. An optional step shows the tempting mistake (the − not given to the number; the number not renamed) and where it lands. The working is the standard written layout, brackets and all. Test it with numbers; your own question.",
      tags: ["algebraic fractions", "binomial numerators", "adding algebraic fractions", "subtracting algebraic fractions", "numerical denominators", "lowest common denominator", "distributive law", "expanding brackets", "collect like terms", "negative numbers", "bar model", "number line", "stage 5", "path"]
    },
    {
      title: "Algebraic Fractions with Binomial Numerators — Student Quiz",
      kind: "Student quiz",
      url: "''' + QUIZ_URL + '''",
      ideas: ["binomial-numerators"],
      note: "Ten questions, Sweet to Spicy, on adding and subtracting algebraic fractions with binomial numerators and numerical denominators: what (x + 3)/4 means, renaming the whole top, the lowest common denominator, negative numbers on top from Mild, taking away a top with a negative number (the sign changes), coefficients, simplest form, a whole and a fraction, substituting and solving, worded questions, working backwards, and spot the mistake. The teaching tool's two-lane model beside every question (the answer stays hidden until checked), tops typed like 5x + 7, and a calculator to switch on. Saves to the student dashboard.",
      tags: ["student quiz", "algebraic fractions", "binomial numerators", "adding algebraic fractions", "subtracting algebraic fractions", "numerical denominators", "lowest common denominator", "distributive law", "collect like terms", "simplest form", "substitution", "solving equations", "working backwards", "spot the mistake", "bar model", "calculator", "stage 5", "path"]
    },
    {
      title: "Algebraic Fractions with Binomial Numerators — Worksheet Creator",
      kind: "Worksheet maker",
      url: "''' + WS_URL + '''",
      ideas: ["binomial-numerators"],
      note: "The Adding and Subtracting Algebraic Fractions worksheet creator with binomial tops chosen: what a binomial top means, rename the whole top (and the lowest common denominator), add and subtract (renamed, over one bottom with brackets, expanded, collected; boxes faded by level), true for every value (a classmate's sign slip as its own column; a check with x = −k), and spot the mistake. Sweet to Spicy, the two lanes in the worked example, an answer key with the working. Core and binomial sections can go on one paper.",
      tags: ["worksheet generator", "printable", "algebraic fractions", "binomial numerators", "adding algebraic fractions", "subtracting algebraic fractions", "numerical denominators", "lowest common denominator", "distributive law", "collect like terms", "simplest form", "substitution", "spot the mistake", "answer key", "stage 5", "path"]
    }'''
    tl = before + sep + rows + tl[j:]
    plan[TL] = tl

# ---------------------------------------------------------------- toolFamilies
TF = "resources/toolFamilies.js"
tf = rd(TF)
if QUIZ_URL not in tf:
    a = '''    "/online-quizzes/stage-5/algebra/algebraic-fractions.html"\n  ],'''
    i = tf.find('"/interactive-tools/stage-5/algebra/algebraic-fractions/": [')
    if i < 0 or tf.find(a, i) < 0: sys.exit("toolFamilies: the Algebraic Fractions family isn't as expected")
    k = tf.find(a, i)
    tf = tf[:k] + '''    "/online-quizzes/stage-5/algebra/algebraic-fractions.html",\n    "''' + QUIZ_URL + '''"\n  ],''' + tf[k + len(a):]
    plan[TF] = tf

# ---------------------------------------------------------------- the homepage card
IX = "index.html"
ix = rd(IX)
href = QUIZ_URL.lstrip("/")
if f'href="{href}"' not in ix:
    i = ix.find('<a class="resource-card mini" href="online-quizzes/stage-5/algebra/algebraic-fractions.html"')
    if i < 0: sys.exit("index.html: no core quiz card to follow")
    j = ix.find("</a>", i)
    if j < 0: sys.exit("index.html: the core quiz card doesn't close")
    j += len("</a>")
    card = ('\n<a class="resource-card mini" href="' + href + '" target="_blank" rel="noopener" data-type="quiz" data-stage="Stage 5" data-topic="Algebra"'
      ' data-stages="5" data-codes="MA5-ALG-P-02" data-fam="068cd0" data-ideas="MA5-ALG-P-02/binomial-numerators"'
      ' data-note="Ten questions, Sweet to Spicy, on adding and subtracting algebraic fractions with binomial numerators and numerical denominators, like (x + 1)/2 &#8722; (x &#8722; 2)/3: what a binomial top means, renaming the whole top, the lowest common denominator, negative numbers on top, taking away (the sign changes), simplest form, a whole and a fraction, substituting and solving, working backwards, worded questions and spot the mistake. The teaching tool&#8217;s two-lane model beside every question. Saves to the student dashboard."'
      ' data-added="2026-12-09" data-search="student quiz online quiz calculator algebraic fractions binomial numerators binomial tops adding and subtracting algebraic fractions numerical denominators lowest common denominator distributive law expanding brackets collect like terms negative numbers sign simplest form substitution solving equations working backwards spot the mistake path sweet mild medium spicy algebraic techniques stage 5 years 9 10 algebra ma5-alg-p-02">\n'
      '  <span class="mini-ico" aria-hidden="true">&#9989;</span>\n'
      '  <span class="mini-body"><h4>Algebraic Fractions: Binomial Numerators</h4><span class="mini-topic">Algebra · Algebraic techniques</span></span>\n'
      '</a>')
    ix = ix[:j] + card + ix[j:]
    plan[IX] = ix

# ---------------------------------------------------------------- CLAUDE.md
CM = "CLAUDE.md"
cm = rd(CM)
if "BINOMIAL NUMERATORS (Path, MA5-ALG-P-02)" not in cm:
    m = re.search(r"^> \*\*NEW \(", cm, re.M)
    if not m: sys.exit("CLAUDE.md: no NEW block to go before")
    block = '''> **NEW (2026-12-09, latest): ALGEBRAIC FRACTIONS — BINOMIAL NUMERATORS (Path, MA5-ALG-P-02): the tool's Path tab, a quiz,
> worksheet sections.** Project docs `claude/algebraic-fractions-design.md` (Path tab), `claude/algebraic-fractions-quiz.md`,
> `claude/algebraic-fractions-worksheet.md`.
> * Teaching tool `interactive-tools/stage-5/algebra/algebraic-fractions/` (source `tools/tool-shell/src/algebraic-fractions.html`):
>   a switch "x/3 Core C-01 | (x + 1)/2 Path P-02" (also Settings → On top; keys 3/4; `?tab=2` opens Path for one visit). Path draws
>   two lanes, the x parts (left) and the numbers (right, a fixed scale): x stretches, 1 doesn't. Steps: read → join / take it
>   all away (a taken-away number taken away again flips back) → rename (both lanes cut) → count each lane → (tempting mistake)
>   → back together → (simplify) → true for every x. `derive()` sets r.bin, K1, K2, Kt, misKind; `genBin`, `okBin`, `numSpan`,
>   `renderBin`, `stepTextBin`, `workLinesBin`. Core tab unchanged (checked frame by frame against the old build).
> * Quiz `online-quizzes/stage-5/algebra/algebraic-fractions-binomial.html`: the SAME quiz.js as the core quiz; `shell-bn.html`
>   sets `window.AFQ = { scope:"bin" }`. `tools/algebraic-fractions-quiz/build.py` builds both pages; its hook asserts are now
>   cnt 2, ans 2, ruler 2 (the two-lane board has its own). Registry `algebraic-fractions-binomial-quiz` (achievementToolName
>   `algebraic-fractions-binomial-student-quiz`, `bn-*` categories, masteryTopic `algebraic-fractions-binomial`).
> * Worksheet creator `worksheet-creators/stage-5/algebra/algebraic-fractions.html`: "On top" = a pronumeral / a binomial / both;
>   five Path sections (M–Q in the source, lettered A–E on a binomial-only paper); `?tops=bin` opens it on binomial tops. The
>   bank is at the end of `tools/worksheet-frame/src/_af_core.js` (`bComb`, `bSteps`, `laneSVG`, `qMean`, `qRenB`, `qAddB`, `qEveryB`, `qMisB`).
> * toolLinks: three rows under MA5-ALG-P-02 / `binomial-numerators`; toolFamilies: the quiz in the Algebraic Fractions family;
>   homepage quiz mini card; the tool's Tools menu links the new quiz and the worksheet with binomial tops.
>
'''
    cm = cm[:m.start()] + block + cm[m.start():]
    plan[CM] = cm

for rel, s in plan.items():
    wr(rel, s); print("edited", rel)

# ---------------------------------------------------------------- the ?v= chain
SKIP = {".git", "node_modules", "_to_delete"}
texts = []
for dp, dn, fn in os.walk(ROOT):
    dn[:] = [d for d in dn if d not in SKIP]
    for f in fn:
        if f.endswith((".html", ".js", ".mjs")): texts.append(os.path.join(dp, f))
REF = re.compile(r'''(["'(])([^"'()\s<>]*?\.(?:js|mjs|css))\?v=([0-9a-f]{8})''')
def target(src, path):
    if path.startswith("http"): return None
    base = ROOT if path.startswith("/") else os.path.dirname(src)
    return os.path.normpath(os.path.join(base, path.lstrip("/")))
md5 = lambda p: hashlib.md5(open(p, "rb").read()).hexdigest()[:8]
changed = set(P(r) for r in plan)
for rnd in range(12):
    edits = {}
    for src in texts:
        try: s = open(src, encoding="utf-8").read()
        except Exception: continue
        def fix(m):
            t = target(src, m.group(2))
            if t in changed and os.path.exists(t):
                h = md5(t)
                if h != m.group(3): return f"{m.group(1)}{m.group(2)}?v={h}"
            return m.group(0)
        s2 = REF.sub(fix, s)
        if s2 != s: edits[src] = s2
    if not edits: break
    for src, s2 in edits.items():
        open(src, "w", encoding="utf-8").write(s2); changed.add(src); print("stamp", os.path.relpath(src, ROOT))
print("done")
