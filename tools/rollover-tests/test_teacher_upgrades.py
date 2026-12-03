import json, re, os, datetime, urllib.request
# Teacher Platform upgrades (2026-12-03): Worth a look, Need support (4 weeks), due-date edit,
# task view, not signed in yet, "Sat 5 Dec" dates. Seeds 75 students, ~300 results, 3 tasks.
HERE=os.path.dirname(os.path.abspath(__file__))
import json, re, random, os, urllib.request, datetime
from playwright.sync_api import sync_playwright
BASE="http://localhost:8810"; 
def api(b): return json.loads(urllib.request.urlopen(urllib.request.Request(BASE+"/api",data=json.dumps(b).encode(),method="POST")).read())
random.seed(3)
FIRST="Ava Liam Mia Noah Zoe Jack Ella Leo Isla Max Ruby Sam Chloe Tom Grace Ethan Lily Oscar Amelia Henry Ivy Lucas Aria Harry Sofia".split()
LAST="Nguyen Smith Patel Brown Li Wilson Taylor Kelly Singh Martin Chen Walker Hall Young King Wright Lee Scott Green Baker Adams Hill Campbell Mitchell Roberts".split()
tools=[("algebraic-techniques-student-quiz","Algebraic Techniques"),("equations-student-quiz","Equations"),("substitution-in-algebra-student-quiz","Substitution"),("angle-relationships-student-quiz","Angle Relationships"),("area-of-a-triangle-student-quiz","Area of a Triangle"),("circumference-student-quiz","Circumference")]
docs={"teachers/AAA1":{"teacherName":"Ann Able","school":"Coffs Harbour High School","email":"a@x.edu.au","suburb":"Coffs Harbour","country":"Australia","state":"NSW","lat":1,"lng":1}}
now=datetime.datetime(2026,12,2)
n=0
for cls in ["8MA1","8MA2","9MA3"]:
    docs[f"classes/AAA1__{cls}"]={"classId":f"AAA1__{cls}","name":cls,"teacherCode":"AAA1","active":True,"year":2026}
    for i in range(25):
        code=f"S{n:03d}ABC"[:6] if False else "".join(random.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(6)); n+=1
        f,l=random.choice(FIRST),random.choice(LAST)
        docs[f"students/{code}"]={"studentCode":code,"firstName":f,"surname":l,"name":f"{f} {l}","className":cls,"teacherCode":"AAA1","teacherName":"Ann Able","school":"Coffs Harbour High School","active":True}
        skill=random.random()
        for k in range(random.randint(0,7)):
            t=random.choice(tools); tot=10; sc=max(0,min(10,int(random.gauss(skill*10,2))))
            d=now-datetime.timedelta(days=random.randint(0,80),hours=random.randint(0,10))
            docs[f"achievements/{code}{k}"]={"studentCode":code,"studentName":f"{f} {l}","className":cls,"teacherCode":"AAA1","tool":t[0],"topic":t[1],"score":sc,"total":tot,"percent":sc*10,"xpEarned":sc*10,"createdAtClient":d.isoformat()+"Z","level":random.choice(["Basic","Expected","Mild","Spicy"]),"types":[f"q{j}:{random.randint(0,2)}/2" for j in range(4)]}
for j,(cls,t) in enumerate([("8MA1",tools[0]),("8MA2",tools[3]),("9MA3",tools[5])]):
    docs[f"dashboardAssignments/T{j}"]={"assignmentId":f"T{j}","teacherCode":"AAA1","className":cls,"toolId":["algebraic-techniques","angle-relationships-quiz","circumference-quiz"][j],"title":t[1]+" — Student Quiz","launchUrl":"/x","assignedAt":int((now-datetime.timedelta(days=10)).timestamp()*1000),"dueAt":int((now+datetime.timedelta(days=3)).timestamp()*1000),"active":True}
