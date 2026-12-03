import json, re, os, datetime, urllib.request
# Scheduled tasks + How do I…? + Getting started (2026-12-03).
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE,"test_teacher_upgrades.py")).read()
exec(src.split("random.seed(3)")[0])
exec("def route(ctx):"+src.split("def route(ctx):")[1].split("from playwright.sync_api import sync_playwright\npassed=failed=0")[0])
from playwright.sync_api import sync_playwright
now=datetime.datetime.now()
docs={"teachers/AAA1":{"teacherName":"Ann Able","school":"Coffs Harbour High School","email":"a@x.edu.au","suburb":"Coffs Harbour","country":"Australia","state":"NSW","lat":1,"lng":1},
      "teachers/NEW1":{"teacherName":"Nina New","school":"Coffs Harbour High School","email":"n@x.edu.au","suburb":"Coffs Harbour","country":"Australia","state":"NSW","lat":1,"lng":1},
      "classes/AAA1__8MA1":{"classId":"AAA1__8MA1","name":"8MA1","teacherCode":"AAA1","active":True,"year":2026}}
for i,(f,l) in enumerate([("Ava","Wilson"),("Liam","Nguyen"),("Mia","Patel")]):
    c=f"SCH{i}AA"; docs[f"students/{c}"]={"studentCode":c,"firstName":f,"surname":l,"name":f"{f} {l}","className":"8MA1","teacherCode":"AAA1","active":True}
    docs[f"achievements/{c}0"]={"studentCode":c,"studentName":f"{f} {l}","className":"8MA1","teacherCode":"AAA1","tool":"equations-student-quiz","score":7,"total":10,"percent":70,"createdAtClient":(now-datetime.timedelta(days=3)).isoformat()+"Z","level":"Basic"}
api({"op":"seed","docs":docs})
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
SH=os.path.join(HERE,"shots5"); os.makedirs(SH,exist_ok=True)
store=lambda: api({"op":"dump"})
def tasks(): return {k:v for k,v in store().items() if k.startswith("dashboardAssignments/")}
def next_monday():
    d=now.replace(hour=8,minute=0,second=0,microsecond=0); add=(0-d.weekday())%7 or 7; return d+datetime.timedelta(days=add)
