#!/usr/bin/env python3
"""Write the shell page of every student quiz that stands on the shared quiz frame.

    python3 tools/quiz-frame/shells.py            # every quiz in QUIZZES
    python3 tools/quiz-frame/shells.py name …     # only some

A shell is the page itself: the MMT topbar, the card + model layout, the level
chooser and the certificate (all the frame's markup), then
  /online-quizzes/shared/qframe.css  and  qframe.js   (the frame)
  <folder>/quiz.js (+ quiz.css)                       (the quiz's own questions and model)
  /portal/shared/quizAuthUI.js                        (sign-in + MMTSave)
Every local script and style is stamped ?v=<first 8 of its md5>, so a returning
browser never runs yesterday's quiz.js with today's page. Edit the quiz's own
files or the frame, then run this. Never edit a built shell by hand.
"""
import hashlib, html, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, '..', '..'))
AUTH = '/portal/shared/quizAuthUI.js?v=5a88072e'
CF = """<!-- Cloudflare Web Analytics --><script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{"token": "cf81850ba684422f95853dd3ff1b2a1f"}'></script><!-- End Cloudflare Web Analytics -->"""

# name: page, folder (beside the page), title, description, Tools ▾ rows, model aria label
QUIZZES = {}
def quiz(name, page, folder, title, desc, tools, board='The picture for this question', css=False, pre=()):
    QUIZZES[name] = dict(page=page, folder=folder, title=title, desc=desc, tools=tools, board=board, css=css, pre=list(pre))

exec(open(os.path.join(HERE, 'quizzes.py')).read())

def v(path):
    return hashlib.md5(open(path, 'rb').read()).hexdigest()[:8]

def shell(q):
    page = os.path.join(REPO, q['page'])
    depth = q['page'].count('/')
    up = '../' * depth
    qdir = os.path.join(os.path.dirname(page), q['folder'])
    frame_css = os.path.join(REPO, 'online-quizzes/shared/qframe.css')
    frame_js = os.path.join(REPO, 'online-quizzes/shared/qframe.js')
    css = ''
    if q['css']:
        css = f'\n  <link rel="stylesheet" href="{q["folder"]}/quiz.css?v={v(os.path.join(qdir, "quiz.css"))}">'
    tools = ''.join(f'\n            <a class="toolLink" href="{h}">{html.escape(a)}<small>{html.escape(b)}</small></a>' for h, a, b in q['tools'])
    t = html.escape(q['title'])
    return f'''<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>{t} &mdash; Student Quiz | Mills Maths Tools</title>
  <meta name="description" content="{html.escape(q['desc'])}">
  <link rel="stylesheet" href="/online-quizzes/shared/qframe.css?v={v(frame_css)}">{css}
<!-- mmt-pwa -->
<link rel="manifest" href="{up}manifest.webmanifest">
<meta name="theme-color" content="#1f3a5f">
<link rel="apple-touch-icon" href="{up}icons/apple-touch-icon.png">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="MMT">
<script src="{up}pwa.js" defer></script>
<!-- /mmt-pwa -->
{CF}
</head>
<body>
  <div class="app">
    <header class="mmtTopbar">
      <a class="mmtBrand" href="https://www.millsmathstools.au" target="_self" aria-label="Back to Mills Maths Tools">
        <span class="mmtBrandLogo" aria-hidden="true">MMT</span>
        <span class="mmtBrandText"><strong>MMT</strong><span>Mills Maths Tools</span></span>
      </a>
      <div class="mmtTopTitle">{t} &mdash; Student Quiz</div>
      <div class="topActions">
        <span class="langSeg" id="langSeg" hidden></span>
        <span id="mmtAuthSlot"></span>
        <span class="lvlChip" id="levelChip" hidden>Sweet</span>
        <div class="menuWrap">
          <button class="btn" id="toolsBtn" type="button" aria-haspopup="true" aria-expanded="false">Tools &#9662;</button>
          <nav class="dropMenu" id="toolsMenu" aria-label="Related tools">{tools}
          </nav>
        </div>
        <button class="btn btn-primary" id="menuBtn" type="button">Change level</button>
      </div>
    </header>

    <div class="progressWrap"><div class="progressFill" id="progressFill"></div></div>

    <main class="layout">
      <div class="headRow">
        <span class="qCounter" id="qCounter">Question 1 / 10</span>
      </div>

      <div class="work" id="work">
        <section class="qCard" id="qCard" aria-live="polite"></section>
        <section class="boardCard" id="boardCard">
          <div class="boardHead">
            <div class="viewTag area" id="viewTag">Model</div>
            <div class="viewSeg methSeg" id="methSeg" role="group" aria-label="Which way to see it" hidden></div><span class="sp"></span>
            <div class="stepBox" id="stepBox" hidden>
              <span class="stepCap" id="stepCap" aria-live="polite"></span>
              <button class="mBtn" id="mBack" type="button" title="Back a step" aria-label="Model: back a step">&#9664;</button>
              <button class="mBtn go" id="mNext" type="button">Show me &#9656;</button>
            </div>
          </div>
          <div class="boardWrap" id="boardWrap">
            <svg id="board" role="img" aria-label="{html.escape(q['board'])}"></svg>
          </div>
          <div class="boardNote" id="boardNote"></div>
        </section>
      </div>

      <div class="navRow">
        <button class="navBtn" id="prevBtn" type="button">&larr; Previous</button>
        <button class="navBtn next" id="nextBtn" type="button">Next &rarr;</button>
        <span class="spacer"></span>
        <span id="mmtSubmitSlot"></span>
      </div>
    </main>

    <div class="brandFoot">
      This tool and more can be found at <a href="https://www.millsmathstools.au" target="_blank" rel="noopener">www.millsmathstools.au</a>
    </div>
  </div>

  <!-- level chooser -->
  <div class="modalBack" id="levelModal" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="lvlTitle">
      <h2 id="lvlTitle">Choose your level</h2>
      <p class="sub" id="lvlSub"></p>
      <div class="lvlList" id="lvlList"></div>
    </div>
  </div>

  <!-- certificate -->
  <div class="modalBack" id="certModal" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="certTitle">
      <h2 id="certTitle">Finished</h2>
      <div class="certBig" id="certScore">0 / 10</div>
      <div class="certLine" id="certLine"></div>
      <div class="certSub"></div>
      <div class="certBreak" id="certBreak"></div>
      <div class="modalActions">
        <button class="primary" id="againBtn" type="button">Try again</button>
        <button id="changeLvlBtn" type="button">Change level</button>
        <button id="copyBtn" type="button">Copy my result</button>
      </div>
    </div>
  </div>

  <script src="/online-quizzes/shared/qframe.js?v={v(frame_js)}"></script>
{''.join(f'  <script src="{p}?v={v(os.path.join(REPO, p.lstrip("/")))}"></script>{chr(10)}' for p in q['pre'])}  <script src="{q['folder']}/quiz.js?v={v(os.path.join(qdir, 'quiz.js'))}"></script>

  <!-- ===== MMT student-code login + secure save + sign-in banner ===== -->
  <script src="{AUTH}"></script>
</body>
</html>
'''

if __name__ == '__main__':
    names = sys.argv[1:] or list(QUIZZES)
    for n in names:
        q = QUIZZES[n]
        out = shell(q)
        open(os.path.join(REPO, q['page']), 'w').write(out)
        print('wrote', q['page'])
