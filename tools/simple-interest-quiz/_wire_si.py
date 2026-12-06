#!/usr/bin/env python3
"""Wire the Simple Interest worksheet creator and student quiz into the site.
   python3 wire_si.py <repo root>      Idempotent: every edit checks whether it is already there."""
import sys, hashlib, re, os
ROOT = sys.argv[1]
P = lambda rel: os.path.join(ROOT, rel)
rd = lambda rel: open(P(rel), encoding="utf-8").read()
def wr(rel, s):
    open(P(rel), "w", encoding="utf-8").write(s)
md8 = lambda rel: hashlib.md5(open(P(rel), "rb").read()).hexdigest()[:8]

def insert_after(rel, anchor, new, marker):
    s = rd(rel)
    if marker in s:
        print("  already in", rel); return
    assert s.count(anchor) == 1, (rel, anchor[:70], s.count(anchor))
    wr(rel, s.replace(anchor, anchor + new)); print("  edited", rel)

WS = "/worksheet-creators/stage-5/number/simple-interest.html"
QZ = "/online-quizzes/stage-5/number/simple-interest.html"
TOOL = "/interactive-tools/stage-5/number/simple-interest/"

# ---------------------------------------------------------------- registry
REG_ANCHOR = '''    notes: "MA5-FIN-C-01 earning money, Sweet to Spicy: hourly pay, pay periods, penalty rates, overtime (one and two tiers), timesheets, salary or wage, working backwards. The teaching tool's number lines beside every question (answer hidden until checked), optional calculator. Saves types[] in the object shape (em-* categories) + level and calc facets.",
  },
'''
REG_NEW = '''  {
    toolId: "simple-interest-quiz", title: "Simple Interest — Student Quiz", category: "Quiz",
    enabled: true, resultCollection: "achievements", richCollection: null,
    achievementToolName: "simple-interest-student-quiz", topics: ["number"], stage: "Stage 5",
    launchUrl: "/online-quizzes/stage-5/number/simple-interest.html",
    supportsAdventureAttempts: false, supportsSkillBreakdown: true,
    notes: "MA5-FIN-C-01 simple interest, Sweet to Spicy: a percentage of the principal, interest over years, months and part years, monthly and quarterly rates, the total, repayments, working backwards to the rate, time and principal, comparing rates, spot the mistake. The teaching tool's number lines beside every question (answer hidden until checked), optional calculator. Saves types[] in the object shape (si-* categories) + level and calc facets.",
  },
'''
insert_after("portal/shared/mmtToolRegistry.js", REG_ANCHOR, REG_NEW, 'toolId: "simple-interest-quiz"')

# ---------------------------------------------------------------- toolLinks
s = rd("resources/toolLinks.js")
if QZ not in s:
    i = s.index('url: "' + TOOL + '"'); j = s.index("    },\n", i) + len("    },\n")
    NEW = '''    {
      title: "Simple Interest — Student Quiz",
      kind: "Student quiz",
      url: "%s",
      ideas: ["simple-interest"],
      note: "Ten questions, Sweet to Spicy: a percentage of the principal, the interest over years, months and part years, monthly and quarterly rates, the total to repay or final value, equal repayments, working backwards to the rate, the time and the principal, comparing a yearly with a monthly rate, and spot the mistake. The teaching tool's number lines beside every question to step through and drag along (the answer stays hidden until checked), and a calculator to switch on. Saves to the student dashboard.",
      tags: ["student quiz", "simple interest", "percentage of an amount", "principal", "interest rate", "per annum", "loan", "investment", "repayments", "I = PRN", "working backwards", "calculator", "stage 5"]
    },
    {
      title: "Simple Interest — Worksheet Creator",
      kind: "Worksheet maker",
      url: "%s",
      ideas: ["simple-interest"],
      note: "Printable A4 worksheets, Sweet to Spicy, a textbook chapter's worth: a percentage of the principal with benchmark percentages, the teaching tool's double number lines to fill in, interest over years, months, days and other rate periods, the total, equal repayments, tables to complete, simple interest as a linear graph (read, draw, compare, the total), working backwards to the rate, time and principal, and spot the mistake; comparing offers, buying on terms and fluency to add. Answer key with the working.",
      tags: ["worksheet generator", "printable", "simple interest", "percentage of an amount", "principal", "interest rate", "per annum", "loan", "investment", "repayments", "buying on terms", "deposit", "linear graph", "I = PRN", "working backwards", "stage 5"]
    },
''' % (QZ, WS)
    wr("resources/toolLinks.js", s[:j] + NEW + s[j:]); print("  edited resources/toolLinks.js")
else: print("  already in toolLinks.js")

