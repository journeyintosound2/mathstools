import hashlib, os, re, sys
R = os.getcwd()
def rd(p): return open(os.path.join(R, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(R, p), 'w', encoding='utf-8').write(s)
def h8(p): return hashlib.md5(open(os.path.join(R, p), 'rb').read()).hexdigest()[:8]
URL = '/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/'
old = h8('resources/toolLinks.js')

# 1. toolLinks: the teaching tool under MA5-ALG-P-01, after the whole-topic worksheet (before Complete the Square)
tl = 'resources/toolLinks.js'; s = rd(tl)
if URL in s: sys.exit('STOP: toolLinks already has the tool')
g = s.find('"MA5-ALG-P-01": [')
i = s.find('url: "/worksheet-creators/stage-5/algebra/algebraic-techniques-b/"', g); j = s.find('\n    },\n', i)
if g < 0 or i < 0 or j < 0: sys.exit('STOP: the Algebraic Techniques B worksheet row was not found')
row = '''
    {
      title: "Simplifying Algebraic Fractions: Factors and Indices",
      kind: "Teacher tool",
      url: "/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/",
      ideas: ["fractions-pronumerals"],
      note: "Every number and pronumeral becomes its factors, as tiles: a factor on top and the same factor underneath make a pair, and each pair is 1 (a/a = 1 for every a except 0). What's left stays on its own side, so the index law is seen, not remembered. Simplify (with indices), multiply and divide (turn the second over), and add and subtract (the common denominator built from the factors of each bottom, then a check that a factor only divides out of a sum if it is in every term). Test it with numbers, including the value that makes a bottom 0.",
      tags: ["algebraic fractions", "simplifying algebraic fractions", "pronumerals in the denominator", "indices", "index laws", "highest common factor", "lowest common denominator", "common denominator", "multiplying algebraic fractions", "dividing algebraic fractions", "reciprocal", "adding algebraic fractions", "subtracting algebraic fractions", "cancelling", "prime factors", "negative indices", "substitution", "stage 5", "path"]
    },'''
k = j + len('\n    },'); wr(tl, s[:k] + row + s[k:])

# 2. homepage: an Interactive card, straight after the Adding and Subtracting Algebraic Fractions card
hp = 'index.html'; s = rd(hp)
if 'href="interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/index.html"' in s: sys.exit('STOP: homepage card already there')
i = s.find('href="interactive-tools/stage-5/algebra/algebraic-fractions/index.html"'); b0 = s.find('</a>', i)
if i < 0 or b0 < 0: sys.exit('STOP: the Algebraic Fractions card was not found')
ref = s[s.rfind('<a ', 0, i):b0]
ico = re.search(r'<span class="resource-type">.*?</span>Interactive Tool</span>', ref, re.S)
if not ico: sys.exit('STOP: reference card not as expected')
card = '''
<a class="resource-card " href="interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/index.html" target="_blank" rel="noopener" data-type="interactive" data-stage="Years 7&#8211;10" data-topic="Algebra" data-stages="5" data-codes="MA5-ALG-P-01" data-ideas="MA5-ALG-P-01/fractions-pronumerals" data-added="2026-12-09" data-search="interactive interactive tools simplifying algebraic fractions algebraic fractions pronumerals in the denominator indices index laws factors prime factors pairs cancelling highest common factor multiply divide reciprocal add subtract common denominator lowest common denominator negative indices substitution path stage 5 years 7&#8211;10 algebra ma5-alg-p-01 whole-class teaching every number and pronumeral as its factors: each pair is 1.">
  <div class="resource-top">
    ''' + ico.group(0) + '''
    <span class="status-label">Whole-class teaching</span>
  </div>
  <h4>Simplifying Algebraic Fractions: Factors and Indices</h4>
  <span class="outcome-code">MA5-ALG-P-01</span>
  <p>12<em>a</em>&sup2;<em>b</em>/18<em>ab</em>&sup3; as factor tiles: a factor on top and the same factor underneath make a pair, and each pair is 1. What&rsquo;s left stays on its own side, so the index law is seen, not remembered. Multiply and divide, add and subtract with pronumerals in the denominator, and test it with numbers &mdash; including the value that makes a bottom 0.</p>
  <div class="resource-meta"><span>Years 7&#8211;10</span><span>Algebra</span></div>
  <span class="resource-link">Open &rarr;</span>
</a>'''
at = b0 + 4
wr(hp, s[:at] + card + s[at:])

# 3. the Adding and Subtracting Algebraic Fractions tool's Tools menu: this tool first among the related tools
af = 'tools/tool-shell/src/algebraic-fractions.html'; s = rd(af)
if URL in s: print('AF menu already links the tool')
else:
    m = s.find('id="toolsMenu"'); r = s.find('<div class="menuRule" role="separator"></div>', m)
    if m < 0 or r < 0: sys.exit('STOP: AF Tools menu not found')
    r += len('<div class="menuRule" role="separator"></div>')
    link = '\n            <a class="toolLink" href="/interactive-tools/stage-5/algebra/simplifying-algebraic-fractions/">Simplifying Algebraic Fractions<small>Path: pronumerals and indices underneath, as factor tiles</small></a>'
    wr(af, s[:r] + link + s[r:])

# 4. ?v= for toolLinks.js
new = h8(tl); n = 0
for r in ['resources/index.html', 'day-book/index.html', 'portal/teacher/index.html']:
    t = rd(r); c = t.count(f'toolLinks.js?v={old}')
    if c: wr(r, t.replace(f'toolLinks.js?v={old}', f'toolLinks.js?v={new}')); n += c
if not n: sys.exit(f'STOP: no reference to toolLinks.js?v={old}')
print(f'toolLinks.js: {old} -> {new} ({n} references)')
print('done')
