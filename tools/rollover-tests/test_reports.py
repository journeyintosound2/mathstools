import json, re, os, random, datetime, urllib.request
# Progress reports (2026-12-03): Teacher Platform › Progress Reports. Seeds 3 classes with labelled
# question types and levels, one student with 30 quizzes (the page must still fit one A4 sheet).
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE,"test_teacher_upgrades.py")).read()
exec(src.split("from playwright.sync_api import sync_playwright\npassed=failed=0")[0].split("random.seed(3)")[0])
exec("def route(ctx):"+src.split("def route(ctx):")[1].split("from playwright.sync_api import sync_playwright\npassed=failed=0")[0])
from playwright.sync_api import sync_playwright
random.seed(11)
NAMES=[("Ava","Wilson"),("Liam","Nguyen"),("Mia","Patel"),("Noah","Brown"),("Zoe","Li"),("Jack","Smith"),("Ella","Taylor"),("Leo","Kelly"),("Isla","Singh"),("Max","Martin"),("Ruby","Chen"),("Sam","Walker"),("Chloe","Hall"),("Tom","Young"),("Grace","King"),("Ethan","Wright"),("Lily","Lee"),("Oscar","Scott"),("Amelia","Green"),("Henry","Baker")]
QUIZ=[("equations-student-quiz",["Basic","Expected"]),("substitution-in-algebra-student-quiz",["Sweet","Mild","Medium","Spicy"]),("angle-relationships-student-quiz",["Basic","Expected"]),("area-of-a-triangle-student-quiz",["Sweet","Mild","Medium","Spicy"]),("circumference-student-quiz",["Sweet","Mild","Medium","Spicy"]),("integers-student-quiz",["Basic","Expected"]),("fraction-to-percentage-student-quiz",["Sweet","Mild","Medium","Spicy"]),("stacked-bar-ratio-student-quiz",["Sweet","Mild","Medium","Spicy"]),("perimeter-plane-shapes-student-quiz",["Sweet","Mild","Medium","Spicy"]),("multiply-divide-by-ten-student-quiz",["Sweet","Mild","Medium","Spicy"])]
MANY=["equations-student-quiz","substitution-in-algebra-student-quiz","equations-double-number-line-student-quiz","addition-subtraction-equations-student-quiz","multiplication-division-equations-student-quiz","angle-relationships-student-quiz","reading-a-protractor-student-quiz","area-of-a-triangle-student-quiz","area-of-a-trapezium-student-quiz","circumference-student-quiz","area-of-a-parallelogram-student-quiz","integers-student-quiz","fdp-student-quiz","fraction-to-percentage-student-quiz","adding-subtracting-fractions-student-quiz","collecting-like-terms-student-quiz","number-groups-student-quiz","two-step-equations-student-quiz","two-step-grouping-equations-student-quiz","pronumerals-both-sides-student-quiz","equations-fractions-harder-student-quiz","multi-step-equations-mixed-student-quiz","counting-strategies-first-quadrant-student-quiz","stacked-bar-ratio-student-quiz","addition-compensation-student-quiz","constant-difference-student-quiz","multiply-divide-by-ten-student-quiz","division-grouping-student-quiz","perimeter-plane-shapes-student-quiz","factor-circles-student-quiz"]
SK=[("find-side","Find a missing side"),("area","Find the area"),("convert","Convert the units"),("word","Word problems"),("mistake","Spot the mistake")]
docs={"teachers/AAA1":{"teacherName":"Ann Able","school":"Coffs Harbour High School","email":"a@x.edu.au","suburb":"Coffs Harbour","country":"Australia","state":"NSW","lat":1,"lng":1}}
now=datetime.datetime.now()
codes={}
def ach(code,name,cls,tool,lvl,sc,d,k,types=None,partial=False):
    doc={"studentCode":code,"studentName":name,"className":cls,"teacherCode":"AAA1","tool":tool,"score":sc,"total":10,"percent":sc*10,"xpEarned":sc*10,"createdAtClient":d.isoformat()+"Z","level":lvl,"types":types or []}
    if partial: doc.update({"completion":"partial","coverage":20,"countsToMastery":False})
    docs[f"achievements/{code}{k}"]=doc
