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
TEACH_END = '@STAGES@<p>@CODE@</p>'
TOOL_B = '''    <button class="topB" id="pkTb" type="button" aria-haspopup="dialog" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="2.4"/><path d="M8.5 8V6.200A2.200 2.200 0 0 1 10.700 4h2.600a2.200 2.200 0 0 1 2.200 2.200V8M3 13.500h6.500M14.500 13.500H21M9.500 12h5v3.500h-5z"/></svg><span>Tools</span></button>
'''
TOOL_SH = '''<aside class="sheet tl" id="pkTools" role="dialog" aria-modal="true" aria-labelledby="pkTlH" hidden>
  <h2 id="pkTlH">Tools<button class="x" id="pkTx" type="button" aria-label="Close">&times;</button></h2>
  <h3>Students work on their own</h3>
  <div class="links topActions"><!-- mmt-links:self --><!-- /mmt-links --></div>
</aside>
<div class="qrV" id="pkQr" role="dialog" aria-modal="true" aria-labelledby="pkQrH" hidden></div>
'''
QUIZ_END = '<div id="mmtSubmitSlot"></div><div class="links"><div class="mmtlWrap"><!-- mmt-links:quiz --><!-- /mmt-links:quiz --></div></div><div id="mmtAuthSlot"></div>'
LVS = lambda c: ''.join(f'<button class="{c}lvl {k}" type="button" data-lv="{k}">{k.title()}</button>' for k in ('sweet', 'mild', 'medium', 'spicy'))   # the four levels: levels.css
QUIZ_TAIL = '<!-- ===== MMT student-code login + secure save + sign-in banner ===== -->\n<script src="/portal/shared/quizAuthUI.js?v=@AUTH@"></script>'
BMJ = ['pics/units.js', 'pics/houses.js', 'src/build-a-million/content.js', 'boards/board.js', 'boards/paper.js', 'boards/digits.js', 'src/build-a-million/boards.js']
BN = ['numbers.js', 'pics/units.js', 'pics/line.js', 'src/between/content.js', 'boards/board.js', 'boards/hang.js', 'boards/flag.js', 'src/between/boards.js']
NN = ['numbers.js', 'pics/units.js', 'pics/houses.js', 'pics/pieces.js', 'pics/expander.js', 'src/new-name/content.js', 'boards/board.js', 'boards/trade.js', 'boards/fold.js', 'src/new-name/boards.js']
BQ = NN + [x for x in BMJ + BN if x not in NN]       # its last two questions come from the two phases before
CN = ['numbers.js', 'pics/units.js', 'pics/strip.js', 'decimals.js', 'src/cut-ten/content.js', 'boards/board.js', 'boards/cut.js', 'boards/recut.js', 'src/cut-ten/boards.js']
CQ = CN + [x for x in BQ if x not in CN]       # and its last two go back to the three before
LG = ['numbers.js', 'pics/units.js', 'pics/strip.js', 'pics/line.js', 'decimals.js', 'pics/compare.js', 'src/longer/content.js']
TN = ['numbers.js', 'pics/units.js', 'pics/strip.js', 'decimals.js', 'pics/places.js', 'pics/copies.js', 'src/ten-times/content.js']
PAGES = {
  'build-a-million': dict(out='interactive-tools/stage-3/number/build-a-million/index.html', kind='tool', name='Build a Million', title='Build a Million: Stage 3 teaching tool', code='Stage 3: MA3-RN-01. Stage 2: MA2-RN-01.', stages=('To 1 billion', 'To 100 000'),
      desc='How big is 1 million? Build it from squares of millimetre paper, ten at a time, then read and write numbers to hundreds of millions, three digits at a time.',
      boards=True, js=BMJ + ['src/build-a-million/tool.js']),
  'build-ten-thousand-quiz': dict(out='online-quizzes/stage-2/number/build-ten-thousand.html', kind='quiz', name='Build Ten Thousand: Practice', title='Build Ten Thousand: student quiz', stage=2,
      desc='Build, read and write numbers to 100 000. Six to eight questions, Sweet to Spicy, read aloud if you want.',
      js=BMJ + ['src/build-a-million/quiz.js']),
  'build-a-million-sheet': dict(out='worksheet-creators/stage-3/number/build-a-million.html', kind='maker', name='Build a Million', title='Build a Million: worksheet creator', stages=('To 1 billion', 'To 100 000'),
      desc='Worksheets on numbers to 1 billion: shade it, name it, write it, count on and back, and put mistakes right. Choose what is on the page and how much of each picture is drawn. Large print, with answers.',
      js=BMJ + ['maker.js', 'src/build-a-million/sheet.js']),
  'build-a-million-lesson': dict(out='interactive-tools/stage-3/number/build-a-million/lesson-plan.html', kind='lesson', src='src/build-a-million/lesson.html', name='Build a Million', title='Build a Million: hands-on lesson',
      desc='One page: make 1 million from millimetre paper as a class, then the tool, then practice. Five questions to find where to start, what to listen for, and the paper to print.', js=[]),
  'build-a-million-quiz': dict(out='online-quizzes/stage-3/number/build-a-million.html', kind='quiz', name='Build a Million: Practice', title='Build a Million: student quiz',
      desc='Build, read and write numbers to 1 billion. Six to eight questions, Sweet to Spicy, read aloud if you want.',
      js=BMJ + ['src/build-a-million/quiz.js']),
  'new-name': dict(out='interactive-tools/stage-3/number/same-number-new-name/index.html', kind='tool', name='Same Number, New Name', title='Same Number, New Name: Stage 3 teaching tool', code='Stage 3: MA3-RN-01. Stage 2: MA2-RN-01.', stages=('To 1 billion', 'To 6 digits'),
      desc='One number, many names: 3400 is 34 hundreds. Trade ten of these for one of those, then fold a name away on a folding strip, to 1 billion.',
      boards=True, js=NN + ['src/new-name/tool.js']),
  'new-name-quiz': dict(out='online-quizzes/stage-3/number/same-number-new-name.html', kind='quiz', name='Same Number, New Name: Practice', title='Same Number, New Name: student quiz',
      desc='Trade, fold and rename numbers to 1 billion. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=NN + ['src/new-name/quiz.js']),
  'new-name-2-quiz': dict(out='online-quizzes/stage-2/number/same-number-new-name.html', kind='quiz', name='Same Number, New Name: Practice', title='Same Number, New Name: Stage 2 student quiz', stage=2,
      desc='Trade, fold and rename numbers to 6 digits. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=NN + ['src/new-name/quiz.js']),
  'new-name-sheet': dict(out='worksheet-creators/stage-3/number/same-number-new-name.html', kind='maker', name='Same Number, New Name', title='Same Number, New Name: worksheet creator', stages=('To 1 billion', 'To 6 digits'),
      desc='Worksheets on renaming numbers to 1 billion: draw the splitter, read a folded strip, trade ten for one, count back by using a new name, and put mistakes right. Choose what is on the page and how much of each picture is drawn. Large print, with answers.', js=NN + ['maker.js', 'src/new-name/sheet.js']),
  'new-name-lesson': dict(out='interactive-tools/stage-3/number/same-number-new-name/lesson-plan.html', kind='lesson', src='src/new-name/lesson.html', name='Same Number, New Name', title='Same Number, New Name: hands-on lesson',
      desc='One page: make a folding strip, fold a name away and read the number again, then the tool, then practice. Five questions to find where to start, what to listen for, and the strips to print.', js=[]),
  'between-lesson': dict(out='interactive-tools/stage-3/number/between-which-two/lesson-plan.html', kind='lesson', src='src/between/lesson.html', name='Between Which Two?', title='Between Which Two? Hands-on lesson',
      desc='One page: a rope number line, where 1 million goes on a line to 1 billion, cards to peg in order, then walk to the nearer end. Five questions to find where to start, what to listen for, and the cards to print.', js=[]),
  'between': dict(out='interactive-tools/stage-3/number/between-which-two/index.html', kind='tool', name='Between Which Two?', title='Between Which Two? Ordering and rounding: Stage 3 teaching tool', code='Stage 3: MA3-RN-01. Stage 2: MA2-RN-01.', stages=('To 1 billion', 'To 100 000'),
      desc='Order and round numbers to the millions on a number line. What is one step worth? Which two round numbers is it between, and which one is nearer?',
      boards=True, js=BN + ['src/between/tool.js']),
  'between-quiz': dict(out='online-quizzes/stage-3/number/between-which-two.html', kind='quiz', name='Between Which Two? Practice', title='Between Which Two? Ordering and rounding: student quiz',
      desc='Put numbers in order on a line, then round them, to 1 billion. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=BQ + ['src/between/quiz.js']),
  'between-sheet': dict(out='worksheet-creators/stage-3/number/between-which-two.html', kind='maker', name='Between Which Two?', title='Between Which Two? Ordering and rounding: worksheet creator', stages=('To 1 billion', 'To 100 000'),
      desc='Worksheets on ordering and rounding numbers to 1 billion: read and draw on a number line, put numbers in order, find the two round numbers it is between, round to any place, and work backwards. Choose what is on the page and how much help there is. Large print, with answers.', js=BN + ['maker.js', 'src/between/sheet.js']),
  'between-2-quiz': dict(out='online-quizzes/stage-2/number/between-which-two.html', kind='quiz', name='Between Which Two? Practice', title='Between Which Two? Ordering and rounding: Stage 2 student quiz', stage=2,
      desc='Put numbers in order on a line, then round them, to 100 000. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=BQ + ['src/between/quiz.js']),
  'cut-ten': dict(out='interactive-tools/stage-3/number/cut-it-in-ten/index.html', kind='tool', name='Cut It in Ten', title='Cut It in Ten: tenths, hundredths and thousandths. Stage 3 teaching tool', code='Stage 3: MA3-RN-02. Stage 2: MA2-RN-02.', stages=('To thousandths', 'To hundredths'),
      desc='One strip is 1. Cut it into ten, then cut a part into ten, and again, and colour it by hand: tenths, hundredths, thousandths. Then drag a line to find the other names one length has.',
      boards=True, js=CN + ['src/cut-ten/tool.js']),
  'cut-ten-lesson': dict(out='interactive-tools/stage-3/number/cut-it-in-ten/lesson-plan.html', kind='lesson', src='src/cut-ten/lesson.html', name='Cut It in Ten', title='Cut It in Ten: hands-on lesson',
      desc='A hands-on lesson on tenths, hundredths and thousandths: a paper strip a metre long is called 1, and students cut it into ten, again and again. With the strip, number cards and five questions to find the starting level.', js=[]),
  'cut-ten-sheet': dict(out='worksheet-creators/stage-3/number/cut-it-in-ten.html', kind='maker', name='Cut It in Ten', title='Cut It in Ten: decimals to thousandths, worksheet creator', stages=('To thousandths', 'To hundredths'),
      desc='Worksheets on tenths, hundredths and thousandths: shade a strip that is 1, or cut one with a ruler, read it, find its other names, write it, count past a tenth, and put mistakes right. Choose what is on the page and how much of each picture is drawn. Large print, with answers.', js=CN + ['maker.js', 'src/cut-ten/sheet.js']),
  'cut-ten-quiz': dict(out='online-quizzes/stage-3/number/cut-it-in-ten.html', kind='quiz', name='Cut It in Ten: Practice', title='Cut It in Ten: decimals to thousandths, student quiz',
      desc='Cut it, colour it and name it: decimals to thousandths. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=CQ + ['src/cut-ten/quiz.js']),
  'cut-ten-2-quiz': dict(out='online-quizzes/stage-2/number/cut-it-in-ten.html', kind='quiz', name='Cut It in Ten: Practice', title='Cut It in Ten: tenths and hundredths, Stage 2 student quiz', stage=2,
      desc='Cut it, colour it and name it: tenths and hundredths. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=CQ + ['src/cut-ten/quiz.js']),
  'longer': dict(out='interactive-tools/stage-3/number/does-longer-mean-larger/index.html', kind='tool', name='Does Longer Mean Larger?', title='Does Longer Mean Larger? Comparing decimals: Stage 3 teaching tool', code='Stage 3: MA3-RN-02. Stage 2: MA2-RN-02.', stages=('To thousandths', 'To hundredths'), own=('Your own numbers', 'Compare them'),
      desc='Is 0.35 larger than 0.8, because it is longer? Say which, then see the strips. Put decimals in order, decide which zeros are needed, and zoom in to find a decimal on a number line.', js=LG + ['src/longer/tool.js']),
  'longer-quiz': dict(out='online-quizzes/stage-3/number/does-longer-mean-larger.html', kind='quiz', name='Does Longer Mean Larger? Practice', title='Does Longer Mean Larger? Comparing decimals: student quiz',
      desc='Compare and order decimals to thousandths, and find them on a number line. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=LG + ['src/longer/quiz.js']),
  'longer-2-quiz': dict(out='online-quizzes/stage-2/number/does-longer-mean-larger.html', kind='quiz', name='Does Longer Mean Larger? Practice', title='Does Longer Mean Larger? Comparing decimals: Stage 2 student quiz', stage=2,
      desc='Compare and order decimals to hundredths, and find them on a number line. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=LG + ['src/longer/quiz.js']),
  'longer-sheet': dict(out='worksheet-creators/stage-3/number/does-longer-mean-larger.html', kind='sheet', name='Does Longer Mean Larger?', title='Does Longer Mean Larger? Comparing decimals: one-page worksheet creator', stages=('To thousandths', 'To hundredths'),
      desc='A one-page worksheet on comparing and ordering decimals, in large print with new numbers every time. One page for each level, Sweet to Spicy, with an answer page.', js=LG + ['sheet.js', 'src/longer/sheet.js']),
  'longer-lesson': dict(out='interactive-tools/stage-3/number/does-longer-mean-larger/lesson-plan.html', kind='lesson', src='src/longer/lesson.html', name='Does Longer Mean Larger?', title='Does Longer Mean Larger? Hands-on lesson',
      desc='A hands-on lesson on comparing decimals: students stand at 0.8, 0.35, 0.5 and 0.50 on a line 10 metres long, then zoom in from 0.4 to 0.5. With number cards and five questions to find the starting level.', js=[]),
  'ten-times': dict(out='interactive-tools/stage-3/number/ten-times-as-large/index.html', kind='tool', name='Ten Times as Large', title='Ten Times as Large: multiplying and dividing decimals by 10 and 100. Stage 3 teaching tool', code='Stage 3: MA3-RN-02. Stage 2: MA2-RN-01.', stages=('Decimals', 'Whole numbers'), own=('Your own number', 'Move the digits'),
      desc='Make a number 10 or 100 times as large, or find one tenth or one hundredth of it. The digits move from place to place and the point stays. What is each digit worth now?', js=TN + ['src/ten-times/tool.js']),
  'ten-times-quiz': dict(out='online-quizzes/stage-3/number/ten-times-as-large.html', kind='quiz', name='Ten Times as Large: Practice', title='Ten Times as Large: decimals, student quiz',
      desc='Make decimals 10 and 100 times as large, find one tenth and one hundredth of them, and say what each digit is worth. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=TN + ['src/ten-times/quiz.js']),
  'ten-times-2-quiz': dict(out='online-quizzes/stage-2/number/ten-times-as-large.html', kind='quiz', name='Ten Times as Large: Practice', title='Ten Times as Large: whole numbers, Stage 2 student quiz', stage=2,
      desc='Make whole numbers 10, 100 and 1000 times as large, and say what each digit is worth. Six to eight questions, Sweet to Spicy, read aloud if you want.', js=TN + ['src/ten-times/quiz.js']),
  'ten-times-sheet': dict(out='worksheet-creators/stage-3/number/ten-times-as-large.html', kind='sheet', name='Ten Times as Large', title='Ten Times as Large: one-page worksheet creator', stages=('Decimals', 'Whole numbers'),
      desc='A one-page worksheet on making numbers 10 and 100 times as large and finding one tenth of them, in large print with new numbers every time. One page for each level, Sweet to Spicy, with an answer page.', js=TN + ['sheet.js', 'src/ten-times/sheet.js']),
  'ten-times-lesson': dict(out='interactive-tools/stage-3/number/ten-times-as-large/lesson-plan.html', kind='lesson', src='src/ten-times/lesson.html', name='Ten Times as Large', title='Ten Times as Large: hands-on lesson',
      desc='A hands-on lesson on multiplying and dividing decimals by 10. Students are the digits on a place value chart on the floor, and the point stays where it is. With cards to print.', js=[]),
}
def build(key):
    p = PAGES[key]; quiz = p['kind'] == 'quiz'; out = os.path.join(ROOT, p['out'])
    import hashlib
    auth = hashlib.md5(open(os.path.join(ROOT, 'portal/shared/quizAuthUI.js'), 'rb').read()).hexdigest()[:8]
    mk = p['kind'] == 'maker'; sheet = p['kind'] == 'sheet' or mk; t = rd(p.get('src') or ('maker.html' if mk else 'sheet.html' if sheet else 'page.html')); sheet = sheet or p['kind'] == 'lesson'
    for k, v in [('<!--@HEAD@-->', head(p['out'].count('/'))), ('@SHEETTOP@', '' if quiz else TEACH_TOP + (OWN_TOP.replace('@OWNT@', p['own'][1]).replace('@OWN@', p['own'][0]) if p.get('own') else '')), ('@SHEETEND@', QUIZ_END if quiz else TEACH_END), ('@STAGES@', ('<div><h2>Numbers</h2><div class="chips" role="group" aria-label="Numbers"><button class="chip" type="button" data-stage="2">%s</button><button class="chip" type="button" data-stage="3">%s</button></div></div>' if mk else '<div role="group" aria-label="Numbers"><button class="chip" type="button" data-stage="2">%s</button><button class="chip" type="button" data-stage="3">%s</button></div>' if sheet else '<h3>Numbers</h3><div class="seg" role="group" aria-label="Numbers"><button type="button" data-stage="2">%s</button><button type="button" data-stage="3">%s</button></div>') % (p['stages'][1], p['stages'][0]) if p.get('stages') else ''), ('@TAIL@', QUIZ_TAIL.replace('@AUTH@', auth) if quiz else ''),
                 ('@BTN@', 'Menu' if quiz else 'Teacher'), ('@LVS@', LVS('chip ' if sheet else '')), ('@TOOLB@', '' if quiz else TOOL_B), ('@TOOLSH@', '' if quiz else TOOL_SH), ('@AGAIN@', 'Start again' if quiz else 'New numbers'), ('@TABS@', '    <nav class="tabs" id="pkTabs" aria-label="Boards and questions"></nav>\n' if p.get('boards') else ''), ('@BDSET@', '\n  <div class="bdSet" id="pkBd" hidden></div>' if p.get('boards') else ''), ('@TITLE@', p['title']), ('@NAME@', p['name']), ('@DESC@', p['desc']), ('@CODE@', p.get('code', '')), ('@CSS@', rd('sheet.css') + (rd('maker.css') if mk else '') + ('' if p['kind'] == 'lesson' else rd('levels.css')) if sheet else rd('kit.css') + rd('levels.css') + rd('pics/pics.css') + (rd('boards/board.css') if any(f.startswith('boards/') for f in p['js']) else '')), ('@JS@', '' if not p['js'] else '\n'.join((['window.PK_STAGE = 2;'] if p.get('stage') == 2 else []) + [rd('kit.js')] + [rd(f) for f in p['js']]))]:
        t = t.replace(k, v)
    left = re.findall(r'@[A-Z]{3,}@', t)
    if left: raise SystemExit('not filled in: %s' % left)
    os.makedirs(os.path.dirname(out), exist_ok=True); old = open(out, encoding='utf-8').read() if os.path.exists(out) else None
    open(out, 'w', encoding='utf-8').write(t); print('built', p['out'], len(t))
    if p['kind'] == 'lesson': return
    r = subprocess.run(['node', 'tools/build-links.mjs', '--page', out], cwd=ROOT, capture_output=True, text=True); print('  ', (r.stdout or r.stderr).strip()[:300])
for k in (sys.argv[1:] or PAGES): build(k)