api({"op":"seed","docs":docs})
def route(ctx):
    S=os.path.join(HERE,"stubs")+"/"
    for mod,name in [("firebase-app","app"),("firebase-auth","auth"),("firebase-firestore","firestore"),("firebase-functions","functions")]:
        ctx.route(re.compile(r"https://www\.gstatic\.com/firebasejs/.*/"+mod+r"\.js"), (lambda nm: lambda r: r.fulfill(status=200,content_type="text/javascript",body=open(S+nm+".js").read()))(name))
    ctx.route("https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js", lambda r: r.fulfill(status=200, content_type="text/javascript", body=""))
    ctx.route(re.compile(r"https://(static\.cloudflareinsights|unpkg|fonts\.).*"), lambda r: r.fulfill(status=200,body="",content_type="text/javascript"))
from playwright.sync_api import sync_playwright
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
SH=os.path.join(HERE,"shots"); os.makedirs(SH,exist_ok=True)
store=lambda: api({"op":"dump"})
st=store()
studs={k:v for k,v in st.items() if k.startswith("students/")}
ach=[v for k,v in st.items() if k.startswith("achievements/")]
now=datetime.datetime.now().timestamp()*1000
def recent_support(code):
    rs=[a for a in ach if a["studentCode"]==code and datetime.datetime.fromisoformat(a["createdAtClient"].replace("Z","")).timestamp()*1000>=now-28*86400000]
    return len(rs)>=2 and round(sum(a["percent"] for a in rs)/len(rs))<50
