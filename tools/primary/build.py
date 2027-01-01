#!/usr/bin/env python3
"""Builds the Stage 2 and 3 pages (tools/primary). Run from anywhere:  python3 tools/primary/build.py [name ...]
   One line per page in PAGES. Edit kit.css, kit.js, pics/ or src/, then run this: never edit a built page.
   The menus are then written by tools/build-links.mjs, which this runs for each built page."""
import os, re, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
rd = lambda p: open(os.path.join(HERE, p), encoding='utf-8').read()
def head(depth):
    up = '../' * depth
    return ('<!-- Cloudflare Web Analytics --><script type=\'module\' src=\'https://static.cloudflareinsights.com/beacon.min.js\' data-cf-beacon=\'{"token": "cf81850ba684422f95853dd3ff1b2a1f"}\'></script><!-- End Cloudflare Web Analytics -->\n'
            f'<!-- mmt-pwa -->\n<link rel="manifest" href="{up}manifest.webmanifest">\n<meta name="theme-color" content="#1f3a5f">\n<link rel="apple-touch-icon" href="{up}icons/apple-touch-icon.png">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="MMT">\n<script src="{up}pwa.js" defer></script>\n<!-- /mmt-pwa -->')
TEACH_TOP = '<button class="shB" id="pkCheck" type="button">Where do we start? <span>5 questions</span></button>'
OWN_TOP = '\n  <button class="shB" id="pkOwn" type="button" data-part="own">@OWN@ <span>@OWNT@</span></button>'
TEACH_END = '@STAGES@<h3>More</h3><div class="links topActions"><!-- mmt-links:self --><!-- /mmt-links --></div><p>@CODE@</p>'
QUIZ_END = '<div id="mmtSubmitSlot"></div><div class="links"><div class="mmtlWrap"><!-- mmt-links:quiz --><!-- /mmt-links:quiz --></div></div><div id="mmtAuthSlot"></div>'
QUIZ_TAIL = '<!-- ===== MMT student-code login + secure save + sign-in banner ===== -->\n<script src="/portal/shared/quizAuthUI.js?v=@AUTH@"></script>'
BN = ['numbers.js', 'pics/units.js', 'pics/line.js', 'src/between/content.js']
NN = ['numbers.js', 'pics/units.js', 'pics/houses.js', 'pics/pieces.js', 'pics/expander.js', 'src/new-name/content.js']
CN = ['numbers.js', 'pics/units.js', 'pics/strip.js', 'src/cut-ten/content.js']
PAGES = {
  'build-a-million': dict(out='interactive-tools/stage-3/number/build-a-million/index.html', kind='tool', name='Build a Million', title='Build a Million: Stage 3 teaching tool', code='Stage 3: MA3-RN-01. Stage 2: MA2-RN-01.', stages=('To 1 billion', 'To 100 000'),
      desc='How big is 1 million? Build it from squares of millimetre paper, ten at a time, then read and write numbers to hundreds of millions, three digits at a time.',
      js=['pics/units.js', 'pics/houses.js', 'src/build-a-million/content.js', 'src/build-a-million/tool.js']),
  'build-ten-thousand-quiz': dict(out='online-quizzes/stage-2/number/build-ten-thousand.html', kind='quiz', name='Build Ten Thousand: Practice', title='Build Ten Thousand: student quiz', stage=2,
      desc='Build, read and write numbers to 100 000. Six to eight questions, Sweet to Spicy, read aloud if you want.',
      js=['pics/units.js', 'pics/houses.js', 'src/build-a-million/content.js', 'src/build-a-million/quiz.js']),
  'build-a-million-sheet': dict(out='worksheet-creators/stage-3/number/build-a-million.html', kind='sheet', name='Build a Million', title='Build a Million: one-page worksheet creator', stages=('To 1 billion', 'To 100 000'),
      desc='A one-page worksheet on numbers to 1 billion, in large print with new numbers every time. One page for each level, Sweet to Spicy, with an answer page.',
      js=['pics/units.js', 'pics/houses.js', 'src/build-a-million/content.js', 'sheet.js', 'src/build-a-million/sheet.js']),
  'build-a-million-lesson': dict(out='interactive-tools/stage-3/number/build-a-million/lesson-plan.html', kind='lesson', src='src/build-a-million/lesson.html', name='Build a Million', title='Build a Million: hands-on lesson',
      desc='One page: make 1 million from millimetre paper as a class, then the tool, then practice. Five questions to find where to start, what to listen for, and the paper to print.', js=[]),
  'build-a-million-quiz': dict(out='online-quizzes/stage-3/number/build-a-million.html', kind='quiz', name='Build a Million: Practice', title='Build a Million: student quiz',
      desc='Build, read and write numbers to 1 billion. Six to eight questions, Sweet to Spicy, read aloud if you want.',
      js=['pics/units.js', 'pics/houses.js', 'src/build-a-million/content.js', 'src/build-a-million/quiz.js']),
  'new-name': dict(out='interactive-tools/stage-3/number/partition-splitter/index.html', kind='tool', name='Same Number, New Name', title='Same Number, New Name: Stage 3 teaching tool', code='Stage 3: MA3-RN-01. Stage 2: MA2-RN-01.', stages=('To 1 billion', 'To 6 digits'), own=('Your own number', 'Fold it or trade it'),
      desc='One number, many names: 3400 is 34 hundreds. Trade ten of these for one of those, then fold a name away on a folding strip, to 1 billion.',
      js=NN + ['src/new-name/tool.js']),
  'new-name-quiz': dict(out='online-quizzes/stage-3/number/same-number-new-name.html', kind='quiz', name='Same Number, New Name: Practice', title='Same Number, New Name: student quiz',
      desc='Trade, fold and rename numbers to 1 billion. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=NN + ['src/new-name/quiz.js']),
  'new-name-2-quiz': dict(out='online-quizzes/stage-2/number/same-number-new-name.html', kind='quiz', name='Same Number, New Name: Practice', title='Same Number, New Name: Stage 2 student quiz', stage=2,
      desc='Trade, fold and rename numbers to 6 digits. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=NN + ['src/new-name/quiz.js']),
  'new-name-sheet': dict(out='worksheet-creators/stage-3/number/same-number-new-name.html', kind='sheet', name='Same Number, New Name', title='Same Number, New Name: one-page worksheet creator', stages=('To 1 billion', 'To 6 digits'),
      desc='A one-page worksheet on renaming numbers to 1 billion, in large print with new numbers every time. One page for each level, Sweet to Spicy, with an answer page.', js=NN + ['sheet.js', 'src/new-name/sheet.js']),
  'new-name-lesson': dict(out='interactive-tools/stage-3/number/partition-splitter/lesson-plan.html', kind='lesson', src='src/new-name/lesson.html', name='Same Number, New Name', title='Same Number, New Name: hands-on lesson',
      desc='One page: make a folding strip, fold a name away and read the number again, then the tool, then practice. Five questions to find where to start, what to listen for, and the strips to print.', js=[]),
  'between-lesson': dict(out='interactive-tools/stage-3/number/between-which-two/lesson-plan.html', kind='lesson', src='src/between/lesson.html', name='Between Which Two?', title='Between Which Two? Hands-on lesson',
      desc='One page: a rope number line, where 1 million goes on a line to 1 billion, cards to peg in order, then walk to the nearer end. Five questions to find where to start, what to listen for, and the cards to print.', js=[]),
  'between': dict(out='interactive-tools/stage-3/number/between-which-two/index.html', kind='tool', name='Between Which Two?', title='Between Which Two? Ordering and rounding: Stage 3 teaching tool', code='Stage 3: MA3-RN-01. Stage 2: MA2-RN-01.', stages=('To 1 billion', 'To 100 000'), own=('Your own number', 'Which two?'),
      desc='Order and round numbers to the millions on a number line. What is one step worth? Which two round numbers is it between, and which one is nearer?',
      js=BN + ['src/between/tool.js']),
  'between-quiz': dict(out='online-quizzes/stage-3/number/between-which-two.html', kind='quiz', name='Between Which Two? Practice', title='Between Which Two? Ordering and rounding: student quiz',
      desc='Order and round numbers in the millions. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=BN + ['src/between/quiz.js']),
  'between-sheet': dict(out='worksheet-creators/stage-3/number/between-which-two.html', kind='sheet', name='Between Which Two?', title='Between Which Two? Ordering and rounding: one-page worksheet creator', stages=('To 1 billion', 'To 100 000'),
      desc='A one-page worksheet on ordering and rounding numbers in the millions, in large print with new numbers every time. One page for each level, Sweet to Spicy, with an answer page.', js=BN + ['sheet.js', 'src/between/sheet.js']),
  'between-2-quiz': dict(out='online-quizzes/stage-2/number/between-which-two.html', kind='quiz', name='Between Which Two? Practice', title='Between Which Two? Ordering and rounding: Stage 2 student quiz', stage=2,
      desc='Order and round numbers to 100 000. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=BN + ['src/between/quiz.js']),
  'cut-ten': dict(out='interactive-tools/stage-3/number/cut-it-in-ten/index.html', kind='tool', name='Cut It in Ten', title='Cut It in Ten: tenths, hundredths and thousandths. Stage 3 teaching tool', code='Stage 3: MA3-RN-02. Stage 2: MA2-RN-02.', stages=('To thousandths', 'To hundredths'), own=('Your own number', 'Cut it up'),
      desc='One strip is 1. Cut it into ten, then cut a part into ten, and again: tenths, hundredths, thousandths. Make a decimal from its parts, then find its other names.', js=CN + ['src/cut-ten/tool.js']),
  'cut-ten-lesson': dict(out='interactive-tools/stage-3/number/cut-it-in-ten/lesson-plan.html', kind='lesson', src='src/cut-ten/lesson.html', name='Cut It in Ten', title='Cut It in Ten: hands-on lesson',
      desc='A hands-on lesson on tenths, hundredths and thousandths: a paper strip a metre long is called 1, and students cut it into ten, again and again. With the strip, number cards and five questions to find the starting level.', js=[]),
  'cut-ten-sheet': dict(out='worksheet-creators/stage-3/number/cut-it-in-ten.html', kind='sheet', name='Cut It in Ten', title='Cut It in Ten: decimals to thousandths, one-page worksheet creator', stages=('To thousandths', 'To hundredths'),
      desc='A one-page worksheet on tenths, hundredths and thousandths, in large print with new numbers every time. One page for each level, Sweet to Spicy, with an answer page.', js=CN + ['sheet.js', 'src/cut-ten/sheet.js']),
  'cut-ten-quiz': dict(out='online-quizzes/stage-3/number/cut-it-in-ten.html', kind='quiz', name='Cut It in Ten: Practice', title='Cut It in Ten: decimals to thousandths, student quiz',
      desc='Make and name decimals to thousandths. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=CN + ['src/cut-ten/quiz.js']),
  'cut-ten-2-quiz': dict(out='online-quizzes/stage-2/number/cut-it-in-ten.html', kind='quiz', name='Cut It in Ten: Practice', title='Cut It in Ten: tenths and hundredths, Stage 2 student quiz', stage=2,
      desc='Make and name tenths and hundredths. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=CN + ['src/cut-ten/quiz.js']),
}
def build(key):
    p = PAGES[key]; quiz = p['kind'] == 'quiz'; out = os.path.join(ROOT, p['out'])
    import hashlib
    auth = hashlib.md5(open(os.path.join(ROOT, 'portal/shared/quizAuthUI.js'), 'rb').read()).hexdigest()[:8]
    sheet = p['kind'] == 'sheet'; t = rd(p.get('src') or ('sheet.html' if sheet else 'page.html')); sheet = sheet or p['kind'] == 'lesson'
    for k, v in [('<!--@HEAD@-->', head(p['out'].count('/'))), ('@SHEETTOP@', '' if quiz else TEACH_TOP + (OWN_TOP.replace('@OWNT@', p['own'][1]).replace('@OWN@', p['own'][0]) if p.get('own') else '')), ('@SHEETEND@', QUIZ_END if quiz else TEACH_END), ('@STAGES@', ('<div role="group" aria-label="Numbers"><button class="chip" type="button" data-stage="2">%s</button><button class="chip" type="button" data-stage="3">%s</button></div>' if sheet else '<h3>Numbers</h3><div class="seg" role="group" aria-label="Numbers"><button type="button" data-stage="2">%s</button><button type="button" data-stage="3">%s</button></div>') % (p['stages'][1], p['stages'][0]) if p.get('stages') else ''), ('@TAIL@', QUIZ_TAIL.replace('@AUTH@', auth) if quiz else ''),
                 ('@BTN@', 'Menu' if quiz else 'Teacher'), ('@AGAIN@', 'Start again' if quiz else 'New numbers'), ('@TITLE@', p['title']), ('@NAME@', p['name']), ('@DESC@', p['desc']), ('@CODE@', p.get('code', '')), ('@CSS@', rd('sheet.css') if sheet else rd('kit.css') + rd('pics/pics.css')), ('@JS@', '' if not p['js'] else '\n'.join((['window.PK_STAGE = 2;'] if p.get('stage') == 2 else []) + [rd('kit.js')] + [rd(f) for f in p['js']]))]:
        t = t.replace(k, v)
    left = re.findall(r'@[A-Z]{3,}@', t)
    if left: raise SystemExit('not filled in: %s' % left)
    os.makedirs(os.path.dirname(out), exist_ok=True); old = open(out, encoding='utf-8').read() if os.path.exists(out) else None
    open(out, 'w', encoding='utf-8').write(t); print('built', p['out'], len(t))
    if p['kind'] == 'lesson': return
    r = subprocess.run(['node', 'tools/build-links.mjs', '--page', out], cwd=ROOT, capture_output=True, text=True); print('  ', (r.stdout or r.stderr).strip()[:300])
for k in (sys.argv[1:] or PAGES): build(k)
