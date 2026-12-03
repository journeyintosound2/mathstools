import os, re
# Teacher dashboard redesign (2026-12-03): masthead, account menu, Your classes, tool panels, no emoji, focus, phone.
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,"test_teacher_upgrades.py")).read().split("with sync_playwright() as pw:")[0].split("passed=failed=0")[0])
from playwright.sync_api import sync_playwright
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
SH=os.path.join(HERE,"shots8"); os.makedirs(SH,exist_ok=True)
api({"op":"put","path":"teachers/NEW9","doc":{"teacherName":"Nia New","school":"Coffs Harbour High School","suburb":"Coffs Harbour","email":"nia@x.edu.au","country":"Australia","state":"NSW"}})
EMOJI=re.compile("[\U0001F300-\U0001FAFF☀-➿⭐⏰]")
def login(br, code, w=1440, h=900):
    c=br.new_context(); route(c); p=c.new_page(); p.set_viewport_size({"width":w,"height":h})
    p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput",code); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(1500)
    return p
def close(p): p.locator("[data-close]").first.click(); p.wait_for_timeout(250)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--no-sandbox"])
    p=login(br,"AAA1"); errs=[]; p.on("pageerror",lambda e: errs.append(str(e)))
    ok(re.match(r"Good (morning|afternoon|evening), Ann$", p.inner_text("#mastTitle")), "greeting: "+p.inner_text("#mastTitle"))
    ok(p.inner_text("#profileMeta")=="Coffs Harbour High School" and re.search(r"day \d+ \w+", p.inner_text("#mastDate")), "school and date")
    ok(p.inner_text("#statClasses")=="3" and p.inner_text("#statClassesL")=="classes" and p.inner_text("#statStudents")=="75", "stats")
    ok(not EMOJI.search(p.inner_text("#dashView")), "no emoji on the dashboard: "+str(EMOJI.findall(p.inner_text("#dashView"))[:5]))
    bg=p.evaluate("getComputedStyle(document.querySelector('.topbar')).backgroundImage")
    ok("linear-gradient" in bg and "rgb(10, 27, 69)" in bg and "rgb(37, 99, 235)" in bg, "the homepage's nav gradient: "+bg[:120])
    ok("rgb(10, 27, 69)" in p.evaluate("getComputedStyle(document.querySelector('.mast')).backgroundImage"), "the homepage's board gradient")
    ok(p.evaluate("getComputedStyle(document.querySelector('#tileAddStudent .ic')).backgroundImage").startswith("linear-gradient"), "gradient icon chips")
    # account menu
    ok(p.is_hidden("#acctMenu"), "menu closed"); p.click("#acctBtn"); p.wait_for_timeout(150)
    ok(p.is_visible("#acctMenu") and "AAA1" in p.inner_text("#acctMenu") and "a@x.edu.au" in p.inner_text("#acctMenu"), "menu: code and email")
    ok(p.evaluate("document.activeElement.id")=="profileBtn", "focus moves into the menu")
    p.keyboard.press("Escape"); p.wait_for_timeout(100); ok(p.is_hidden("#acctMenu") and p.evaluate("document.activeElement.id")=="acctBtn", "Esc closes, focus back")
    p.click("#acctBtn"); p.click("#profileBtn"); p.wait_for_timeout(500); ok("profile" in p.inner_text(".modal-head").lower() and p.is_hidden("#acctMenu"), "Profile opens"); close(p)
    p.click("#acctBtn"); p.mouse.click(700,600); p.wait_for_timeout(100); ok(p.is_hidden("#acctMenu"), "click away closes")
    # masthead actions
    p.click("#mastTask"); p.wait_for_selector("#dtClass"); ok(True, "Set an online task opens"); close(p)
    p.click("#mastAdd"); p.wait_for_timeout(500); ok("Add Student" in p.inner_text(".modal-head") or "Add" in p.inner_text(".modal-head"), "Add students opens: "+p.inner_text(".modal-head")); close(p)
    p.click("#statNeedBtn"); p.wait_for_selector("#axTabs", timeout=8000); ok(True, "Need support opens Results"); close(p)
    # your classes
    ok(p.locator("#clList .cl-row").count()==3, "three classes")
    row=p.locator("#clList .cl-row").first; t=row.inner_text()
    ok("8MA1" in t and "25 students" in t and "need support" in t and "open task" in t, "row: "+t.replace("\n"," | "))
    p.click("[data-clres='8MA1']"); p.wait_for_selector("#axCls", timeout=8000); ok(p.input_value("#axCls")=="8MA1", "Results opens on the class"); close(p)
    p.click("[data-cltask='8MA2']"); p.wait_for_selector("#dtClass"); ok(p.input_value("#dtClass")=="8MA2", "Set task opens on the class"); close(p)
    p.click("[data-clst='9MA3']"); p.wait_for_selector("#stChips"); ok("9MA3" in p.inner_text("#stChips .on") if p.locator("#stChips .on").count() else "9MA3" in p.inner_text("#stSum"), "Students opens on the class"); 
    ok(p.inner_text(".modal-head h2").startswith("Students"), "window title without emoji: "+p.inner_text(".modal-head h2")); close(p)
    # tools still open what they did
    for tid,want in [("#tileStudents","Students"),("#tileTasks","Manage Tasks"),("#tileShare","Share a Class"),("#tilePrintCards","Print")]:
        p.click(tid); p.wait_for_timeout(700); ok(want in p.inner_text(".modal-head"), f"{tid} → {p.inner_text('.modal-head')}"); close(p)
    ok(p.get_attribute(".tile.plan >> nth=0","target")=="_blank", "Day Book opens in a new tab")
    # keyboard focus is visible on a tool row
    p.focus("#tileResults"); p.keyboard.press("Shift+Tab"); p.keyboard.press("Tab")
    ok(p.evaluate("(()=>{const c=getComputedStyle(document.activeElement); return c.outlineStyle!=='none' && parseFloat(c.outlineWidth)>0 || c.boxShadow!=='none'})()"), "focus ring on a tool row")
    # refresh keeps the icon and label
    p.click("#refreshBtn"); p.wait_for_timeout(2500); ok(p.locator("#refreshBtn .i").count()==1 and p.inner_text("#refreshBtn").strip()=="Refresh", "refresh label restored: "+p.inner_text("#refreshBtn"))
    p.screenshot(path=f"{SH}/1440.png", full_page=True)
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    # a brand-new teacher
    n=login(br,"NEW9")
    ok(n.is_hidden("#classesCard") and n.is_visible("#startCard") and n.inner_text("#statClasses")=="0", "new teacher: no classes card, getting started shown")
    n.screenshot(path=f"{SH}/new.png", full_page=True)
    # phone
    m=login(br,"AAA1",390,844)
    ok(m.evaluate("document.documentElement.scrollWidth")<=392, "no sideways scroll at 390")
    m.click("#acctBtn"); m.wait_for_timeout(150); box=m.locator("#acctMenu").bounding_box()
    ok(box and box["x"]>=0 and box["x"]+box["width"]<=392, f"account menu on screen at 390: {box}")
    m.screenshot(path=f"{SH}/390-menu.png")
    # reduced motion + 1024
    c=br.new_context(reduced_motion="reduce"); route(c); r=c.new_page(); r.set_viewport_size({"width":1024,"height":768})
    r.goto(BASE+"/portal/teacher/"); r.wait_for_function("!document.getElementById('loginBtn').disabled"); r.fill("#codeInput","AAA1"); r.click("#loginBtn"); r.wait_for_selector("#dashView:not(.hidden)"); r.wait_for_timeout(1200)
    ok(r.evaluate("document.documentElement.scrollWidth")<=1024, "no sideways scroll at 1024")
    br.close()
print(f"{passed} passed, {failed} failed")