exp_support=sum(recent_support(v["studentCode"]) for v in studs.values())
never=[v["studentCode"] for v in studs.values() if not any(a["studentCode"]==v["studentCode"] for a in ach)]
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--no-sandbox"])
    ctx=br.new_context(); route(ctx); p=ctx.new_page(); p.set_viewport_size({"width":1366,"height":900})
    errs=[]; p.on("pageerror",lambda e: errs.append(str(e)))
    p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput","AAA1"); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_selector("#worthCard:not(.hidden)", timeout=8000)
    # 3: worth a look
    n=p.locator("#worthList li").count(); ok(1<=n<=3, f"worth items {n}")
    ok("haven't started" in p.inner_text("#worthList"), "worth mentions unstarted task")
    p.screenshot(path=f"{SH}/01-dash.png")
    # 4: need support
    ok(p.inner_text("#statSupport")==str(exp_support), f"need support {p.inner_text('#statSupport')} vs {exp_support}")
    ok("last 4 weeks" in p.inner_text("#statNeedBtn small"), "support sub-label")
    # dates: nothing like 12/5/2026 anywhere on the dashboard
    ok(not re.search(r"\d{1,2}/\d{1,2}/\d{4}", p.inner_text("body")), "no slash dates on dashboard")
    p.click("#worthList [data-wo] >> nth=0"); p.wait_for_timeout(1500)
    ok(p.locator("#axBody").count()==1 and "started" in p.inner_text("#axBody").lower(), "worth item opens a task report")
    p.screenshot(path=f"{SH}/02-worth-open.png")
    p.click("[data-close]")
    # 1: edit due date
    p.click("#tileTasks"); p.wait_for_selector("[data-dedit]")
    txt=p.inner_text("#mtDashBody")
    ok(re.search(r"\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b", txt) and not re.search(r"\d+/\d+/\d{4}", txt), "task dates in Sat 5 Dec form: "+txt[:120].replace("\n"," "))
    p.click("[data-dedit='T0']"); p.wait_for_selector("#mtDue")
    p.fill("#mtDue","2026-12-18"); p.click("[data-dsave='T0']"); p.wait_for_timeout(800)
    due=store()["dashboardAssignments/T0"]["dueAt"]
    ok(datetime.datetime.fromtimestamp(due/1000).strftime("%Y-%m-%d")=="2026-12-18", "due saved")
    ok("Fri 18 Dec" in p.inner_text("#mtDashBody") and "Fri 18 Dec" in p.inner_text("#mtMsg"), "new due shown")
    p.screenshot(path=f"{SH}/03-due-saved.png")
    p.click("[data-dedit='T0']"); p.click("[data-dclear='T0']"); p.wait_for_timeout(800)
    ok(store()["dashboardAssignments/T0"]["dueAt"] is None and "No due date" in p.inner_text("#mtDashBody"), "due cleared")
    # 2: who hasn't started
    p.click("button.done-btn[data-dview='T1']"); p.wait_for_selector(".td-grid")
    h=p.inner_text(".td-grid")
    m=re.search(r"Not started \((\d+)\)",h,re.I); m2=re.search(r"^Started \((\d+)\)",h,re.I|re.M)
    ok(m and m2 and int(m.group(1))+int(m2.group(1))==25, "not started + started = class of 25: "+h[:80])
    p.screenshot(path=f"{SH}/04-task-detail.png")
    p.click("#tdReport"); p.wait_for_timeout(1500)
    ok("axBody" in p.content() and p.locator("#axBody").count()==1, "full report opens")
    p.click("[data-close]")
    # 5: not signed in yet
    p.click("#tileStudents"); p.wait_for_selector("#stChips"); p.click("[data-cls='8MA1']"); p.wait_for_timeout(300)
    nev8=[c for c in never if studs["students/"+c]["className"]=="8MA1"]
    badge=p.locator("#stBody .badge.never").count()
    ok(badge==len(nev8), f"never badges {badge} vs {len(nev8)}")
    if nev8:
        p.click("[data-sum='never']"); p.wait_for_timeout(300)
        ok(p.locator("#stBody tr[data-code]").count()==len(nev8), "filter shows only those not signed in")
        p.screenshot(path=f"{SH}/05-never.png")
        # one of them signs in → the badge goes
        idx_code=nev8[0]
        ctxS=br.new_context(); route(ctxS); S=ctxS.new_page(); S.goto(BASE+"/portal/student/"); S.wait_for_function("!document.getElementById('loginBtn').disabled")
        S.fill("#codeInput", idx_code); S.click("#loginBtn"); S.wait_for_selector("#dashView:not(.hidden)")
        ok(store()["students/"+idx_code].get("lastLoginAt") is not None, "sign-in recorded")
        p.click("[data-close]"); p.click("#refreshBtn"); p.wait_for_timeout(1500); p.click("#tileStudents"); p.wait_for_selector("#stChips"); p.click("[data-cls='8MA1']"); p.wait_for_timeout(300)
        ok(p.locator("#stBody .badge.never").count()==len(nev8)-1, "badge cleared after sign-in")
        row=p.inner_text(f"#stBody tr[data-code='{idx_code}']")
        ok("Signed in" in row, "last active says signed in: "+row.replace("\n"," | "))
    p.click("#stBody tr[data-code] td.nm"); p.wait_for_timeout(400)
    ok(not re.search(r"\d+/\d+/\d{4}", p.inner_text("#modal")), "student page has no slash dates")
    p.screenshot(path=f"{SH}/06-student.png")
    p.click("[data-close]"); p.click("#tileResults"); p.wait_for_timeout(1500); p.click("#modal button:has-text('All attempts')"); p.wait_for_timeout(600)
    ok(re.search(r"(Mon|Tue|Wed|Thu|Fri|Sat|Sun) \d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)", p.inner_text("#axBody")) is not None, "results dates new format")
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    # phone
    P=ctx.new_page(); P.set_viewport_size({"width":390,"height":844}); P.goto(BASE+"/portal/teacher/"); P.wait_for_selector("#worthCard:not(.hidden)", timeout=15000)
    ok(P.evaluate("document.documentElement.scrollWidth")<=392, "dashboard fits 390"); P.screenshot(path=f"{SH}/07-phone.png")
    P.click("#tileTasks"); P.wait_for_selector("[data-dedit]"); P.click("[data-dview='T2']"); P.wait_for_selector(".td-grid")
    ok(P.evaluate("document.documentElement.scrollWidth")<=392, "task detail fits 390"); P.screenshot(path=f"{SH}/08-phone-task.png")
    br.close()
print(f"{passed} passed, {failed} failed")
