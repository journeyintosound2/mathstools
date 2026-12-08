import hashlib, os, re, sys
R = os.getcwd()
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def h8(p): return hashlib.md5(open(os.path.join(R, p), 'rb').read()).hexdigest()[:8]
URL = '/worksheet-creators/stage-5/algebra/algebraic-fractions.html'
old = {f: h8(f) for f in ['resources/toolLinks.js', 'resources/toolFamilies.js']}

# 1. toolLinks: the worksheet row straight after the quiz row
tl = 'resources/toolLinks.js'; s = rd(tl)
if URL in s: sys.exit('STOP: toolLinks already has the worksheet')
i = s.find('url: "/online-quizzes/stage-5/algebra/algebraic-fractions.html"'); j = s.find('\n    },\n', i)
if i < 0 or j < 0: sys.exit('STOP: quiz row not found in toolLinks')
row = '''
    {
      title: "Adding and Subtracting Algebraic Fractions — Worksheet Creator",
      kind: "Worksheet maker",
      url: "/worksheet-creators/stage-5/algebra/algebraic-fractions.html",
      ideas: ["fractions-numerical"],
      note: "Printable A4 worksheets, Sweet to Spicy, with the teaching tool's bars printed: the bar model (shade the join, rename, count), same denominators, equivalent fractions and the lowest common denominator, different denominators, a whole and a fraction, simplest form, two pronumerals, true for every value (substitute into the question and its answer; a wrong answer that only works for x = 0), working backwards and solving, worded questions and spot the mistake; fluency to add. Renaming boxes faded by level. Adding, subtracting or both; x only or other letters. Answer key with the bars shaded and the working.",
      tags: ["worksheet generator", "printable", "algebraic fractions", "adding algebraic fractions", "subtracting algebraic fractions", "numerical denominators", "common denominator", "lowest common denominator", "equivalent fractions", "simplest form", "two pronumerals", "like terms", "substitution", "bar model", "working backwards", "spot the mistake", "answer key", "stage 5"]
    },'''
k = j + len('\n    },'); wr(tl, s[:k] + row + s[k:])

# 2. toolFamilies: worksheet first, then the quiz (the house order)
tf = 'resources/toolFamilies.js'; s = rd(tf)
a = '''  "/interactive-tools/stage-5/algebra/algebraic-fractions/": [
    "/online-quizzes/stage-5/algebra/algebraic-fractions.html"
  ],'''
if s.count(a) != 1: sys.exit('STOP: family line not found')
wr(tf, s.replace(a, '''  "/interactive-tools/stage-5/algebra/algebraic-fractions/": [
    "/worksheet-creators/stage-5/algebra/algebraic-fractions.html",
    "/online-quizzes/stage-5/algebra/algebraic-fractions.html"
  ],'''))

# 3. homepage: a worksheet mini card, built like the Paying Over Time one, after the last Stage 5 algebra worksheet card
hp = 'index.html'; s = rd(hp)
if 'href="worksheet-creators/stage-5/algebra/algebraic-fractions.html"' in s: sys.exit('STOP: homepage card already there')
i = s.find('href="worksheet-creators/stage-5/number/paying-over-time.html"'); a0 = s.rfind('<a ', 0, i); b0 = s.find('</a>', i)
ref = s[a0:b0 + 4]
ico = re.search(r'<span class="mini-ico"[^>]*>.*?</span>', ref, re.S)
if not ico or 'mini-body' not in ref: sys.exit('STOP: reference worksheet card not as expected')
anchors = [m.start() for m in re.finditer(r'<a class="resource-card mini" href="worksheet-creators/stage-5/algebra/[^"]+"', s)]
at = s.find('</a>', anchors[-1]) + 4 if anchors else b0 + 4
card = '''
<a class="resource-card mini" href="worksheet-creators/stage-5/algebra/algebraic-fractions.html" target="_blank" rel="noopener" data-type="worksheet" data-stage="Stage 5" data-topic="Algebra" data-search="worksheet worksheet creator printable answer key adding and subtracting algebraic fractions algebraic fractions numerical denominators common denominator lowest common denominator equivalent fractions simplest form two pronumerals like terms substitution bar model working backwards spot the mistake sweet mild medium spicy algebraic techniques stage 5 years 9 10 algebra ma5-alg-c-01">
  ''' + ico.group(0) + '''
  <span class="mini-body"><h4>Adding and Subtracting Algebraic Fractions</h4><span class="mini-topic">Algebra · Algebraic techniques</span></span>
</a>'''
wr(hp, s[:at] + card + s[at:])

# 4. ?v= for toolLinks.js and toolFamilies.js
for f in ['resources/toolLinks.js', 'resources/toolFamilies.js']:
    b = os.path.basename(f); new = h8(f); n = 0
    for r in ['resources/index.html', 'day-book/index.html', 'portal/teacher/index.html']:
        t = rd(r); c = t.count(f'{b}?v={old[f]}')
        if c: wr(r, t.replace(f'{b}?v={old[f]}', f'{b}?v={new}')); n += c
    if not n: sys.exit(f'STOP: no reference to {b}?v={old[f]}')
    print(f'{b}: {old[f]} -> {new} ({n} references)')
print('done: anchor card', 'stage-5 algebra worksheet' if anchors else 'paying-over-time worksheet')