n=0
for ci,cls in enumerate(["8MA1","8MA2","9MA3"]):
    docs[f"classes/AAA1__{cls}"]={"classId":f"AAA1__{cls}","name":cls,"teacherCode":"AAA1","active":True,"year":2026}
    for i,(f,l) in enumerate(NAMES):
        code="".join(random.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(6)); codes[(cls,i)]=code
        docs[f"students/{code}"]={"studentCode":code,"firstName":f,"surname":l,"name":f"{f} {l}","className":cls,"teacherCode":"AAA1","active":True}
        if i==19: continue                       # Henry Baker: no results
        skill=random.random(); k=0
        quizzes=MANY if (cls=="8MA1" and i==0) else random.sample(QUIZ,random.randint(1,6))
        for q in quizzes:
            tool,levels=(q,["Basic","Expected"]) if isinstance(q,str) else q
            for _ in range(random.randint(1,3)):
                d=now-datetime.timedelta(days=random.randint(0,45),hours=random.randint(0,8))
                sc=max(0,min(10,int(random.gauss(skill*10,2))))
                types=[{"typeId":a,"label":b,"ok":random.randint(0,3),"total":3} for a,b in random.sample(SK,3)]
                for t in types: t["ok"]=min(t["ok"],3)
                ach(code,f"{f} {l}",cls,tool,random.choice(levels),sc,d,k,types); k+=1
        if i==1: ach(code,f"{f} {l}",cls,"circumference-student-quiz","Spicy",2,now-datetime.timedelta(days=2),99,partial=True)
        # last term: outside Term 4
        ach(code,f"{f} {l}",cls,"integers-student-quiz","Basic",10,datetime.datetime(2026,8,20,10),98)
for j,cls in enumerate(["8MA1","8MA2","9MA3"]):
    docs[f"dashboardAssignments/T{j}"]={"assignmentId":f"T{j}","teacherCode":"AAA1","className":cls,"toolId":"substitution-quiz","title":"Substitution — Student Quiz","launchUrl":"/x","assignedAt":int((now-datetime.timedelta(days=20)).timestamp()*1000),"dueAt":int((now-datetime.timedelta(days=5)).timestamp()*1000),"active":True}
