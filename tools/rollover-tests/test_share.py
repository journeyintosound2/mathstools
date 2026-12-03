import json, re, os, datetime, urllib.request
# Sharing a class (2026-12-03): owner AAA1 shares 8MA1 with BBB2 (same school) as View, then Co-teach.
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,"test_teacher_upgrades.py")).read().split("with sync_playwright() as pw:")[0].split("passed=failed=0")[0])
from playwright.sync_api import sync_playwright
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
SH=os.path.join(HERE,"shots6"); os.makedirs(SH,exist_ok=True)
api({"op":"put","path":"teachers/BBB2","doc":{"teacherName":"Ben Bright","school":"Coffs Harbour High School","suburb":"Coffs Harbour","email":"Ben.Bright@x.edu.au","country":"Australia","state":"NSW"}})
api({"op":"put","path":"teachers/CCC3","doc":{"teacherName":"Cal Far","school":"Sawtell Public School","suburb":"Sawtell","email":"cal@y.edu.au","country":"Australia","state":"NSW"}})
api({"op":"put","path":"classes/BBB2__7MA4","doc":{"classId":"BBB2__7MA4","name":"7MA4","teacherCode":"BBB2","active":True,"year":2026}})
store=lambda: api({"op":"dump"})
st=store(); studs={v["studentCode"]:v for k,v in st.items() if k.startswith("students/")}
c8=sorted([c for c,v in studs.items() if v["className"]=="8MA1"], key=lambda c: studs[c]["name"])
def shares(): return {k:v for k,v in store().items() if k.startswith("classShares/")}
def tasks(): return {k:v for k,v in store().items() if k.startswith("dashboardAssignments/")}
def login(br, code, w=1366):
    c=br.new_context(); route(c); p=c.new_page(); p.set_viewport_size({"width":w,"height":900})
    p.on("dialog", lambda d: d.accept())
    p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput",code); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(900)
    return p
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--no-sandbox"])
    A=login(br,"AAA1"); errs=[]; A.on("pageerror",lambda e: errs.append("A:"+str(e)))
    ok(A.is_hidden("#sharedCard"), "owner has nothing shared with them")
    # --- share from the Students strip
    A.click("#tileStudents"); A.wait_for_selector("#stChips"); A.click("[data-cls='8MA1']"); A.wait_for_timeout(300)
    A.click("#stSum [data-sum='share']"); A.wait_for_selector("#shEmail")
    ok(A.locator("[data-shc='8MA1']:checked").count()==1 and A.locator("[data-shc]:checked").count()==1, "8MA1 preticked")
    ok("haven't shared" in A.inner_text("#shList"), "nothing shared yet")
    A.fill("#shEmail","cal@y.edu.au"); A.click("#shGo"); A.wait_for_timeout(700)
    t=A.inner_text("#shMsg"); ok("No teacher at your school has that email" in t, "other school refused: "+t)
    A.fill("#shEmail","nobody@x.edu.au"); A.click("#shGo"); A.wait_for_timeout(700)
    ok(A.inner_text("#shMsg")==t, "unknown email gets the same message (no leak)")
    A.fill("#shEmail","ben.bright@x.edu.au"); A.click("#shGo"); A.wait_for_timeout(900)
    t=A.inner_text("#shMsg"); ok("Shared 8MA1 with Ben Bright (view)" in t, "shared: "+t)
    sh=list(shares().values()); ok(len(sh)==1 and sh[0]["level"]=="view" and sh[0]["sharedWith"]=="BBB2" and sh[0]["active"] is True, "share stored: "+json.dumps(sh)[:200])
    ok("Ben Bright" in A.inner_text("#shList") and A.locator("[data-shlv]").count()==1, "listed under Shared now")
    A.screenshot(path=f"{SH}/01-share.png")
    A.click("[data-close]"); A.click("#tileStudents"); A.wait_for_selector("#stChips"); A.click("[data-cls='8MA1']"); A.wait_for_timeout(300)
    ok("Shared with Ben Bright (view)" in A.inner_text("#stSum"), "strip says who it's shared with")
    A.click("[data-close]")
    # --- B: view
    B=login(br,"BBB2"); B.on("pageerror",lambda e: errs.append("B:"+str(e)))
    ok(B.is_visible("#sharedCard") and "8MA1" in B.inner_text("#sharedCard") and "Ann Able" in B.inner_text("#sharedCard") and "View" in B.inner_text("#sharedCard"), "shared card: "+B.inner_text("#sharedCard")[:200])
    B.screenshot(path=f"{SH}/02-card.png")
    html=B.content()
    ok(not any(c in html for c in c8), "no owner login code anywhere in B's page (view)")
    B.click("[data-shopen]"); B.wait_for_selector(".st-tbl")
    ok(B.locator(".st-tbl tbody tr").count()==25, "25 students listed")
    ok(B.locator("[data-sh='task']").count()==0 and B.locator("[data-sh='print']").count()==0 and B.locator("#modal .codechip").count()==0, "view: no task/print buttons, no codes")
    ok("Algebraic Techniques" in B.inner_text("#modal"), "class's task listed")
    html=B.content(); ok(not any(c in html for c in c8), "still no login codes after opening")
    B.screenshot(path=f"{SH}/03-view-class.png")
    B.locator(".st-tbl tbody tr").first.click(); B.wait_for_selector("#shsBack")
    ok("shared with you" in B.inner_text("#modal"), "shared student page"); B.click("#shsBack"); B.wait_for_selector(".st-tbl")
    B.click("[data-sh='reports']"); B.wait_for_selector("#rpPrev", timeout=15000); B.wait_for_timeout(2500)
    sheet=B.inner_html("#printSheet")
    ok("Teacher: Ann Able" in sheet and "8MA1 · Ann Able" not in B.inner_text("#rpPrev").split("\n")[0], "report names the class's teacher")
    ok(not any(c in sheet for c in c8), "no codes on progress reports")
    B.screenshot(path=f"{SH}/04-reports.png")
    B.click("[data-close]")
    B.click("[data-shall='results']"); B.wait_for_timeout(2000)
    ok("8MA1 · Ann Able" in B.inner_html("#axCls") and "7MA4" not in B.inner_html("#axCls"), "results: only the shared class")
    B.screenshot(path=f"{SH}/05-results.png"); B.click("[data-close]")
    # own Set a task list has no shared class while view-only
    B.click("#tileDashTask"); B.wait_for_selector("#dtClass")
    ok("share:" not in B.inner_html("#dtClass"), "view share not offered for tasks"); B.click("[data-close]")
    # --- A raises to co-teach
    A.click("#tileShare"); A.wait_for_selector("[data-shlv]"); A.select_option("[data-shlv]","coteach"); A.wait_for_timeout(700)
    ok("can now co-teach 8MA1" in A.inner_text("#shMsg") and list(shares().values())[0]["level"]=="coteach", "raised to co-teach")
    A.click("[data-close]")
    B.click("#refreshBtn"); B.wait_for_timeout(1500)
    ok("Co-teach" in B.inner_text("#sharedCard"), "B sees co-teach")
    B.click("[data-shopen]"); B.wait_for_selector(".st-tbl")
    ok(B.locator("#modal .codechip").count()==25, "co-teach sees login codes")
    B.screenshot(path=f"{SH}/06-coteach.png")
    # set a task
    B.click("[data-sh='task']"); B.wait_for_selector("#otSearch", timeout=15000)
    sid=list(shares().keys())[0].split("/")[1]
    ok(B.input_value("#dtClass")=="share:"+sid, "task window opens on the shared class")
    B.fill("#otSearch","substitution"); B.wait_for_timeout(500); B.locator("label.ot-q[data-qrow='substitution-quiz']").first.click(); B.wait_for_timeout(250)
    ok("8MA1 · Ann Able" in B.inner_text("#otFor"), "cart: "+B.inner_text("#otFor"))
    ok(B.is_hidden("#otDb") if B.locator("#otDb").count() else True, "day book box hidden")
    before=set(tasks()); B.click("#dtBtn"); B.wait_for_timeout(1500)
    new=[v for k,v in tasks().items() if k not in before]
    ok(len(new)==1 and new[0]["teacherCode"]=="AAA1" and new[0]["className"]=="8MA1" and new[0].get("setByName")=="Ben Bright", "co-teacher's task stored as the owner's: "+json.dumps(new)[:300])
    B.screenshot(path=f"{SH}/07-task.png"); B.click("[data-close]")
    # student sees it
    s=br.new_context(); route(s); S=s.new_page(); S.goto(BASE+"/portal/student/"); S.wait_for_function("!document.getElementById('loginBtn').disabled")
    S.fill("#codeInput", c8[0]); S.click("#loginBtn"); S.wait_for_selector("#dashView:not(.hidden)"); S.wait_for_timeout(700)
    ok("Substitution" in S.inner_text("#missionsCard"), "student sees the co-teacher's task")
    # owner sees who set it
    A.click("#refreshBtn"); A.wait_for_timeout(200); A.wait_for_function("!document.getElementById('refreshBtn').disabled", timeout=15000); A.click("#tileTasks"); A.wait_for_selector("#mtDashBody")
    A.wait_for_function("!/Loading/.test(document.getElementById('mtDashBody').innerText)", timeout=15000); _mt=A.inner_text("#mtDashBody"); ok("set by Ben Bright (co-teacher)" in _mt, "owner's Manage Tasks says who set it: "+_mt[:400].replace("\n"," | "))
    A.screenshot(path=f"{SH}/08-owner-tasks.png"); A.click("[data-close]")
    # add students
    B.click("[data-shopen]"); B.wait_for_selector(".st-tbl"); B.click("[data-sh='add']"); B.fill("#shNames","Pia Newman\nRex Novak"); B.click("#shAddGo"); B.wait_for_timeout(1800)
    m=B.inner_text("#shMsg"); ok("Added" in m and "Pia Newman" in m, "added: "+m)
    nst=[v for k,v in store().items() if k.startswith("students/") and v.get("firstName") in ("Pia","Rex")]
    ok(len(nst)==2 and all(v["teacherCode"]=="AAA1" and v["className"]=="8MA1" for v in nst), "new students are the owner's, in 8MA1")
    ok(B.locator(".st-tbl tbody tr").count()==27, "27 listed")
    # print cards
    B.click("[data-sh='print']"); B.wait_for_selector("#pcCls"); B.wait_for_timeout(800)
    ok("8MA1 · Ann Able (27)" in B.inner_text("#pcCls"), "print cards: the shared class")
    ok(all(c in B.inner_html("#printSheet") or c in B.content() for c in c8[:3]), "cards carry codes")
    B.screenshot(path=f"{SH}/09-cards.png"); B.click("[data-close]")
    # remove the task
    B.click("[data-shopen]"); B.wait_for_selector(".st-tbl"); tid=new[0]["assignmentId"]
    B.click(f"[data-shrm='{tid}']"); B.wait_for_timeout(1500)
    ok(tasks()["dashboardAssignments/"+tid]["active"] is False, "co-teacher removed the task")
    # leave
    B.click("#shLeave"); B.wait_for_timeout(1500)
    ok(B.is_hidden("#sharedCard") and list(shares().values())[0]["active"] is False, "left: card gone, share ended")
    # share again (view), then the owner archives the class
    A.click("#tileShare"); A.wait_for_selector("#shEmail"); A.check("[data-shc='8MA1']"); A.fill("#shEmail","ben.bright@x.edu.au"); A.click("#shGo"); A.wait_for_timeout(900)
    r=api({"op":"call","name":"rolloverTeacher","auth":{"uid":"teacher:AAA1","token":{"role":"teacher","teacherCode":"AAA1"}},"data":{"action":"archiveClass","className":"8MA1"}})
    ok("error" not in r, "archived: "+json.dumps(r)[:150])
    B.click("#refreshBtn"); B.wait_for_timeout(1500)
    ok(B.is_hidden("#sharedCard"), "archiving ends the share")
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    # phone
    api({"op":"call","name":"rolloverTeacher","auth":{"uid":"teacher:AAA1","token":{"role":"teacher","teacherCode":"AAA1"}},"data":{"action":"unarchiveClass","classId":r["data"]["archivedClassId"]}})
    P=login(br,"BBB2",390)
    ok(P.is_visible("#sharedCard"), "unarchiving brings the share back")
    if True:
        ok(P.evaluate("document.documentElement.scrollWidth")<=392, "card fits 390"); P.screenshot(path=f"{SH}/10-phone-card.png")
    Q=login(br,"AAA1",390); Q.click("#tileShare"); Q.wait_for_selector("#shEmail")
    ok(Q.evaluate("document.documentElement.scrollWidth")<=392, "share window fits 390"); Q.screenshot(path=f"{SH}/11-phone-share.png")
    br.close()
print(f"{passed} passed, {failed} failed")