def login(p, code):
    p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput",code); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(700)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--no-sandbox"])
    # ================= Getting started (a brand-new teacher)
    ctx=br.new_context(); route(ctx); p=ctx.new_page(); p.set_viewport_size({"width":1366,"height":900})
    errs=[]; p.on("pageerror",lambda e: errs.append(str(e)))
    login(p,"NEW1")
    ok(p.is_visible("#startCard") and "0 of 4 done" in p.inner_text("#startCard"), "checklist shows for a new teacher: "+p.inner_text("#startCard")[:80].replace("\n"," "))
    ok(p.locator("#startCard li.next").count()==1 and "Add a class" in p.inner_text("#startCard li.next"), "first step is next")
    p.screenshot(path=f"{SH}/01-start.png")
    p.click("#startCard [data-sg='0']"); p.wait_for_selector("#acName"); p.fill("#acName","7MA1"); p.click("#acBtn"); p.wait_for_timeout(900); p.click("[data-close]"); p.wait_for_timeout(300)
    ok("1 of 4 done" in p.inner_text("#startCard"), "class added → 1 of 4")
    p.click("#startCard [data-sg='1']"); p.wait_for_selector("#tabBulk"); p.click("#tabBulk"); p.fill("#asBulk","Zoe Li\nMax Martin"); p.wait_for_timeout(200)
    p.select_option("#asBulkClass","7MA1"); p.click("#asBtn"); p.wait_for_timeout(1500)
    if p.locator("#asBtn").count() and p.is_visible("#asBtn") and "Add" in p.inner_text("#asBtn"): p.click("#asBtn"); p.wait_for_timeout(1500)
    p.click("[data-close]"); p.wait_for_timeout(300)
    ok("2 of 4 done" in p.inner_text("#startCard"), "students added → 2 of 4: "+p.inner_text("#startCard")[:60].replace("\n"," "))
    p.click("#startCard [data-st='2']"); p.wait_for_timeout(200)
    ok("3 of 4 done" in p.inner_text("#startCard"), "codes ticked off → 3 of 4")
    p.click("#stHide"); p.wait_for_timeout(200)
    ok(not p.is_visible("#startCard"), "Hide hides it")
    p.reload(); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(800)
    ok(not p.is_visible("#startCard"), "stays hidden after reload")
    # ================= How do I…?
    p.click("#helpBtn"); p.wait_for_selector("#hpQ")
    ok(p.locator(".hp-item").count()>=20 and p.locator(".hp-grp").count()==6, "help lists every question in 6 groups")
    p.fill("#hpQ","lost code"); p.wait_for_timeout(200)
    first=p.locator(".hp-item").first
    ok(first.get_attribute("data-hid")=="lost-code" and first.get_attribute("open") is not None and "Give a new code" in first.inner_text(), "search finds the lost-code answer, opened")
    p.screenshot(path=f"{SH}/02-help.png")
    first.locator("[data-hact='students']").click(); p.wait_for_selector("#stChips")
    ok("Students" in p.inner_text(".modal-head"), "answer button opens Students & Classes")
    p.click("[data-close]")
    p.click("#hcHelp"); p.wait_for_selector("#hpQ"); p.fill("#hpQ","zebra crossing"); p.wait_for_timeout(200)
    ok("Nothing matches" in p.inner_text("#hpList") and p.locator(".hp-foot a[href^='mailto:']").count()==1, "no match → email Jeff")
    p.fill("#hpQ","checklist"); p.wait_for_timeout(200); p.locator(".hp-item").first.locator("[data-hact='checklist']").click(); p.wait_for_timeout(600)
    ok(p.is_visible("#startCard") and "3 of 4 done" in p.inner_text("#startCard"), "help brings the checklist back")
    # set a task → all four done → checklist goes
    p.click("#startCard [data-sg='3']"); p.wait_for_selector("#otSearch", timeout=15000); p.select_option("#dtClass","7MA1")
    p.fill("#otSearch","substitution"); p.wait_for_timeout(500); p.locator("label.ot-q[data-qrow='substitution-quiz']").first.click(); p.click("#dtBtn"); p.wait_for_timeout(1200); p.click("[data-close]"); p.wait_for_timeout(400)
    ok(not p.is_visible("#startCard"), "all four done → checklist gone")
    ok(not errs, "errors (new teacher): "+"; ".join(errs[:3]))
    ctx.close()
    # ================= an established teacher never sees it
    ctx=br.new_context(); route(ctx); p=ctx.new_page(); p.set_viewport_size({"width":1366,"height":900})
    errs=[]; p.on("pageerror",lambda e: errs.append(str(e)))
    login(p,"AAA1")
    ok(p.is_visible("#startCard") and "3 of 4" in p.inner_text("#startCard") and "✓" in p.inner_text("#startCard"), "students with results: codes counted as given (3 of 4, no tasks yet)")
    # ================= Scheduled task
    p.click("#tileDashTask"); p.wait_for_selector("#otWhen"); p.select_option("#dtClass","8MA1")
    ok("Now" in p.inner_text("#otWhen") and p.locator("#otWhen [data-when='now'].on").count()==1, "Now by default")
    p.click("#otWhen [data-when='later']"); p.wait_for_selector("#dtShowDate")
    p.click("#otWhen [data-wq='mon']"); p.wait_for_timeout(200)
    mon=next_monday()
    ok(p.input_value("#dtShowDate")==mon.strftime("%Y-%m-%d") and p.input_value("#dtShowTime")=="08:00", "Monday chip: next Monday 8:00 am")
    p.fill("#otSearch","circumference"); p.wait_for_timeout(500); p.locator("label.ot-q[data-qrow='circumference-quiz']").first.click(); p.wait_for_timeout(200)
    ft=p.inner_text("#otFor")
    ok("see it from Mon" in ft and "8:00 am" in ft, "cart says when: "+ft)
    p.click("[data-due='7']"); p.wait_for_timeout(100)
    ok(p.input_value("#dtDue")==(mon+datetime.timedelta(days=7)).strftime("%Y-%m-%d"), "In a week counts from the Monday")
    p.fill("#dtDue",(mon-datetime.timedelta(days=1)).strftime("%Y-%m-%d")); p.click("#dtBtn"); p.wait_for_timeout(400)
    ok("before students would see" in p.inner_text("#dtMsg"), "due before it shows: refused")
    p.click("[data-due='7']"); before=set(tasks()); p.click("#dtBtn"); p.wait_for_timeout(1200)
    new=[v for k,v in tasks().items() if k not in before]
    sa=int(mon.timestamp()*1000)
    ok(len(new)==1 and new[0]["active"]=="later" and new[0]["showAt"]==sa and new[0]["assignedAt"]==sa, "stored as later at Monday 8 am: "+json.dumps({k:new[0].get(k) for k in ("active","showAt")}) if new else "nothing stored")
    ok("not before" in p.inner_text("#dtMsg") and "8:00 am" in p.inner_text("#dtMsg"), "success says when: "+p.inner_text("#dtMsg"))
    p.screenshot(path=f"{SH}/03-later.png")
    tid=new[0]["assignmentId"]
    p.click("[data-close]")
    # student can't see it yet
    def student_text(code):
        c=br.new_context(); route(c); s=c.new_page(); s.goto(BASE+"/portal/student/"); s.wait_for_function("!document.getElementById('loginBtn').disabled")
        s.fill("#codeInput", code); s.click("#loginBtn"); s.wait_for_selector("#dashView:not(.hidden)"); s.wait_for_timeout(900)
        t=s.inner_text("#missionsCard"); c.close(); return t
    ok("Circumference" not in student_text("SCH0AA"), "student doesn't see it before Monday")
    # Manage Tasks
    p.click("#tileTasks"); p.wait_for_selector("#mtDashBody table")
    row=p.locator("#mtDashBody tr", has_text="Circumference").first.inner_text()
    ok("Students see it from Mon" in row and "—" in row, "Manage Tasks: when it shows, no done count: "+row.replace("\n"," | "))
    p.screenshot(path=f"{SH}/04-manage.png")
    # analytics: shown as 'Appears', no 'haven't started' warning
    p.click("[data-close]"); p.click("#tileResults"); p.wait_for_timeout(1500); p.click("#modal button:has-text('Tasks')"); p.wait_for_timeout(1000)
    ok("Appears Mon" in p.inner_text("#axBody"), "Results › Tasks: Appears Mon")
    p.click("#modal button:has-text('Overview')"); p.wait_for_timeout(1000)
    ok("Circumference" not in p.inner_text("#axBody"), "no 'haven't started' insight for a task nobody can see yet")
    p.click("[data-close]")
    # change the time, then show now
    p.click("#tileTasks"); p.wait_for_selector("[data-sedit]"); p.click(f"[data-sedit='{tid}']"); p.wait_for_selector("#mtShowDate")
    tue=mon+datetime.timedelta(days=1)
    p.fill("#mtShowDate",tue.strftime("%Y-%m-%d")); p.select_option("#mtShowTime","09:00"); p.click(f"[data-ssave='{tid}']"); p.wait_for_timeout(900)
    d=store()["dashboardAssignments/"+tid]
    ok(d["showAt"]==int(tue.replace(hour=9).timestamp()*1000) and d["active"]=="later" and "Tue" in p.inner_text("#mtMsg"), "moved to Tuesday 9 am")
    p.click(f"[data-sedit='{tid}']"); p.wait_for_selector(f"[data-snow='{tid}']"); p.click(f"[data-snow='{tid}']"); p.wait_for_timeout(900)
    d=store()["dashboardAssignments/"+tid]
    ok(d["active"] is True and d["showAt"]<=datetime.datetime.now().timestamp()*1000+5000, "Show now: active true")
    ok("Circumference" in student_text("SCH0AA"), "student sees it once it shows")
    # a scheduled task whose time has come reaches students through myTasks
    before=set(tasks())
    p.click("[data-close]"); p.click("#tileDashTask"); p.wait_for_selector("#otWhen"); p.select_option("#dtClass","8MA1"); p.click("#otWhen [data-when='later']"); p.wait_for_selector("#dtShowDate"); p.click("#otWhen [data-wq='tomorrow']")
    p.fill("#otSearch","substitution"); p.wait_for_timeout(500); p.locator("label.ot-q[data-qrow='substitution-quiz']").first.click(); p.click("#dtBtn"); p.wait_for_timeout(1200)
    t2=[v for k,v in tasks().items() if k not in before][0]
    ok(t2["active"]=="later", "tomorrow task stored later")
    t2["showAt"]=int((datetime.datetime.now()-datetime.timedelta(minutes=5)).timestamp()*1000); api({"op":"put","path":"dashboardAssignments/"+t2["assignmentId"],"doc":t2})
    ok("Substitution" in student_text("SCH1AA"), "its time came: student sees it (still stored later)")
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    # phone
    P=ctx.new_page(); P.set_viewport_size({"width":390,"height":844}); P.goto(BASE+"/portal/teacher/"); P.wait_for_selector("#dashView:not(.hidden)", timeout=15000)
    P.click("#tileDashTask"); P.wait_for_selector("#otWhen"); P.select_option("#dtClass","8MA1"); P.click("#otWhen [data-when='later']"); P.wait_for_timeout(300)
    ok(P.evaluate("document.documentElement.scrollWidth")<=392, "Later fits 390"); P.screenshot(path=f"{SH}/05-phone.png")
    P.click("[data-close]"); P.click("#helpBtn"); P.wait_for_selector("#hpQ"); ok(P.evaluate("document.documentElement.scrollWidth")<=392, "help fits 390"); P.screenshot(path=f"{SH}/06-phone-help.png")
    br.close()
print(f"{passed} passed, {failed} failed")
