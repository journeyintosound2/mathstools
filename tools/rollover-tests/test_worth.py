import json, os
# "Worth a look" (2026-12-03): ✕ marks an item as read, the next one fills in, the card folds away; both remembered.
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,"test_teacher_upgrades.py")).read().split("with sync_playwright() as pw:")[0].split("passed=failed=0")[0])
from playwright.sync_api import sync_playwright
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
SH=os.path.join(HERE,"shots7"); os.makedirs(SH,exist_ok=True)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--no-sandbox"])
    c=br.new_context(); route(c); p=c.new_page(); p.set_viewport_size({"width":1366,"height":900})
    errs=[]; p.on("pageerror",lambda e: errs.append(str(e)))
    def signin():
        p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled || !document.getElementById('dashView').classList.contains('hidden')")
        if p.is_hidden("#dashView") and p.is_visible("#codeInput"):
            p.fill("#codeInput","AAA1"); p.click("#loginBtn")
        p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(1500)
    signin()
    total=p.evaluate("document.getElementById('worthCard')._items.length")
    rows=lambda: p.locator("#worthList li[data-wk]")
    ok(total>=4, f"more insights than shown ({total})")
    ok(rows().count()==3, "three shown")
    ok(p.locator("#worthList li[data-wk] .worth-x").count()==3, "each has an ✕")
    p.screenshot(path=f"{SH}/01.png", clip={"x":0,"y":0,"width":1366,"height":900})
    first=rows().first.inner_text(); k1=rows().first.get_attribute("data-wk"); fourth=p.evaluate("document.getElementById('worthCard')._items[3].key")
    rows().first.locator(".worth-x").click(); p.wait_for_timeout(500)
    keys=[rows().nth(i).get_attribute("data-wk") for i in range(rows().count())]
    ok(k1 not in keys and fourth in keys and len(keys)==3, "dismissed one gone, the next moved up: "+str(keys))
    ok("1 marked as read" in p.inner_text("#worthFoot"), "foot counts it")
    stored=json.loads(p.evaluate("localStorage.getItem('mmt-tp-worth-read.AAA1')"))
    ok(k1 in stored, "remembered on this computer")
    # Refresh keeps it read
    p.click("#refreshBtn"); p.wait_for_timeout(1500)
    ok(k1 not in [rows().nth(i).get_attribute("data-wk") for i in range(rows().count())], "still read after Refresh")
    # fold
    p.click("#worthTog"); p.wait_for_timeout(200)
    ok(p.is_hidden("#worthList") and p.get_attribute("#worthTog","aria-expanded")=="false", "folded")
    ok(p.is_visible("#worthN") and "unread" in p.inner_text("#worthN"), "count shown when folded: "+p.inner_text("#worthN"))
    p.screenshot(path=f"{SH}/02-folded.png", clip={"x":0,"y":300,"width":1366,"height":400})
    # reload: folded and read survive a new sign-in on this computer
    signin()
    ok(p.is_hidden("#worthList") and p.evaluate("document.getElementById('worthCard').classList.contains('shut')"), "still folded after reload")
    p.click("#worthTog"); p.wait_for_timeout(200)
    ok(p.is_visible("#worthList") and p.is_hidden("#worthN"), "opened again")
    ok(k1 not in [rows().nth(i).get_attribute("data-wk") for i in range(rows().count())], "still read after reload")
    # read them all
    for _ in range(total):
        if rows().count()==0: break
        rows().first.locator(".worth-x").click(); p.wait_for_timeout(300)
    ok("up to date" in p.inner_text("#worthList") and f"{total} marked as read" in p.inner_text("#worthFoot"), "all read: "+p.inner_text("#worthCard"))
    p.screenshot(path=f"{SH}/03-uptodate.png", clip={"x":0,"y":300,"width":1366,"height":400})
    p.click("#worthTog"); ok("up to date" in p.inner_text("#worthN"), "folded says up to date"); p.click("#worthTog")
    p.click("#worthBack"); p.wait_for_timeout(200)
    ok(rows().count()==3 and p.inner_text("#worthFoot")=="", "show them again")
    # Open still works
    rows().first.locator("[data-wo]").click(); p.wait_for_timeout(1200)
    ok(p.is_visible("#modal") or p.locator(".modal-back.show").count()>0, "Open still opens")
    # an old read mark (15 days) expires
    p.evaluate(f"localStorage.setItem('mmt-tp-worth-read.AAA1', JSON.stringify({{'{k1}': Date.now()-15*86400000}}))")
    p.locator("[data-close]").first.click(); p.wait_for_timeout(300); p.click("#refreshBtn"); p.wait_for_timeout(1500)
    ok(k1 in [rows().nth(i).get_attribute("data-wk") for i in range(rows().count())], "a read mark older than 14 days lapses")
    # phone
    p.set_viewport_size({"width":390,"height":844}); p.wait_for_timeout(300)
    ok(p.evaluate("document.documentElement.scrollWidth")<=392, "fits 390")
    p.locator("#worthCard").screenshot(path=f"{SH}/04-phone.png")
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    br.close()
print(f"{passed} passed, {failed} failed")