# ---------------------------------------------------------------- toolFamilies
FAM_ANCHOR = '''  "/interactive-tools/stage-5/number/earning-money/": [
    "/worksheet-creators/stage-5/number/earning-money.html",
    "/online-quizzes/stage-5/number/earning-money.html"
  ],
'''
FAM_NEW = '''  "%s": [
    "%s",
    "%s"
  ],
''' % (TOOL, WS, QZ)
insert_after("resources/toolFamilies.js", FAM_ANCHOR, FAM_NEW, '"' + TOOL + '": [')

# ---------------------------------------------------------------- homepage cards
s = rd("index.html")
def card_after(s, href_anchor, card, marker):
    if marker in s: print("  card already there:", marker); return s
    i = s.index('href="' + href_anchor + '"'); j = s.index("</a>\n", i) + len("</a>\n")
    print("  card added:", marker); return s[:j] + card + s[j:]
WS_CARD = '''<a class="resource-card mini" href="worksheet-creators/stage-5/number/simple-interest.html" target="_blank" rel="noopener" data-type="worksheet" data-stage="Stage 5" data-topic="Number" data-search="worksheet worksheet creator simple interest percentage of an amount principal interest rate per annum p.a. loan investment term deposit benchmark percentages 10% 5% 1% double number line interest for one year months part years days monthly rate quarterly rate rate periods total to repay final value equal repayments monthly fortnightly weekly table of values linear graph gradient I = PRN formula working backwards find the rate find the time find the principal spot the mistake compare offers buying on terms deposit balance fluency word problems sweet mild medium spicy answer key printable a4 financial mathematics stage 5 years 9 10 number ma5-fin-c-01.">
  <span class="mini-ico" aria-hidden="true">📝</span>
  <span class="mini-body"><h4>Simple Interest</h4><span class="mini-topic">Number · Financial mathematics</span></span>
</a>
'''
QZ_CARD = '''<a class="resource-card mini" href="online-quizzes/stage-5/number/simple-interest.html" target="_blank" rel="noopener" data-type="quiz" data-stage="Stage 5" data-topic="Number" data-search="student quiz online quiz simple interest percentage of an amount principal interest rate per annum p.a. loan investment interest for one year years months part years monthly rate quarterly rate total to repay final value repayments monthly fortnightly weekly work backwards find the rate find the time find the principal compare rates I = PRN number line calculator spot the mistake sweet mild medium spicy financial mathematics stage 5 years 9 10 number ma5-fin-c-01.">
  <span class="mini-ico" aria-hidden="true">✅</span>
  <span class="mini-body"><h4>Simple Interest</h4><span class="mini-topic">Number · Financial mathematics</span></span>
</a>
'''
s = card_after(s, "worksheet-creators/stage-5/number/earning-money.html", WS_CARD, 'href="worksheet-creators/stage-5/number/simple-interest.html"')
s = card_after(s, "online-quizzes/stage-5/number/earning-money.html", QZ_CARD, 'href="online-quizzes/stage-5/number/simple-interest.html"')
wr("index.html", s)

# ---------------------------------------------------------------- ?v= stamps, in dependency order
def stamp(target, name, users):
    v = md8(target)
    for rel in users:
        t = rd(rel); pat = re.compile(re.escape(name) + r"\?v=[0-9a-f]{8}")
        assert pat.search(t), (rel, name)
        t2 = pat.sub(name + "?v=" + v, t)
        if t2 != t: wr(rel, t2)
    print("  %-34s %s -> %s" % (target, v, ", ".join(users)))
TEA, STU = "portal/teacher/index.html", "portal/student/index.html"
stamp("portal/shared/mmtToolRegistry.js", "mmtToolRegistry.js", ["portal/shared/resultUtils.js", TEA, STU, "day-book/cloud.js"])
stamp("portal/shared/resultUtils.js",     "resultUtils.js",     ["portal/shared/quizInsights.js", TEA, STU, "day-book/cloud.js"])
stamp("portal/shared/quizInsights.js",    "quizInsights.js",    ["portal/teacher/analytics.js", TEA, STU, "day-book/cloud.js"])
stamp("portal/teacher/analytics.js",      "analytics.js",       [TEA])
stamp("day-book/cloud.js",                "cloud.js",           ["day-book/index.html", "day-book/plan.js"])
stamp("day-book/plan.js",                 "plan.js",            ["index.html", "resources/index.html", TEA])
stamp("resources/toolLinks.js",           "toolLinks.js",       ["resources/index.html", TEA, "day-book/index.html"])
stamp("resources/toolFamilies.js",        "toolFamilies.js",    ["resources/index.html", "day-book/index.html"])
print("done")