docs["dashboardAssignments/G1"]={"assignmentId":"G1","teacherCode":"AAA1","className":"8MA1","toolId":"circumference-quiz","title":"Circumference and Sectors — Student Quiz","launchUrl":"/x","assignedAt":int((now-datetime.timedelta(days=3)).timestamp()*1000),"active":"some","studentCodes":[codes[("8MA1",0)],codes[("8MA1",1)]]}
api({"op":"seed","docs":docs})
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
SH=os.path.join(HERE,"shots4"); os.makedirs(SH,exist_ok=True)
ALLCODES=[v for v in codes.values()]
def fits(p):
    return p.evaluate("""[...document.querySelectorAll('#rpPrev .rp-page')].map(pg=>[pg.scrollHeight-pg.clientHeight, pg.querySelector('h1').textContent])""")
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--no-sandbox"])
    ctx=br.new_context(accept_downloads=True); route(ctx); p=ctx.new_page(); p.set_viewport_size({"width":1366,"height":900})
    errs=[]; p.on("pageerror",lambda e: errs.append(str(e)))
    p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput","AAA1"); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(500)
    p.evaluate("localStorage.removeItem('mmt-report-opts')")
    # ---- dashboard tile → first class
    p.click("#tileReports"); p.wait_for_selector("#rpPrev .rp-page", timeout=15000); p.wait_for_timeout(1500)
    ok(p.input_value("#rpWho")=="cls:8MA1", "first class chosen")
    ok(p.input_value("#rpPer")=="t4" and "this term" in p.inner_text("#rpPer option[value='t4']"), "this term chosen")
    ok(p.locator("#rpPrev .rp-page").count()==20, "20 reports for 8MA1 (incl. no results): %d"%p.locator("#rpPrev .rp-page").count())
    ok("20 reports" in p.inner_text("#rpStatus") and "NSW public" in p.inner_text("#rpStatus"), "status: "+p.inner_text("#rpStatus"))
    f=fits(p); bad=[x for x in f if x[0]>1]
    ok(not bad, "every page fits one A4 page: %s"%bad[:3])
    names=[x[1] for x in f]
    ok(names==sorted(names,key=lambda s:(s.split()[-1],s)), "sorted by surname: %s"%names[:5])
    heavy=p.locator("#rpPrev .rp-page", has_text="Ava Wilson").first
    ht=heavy.inner_text(); hl=ht.lower()
    ok(re.search(r"more (topic|quiz)", ht) and "30 quizzes completed" in ht.replace("\n"," "), "heavy page folds rows: "+ht[:200].replace("\n"," | "))
    ok("<th>Topic</th>" in heavy.inner_html(), "a 13-topic student gets one row per topic")
    ok("topics and best scores" in hl and "strengths" in hl and "where marks were lost" in hl and "teacher comment" in hl, "sections")
    ok("online tasks set this term" in hl and "set for a group" in hl, "tasks incl. group task")
    heavy.screenshot(path=f"{SH}/01-heavy.png")
    p.locator("#rpPrev .rp-page", has_text="Liam Nguyen").first.screenshot(path=f"{SH}/02-normal.png")
    henry=p.locator("#rpPrev .rp-page", has_text="Henry Baker").first.inner_text()
    ok("no quiz results this term" in henry and "Not done" in henry, "no-results page: "+henry[:200].replace("\n"," | "))
    sheet=p.inner_text("#printSheet") if p.locator("#printSheet").count() else ""
    html=p.inner_html("#printSheet")
    ok(html.count('class="rp-page"')==20, "print sheet holds the pages")
    ok(not any(c in html for c in ALLCODES), "no login codes on the pages")
    ok("Aug" not in ht or "20 Aug" not in ht, "last term's result left out")
    p.screenshot(path=f"{SH}/03-modal.png")
    # ---- options
    p.uncheck("[data-opt='empty']"); p.wait_for_timeout(1200)
    ok(p.locator("#rpPrev .rp-page").count()==19 and "1 with no results left out" in p.inner_text("#rpStatus"), "no-results students left out")
    p.uncheck("[data-opt='comment']"); p.uncheck("[data-opt='codes']"); p.wait_for_timeout(1200)
    t=p.inner_text("#rpPrev")
    ok("Teacher comment" not in t and not re.search(r"MA4-[A-Z]+-C-01",t), "comment + codes off")
    saved=json.loads(p.evaluate("localStorage.getItem('mmt-report-opts')"))
    ok(saved["empty"] is False and saved["comment"] is False, "options remembered")
    p.check("[data-opt='comment']"); p.check("[data-opt='codes']"); p.check("[data-opt='empty']"); p.wait_for_timeout(1200)
    ok(re.search(r"MA4-[A-Z]+-C-01", p.inner_text("#rpPrev")) is not None, "outcome codes printed from the syllabus files")
    # ---- period
    p.select_option("#rpPer","all"); p.wait_for_timeout(1500)
    ok("20 Aug" in p.locator("#rpPrev .rp-page", has_text="Liam Nguyen").first.inner_text() or "Integers" in p.locator("#rpPrev .rp-page", has_text="Liam Nguyen").first.inner_text(), "all time includes August")
    p.select_option("#rpPer","custom"); p.wait_for_timeout(300)
    ok(p.is_visible("#rpFrom") and p.input_value("#rpFrom")!="", "custom dates shown")
    p.select_option("#rpPer","t4"); p.wait_for_timeout(1200)
    # ---- sort
    p.select_option("#rpSort","first"); p.wait_for_timeout(1200)
    f=[x[1] for x in fits(p)]; ok(f==sorted(f), "sorted by first name")
    p.select_option("#rpSort","last"); p.wait_for_timeout(800)
    # ---- CSV
    with p.expect_download() as dl: p.click("#rpCsv")
    path=dl.value.path(); csv=open(path,encoding="utf-8-sig",newline="").read()
    rows=[r for r in csv.split("\r\n") if r]
    ok(len(rows)==21 and rows[0].startswith("Student,First name,Surname,Class,Period") and "8MA1" in dl.value.suggested_filename, "csv: %d rows, %s"%(len(rows),dl.value.suggested_filename))
    ok(not any(c in csv for c in ALLCODES), "no codes in the CSV")
    # ---- PDF (what the printer gets)
    pdf=os.path.join(SH,"reports.pdf"); p.emulate_media(media="print"); p.pdf(path=pdf, prefer_css_page_size=True, print_background=True); p.emulate_media(media="screen")
    pages=len(re.findall(rb"/Type\s*/Page[^s]", open(pdf,"rb").read()))
    ok(pages==20, "PDF pages = reports: %d"%pages)
    p.click("[data-close]")
    # ---- from Students & Classes: class strip and ticked students
    p.click("#tileStudents"); p.wait_for_selector("#stChips"); p.click("[data-cls='9MA3']"); p.wait_for_timeout(300)
    p.click("[data-sum='report']"); p.wait_for_selector("#rpPrev .rp-page", timeout=15000); p.wait_for_timeout(800)
    ok(p.input_value("#rpWho")=="cls:9MA3", "class strip opens that class")
    p.click("[data-close]")
    p.click("#tileStudents"); p.wait_for_selector("#stChips"); p.click("[data-cls='8MA2']"); p.wait_for_timeout(300)
    for i in [2,3,4]: p.check(f"[data-ck='{codes[('8MA2',i)]}']")
    p.click("[data-bulk='report']"); p.wait_for_selector("#rpPrev .rp-page", timeout=15000); p.wait_for_timeout(1000)
    ok(p.input_value("#rpWho")=="sel" and p.locator("#rpPrev .rp-page").count()==3, "ticked students: 3 reports")
    p.click("[data-close]")
    # ---- one student from their page
    p.click("#tileStudents"); p.wait_for_selector("#stBody"); p.click("[data-cls='8MA1']"); p.wait_for_timeout(300)
    p.click(f"#stBody tr[data-code='{codes[('8MA1',1)]}'] td.nm"); p.wait_for_selector("#spReport"); p.click("#spReport")
    p.wait_for_selector("#rpPrev .rp-page", timeout=15000); p.wait_for_timeout(1000)
    ok(p.locator("#rpPrev .rp-page").count()==1 and "Liam Nguyen only" in p.inner_text("#rpWho"), "student page: one report")
    lt=p.inner_text("#rpPrev")
    ok("also" in lt or "part-finished" in lt or "Circumference" in lt, "liam's page has content")
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    # ---- phone
    P=ctx.new_page(); P.set_viewport_size({"width":390,"height":844}); P.goto(BASE+"/portal/teacher/"); P.wait_for_selector("#dashView:not(.hidden)", timeout=15000)
    P.click("#tileReports"); P.wait_for_selector("#rpPrev .rp-page", timeout=15000); P.wait_for_timeout(1000)
    ok(P.evaluate("document.documentElement.scrollWidth")<=392, "fits 390"); P.screenshot(path=f"{SH}/04-phone.png")
    br.close()
print(f"{passed} passed, {failed} failed")
