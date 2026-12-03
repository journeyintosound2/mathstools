# Set an Online Task, restyled 2026-12-04: three steps, the summary with the Set button, no emoji, fits 390.
import os, sys, re
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,"test_teacher_upgrades.py")).read().split("with sync_playwright() as pw:")[0].split("passed=failed=0")[0])
from playwright.sync_api import sync_playwright
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
EMOJI=re.compile("[\U0001F300-\U0001FAFF\u23F0\u2600-\u2714\u2716-\u27BF]")  # not \u2715, the window close button
def open_task(p,w,h):
    p.set_viewport_size({"width":w,"height":h}); p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput","AAA1"); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(1000)
    p.click("#mastTask"); p.wait_for_selector("#otSearch", timeout=15000); p.select_option("#dtClass","8MA1"); p.wait_for_timeout(600)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--no-sandbox"])
    errs=[]
    c=br.new_context(); route(c); p=c.new_page(); p.on("pageerror", lambda e: errs.append(str(e)))
    open_task(p,1440,900)
    hs=p.locator(".ot-step h3").all_inner_texts()
    ok(hs==["Who is it for?","When?","Which quizzes?"], "three steps in order: "+str(hs))
    ok(p.evaluate("document.getElementById('dtBtn').parentElement.id")=="otGo", "wide: Set button sits in the summary")
    ok(p.is_hidden(".modal-foot"), "wide: no foot")
    ok("zero" in (p.get_attribute("#dtCount","class") or ""), "count is quiet at 0")
    ok(p.is_disabled("#dtBtn"), "Set disabled with nothing chosen")
    ok("Students see it now" in p.inner_text("#otFor") and "No due date" in p.inner_text("#otFor"), "summary says when and due")
    ok(p.locator(".ot-stab.on").count()==1 and p.evaluate("getComputedStyle(document.querySelector('.ot-stab.on')).backgroundColor")=="rgb(15, 42, 120)", "chosen stage is the navy pressed pill")
    p.fill("#otSearch","substitution"); p.wait_for_timeout(500); p.locator("label.ot-q[data-qrow='substitution-quiz']").first.click(); p.wait_for_timeout(250)
    ok(p.is_enabled("#dtBtn") and "zero" not in (p.get_attribute("#dtCount","class") or ""), "one quiz: Set enabled, count lit")
    bg=p.evaluate("getComputedStyle(document.getElementById('dtBtn')).backgroundImage")
    ok("252, 211, 77" in bg or "fcd34d" in bg, "Set button is amber: "+bg)
    txt=p.inner_text("#modal") if p.locator("#modal").count() else p.inner_text(".modal")
    ok(not EMOJI.search(txt), "no emoji in the window: "+str(EMOJI.findall(txt)[:5]))
    # the builder opens with step 3 in view
    p.fill("#otSearch",""); p.wait_for_timeout(400)
    p.locator(".ot-thd").nth(0).click(); p.wait_for_timeout(300)
    p.locator(".ot-topic.open [data-cust]").first.click(); p.wait_for_timeout(600)
    top=p.evaluate("()=>{const s=document.querySelector('.ot-stepq').getBoundingClientRect().top, h=document.querySelector('.modal-head').getBoundingClientRect().bottom; return s-h}")
    ok(0<=top<=40, f"builder: step 3 just under the title ({top:.0f}px)")
    ok(p.is_hidden("#otGo"), "builder: the Set button steps aside")
    c.close()
    for w,h in [(1024,768),(390,844)]:
        c=br.new_context(); route(c); p=c.new_page(); p.on("pageerror", lambda e: errs.append(str(e))); open_task(p,w,h)
        heights=p.evaluate("[...document.querySelectorAll('.ot-stab b')].map(b=>b.getBoundingClientRect().height)")
        ok(max(heights)<26, f"{w}: stage names stay on one line {heights}")
        ok(p.evaluate("document.documentElement.scrollWidth")<=w+2, f"{w}: no sideways scroll")
        if w<881:
            ok(p.evaluate("document.getElementById('dtBtn').parentElement.classList.contains('modal-foot')"), f"{w}: Set button in the foot")
            ok(p.evaluate("getComputedStyle(document.querySelector('.ot-wrap')).gridTemplateColumns.split(' ').length")==1, f"{w}: summary stacks")
            fz=p.evaluate("()=>{const f=document.querySelector('.modal-foot').getBoundingClientRect(); const e=document.elementFromPoint(f.left+f.width/2, f.top+f.height/2); return !!e.closest('.modal-foot')}")
            ok(fz, f"{w}: foot is on top of the sticky stage bar")
        c.close()
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    br.close()
print(f"{passed} passed, {failed} failed")
