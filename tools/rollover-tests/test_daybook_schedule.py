import json, re, os, datetime
# Day Book: "Set as task" on a future lesson waits until the lesson starts (2026-12-03). Server from README step 2 running.
HERE=os.path.dirname(os.path.abspath(__file__))
src=open(os.path.join(HERE,"test_teacher_upgrades.py")).read()
exec(src.split("random.seed(3)")[0])
exec("def route(ctx):"+src.split("def route(ctx):")[1].split("from playwright.sync_api import sync_playwright\npassed=failed=0")[0])
from playwright.sync_api import sync_playwright
now=datetime.datetime.now()
docs={"teachers/AAA1":{"teacherName":"Ann Able","school":"Coffs Harbour High School","email":"a@x.edu.au","suburb":"Coffs Harbour","country":"Australia","state":"NSW","lat":1,"lng":1},
      "classes/AAA1__8MA1":{"classId":"AAA1__8MA1","name":"8MA1","teacherCode":"AAA1","active":True,"year":2026},
      "students/SCH0AA":{"studentCode":"SCH0AA","firstName":"Ava","surname":"Wilson","name":"Ava Wilson","className":"8MA1","teacherCode":"AAA1","active":True}}
api({"op":"seed","docs":docs})
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
mon=now.replace(hour=0,minute=0,second=0,microsecond=0); add=(0-mon.weekday())%7 or 7; mon=mon+datetime.timedelta(days=add)
MON=mon.strftime("%Y-%m-%d")
term_start=(now-datetime.timedelta(days=30)).strftime("%Y-%m-%d"); term_end=(now+datetime.timedelta(days=40)).strftime("%Y-%m-%d")
os.makedirs(os.path.join(HERE,"shots5"),exist_ok=True)
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or None,args=["--no-sandbox"])
    ctx=br.new_context(); route(ctx); p=ctx.new_page(); p.set_viewport_size({"width":1366,"height":900})
    errs=[]; p.on("pageerror",lambda e: errs.append(str(e)))
    p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput","AAA1"); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(600)
    p.goto(BASE+"/day-book/"); p.wait_for_function("window.__DB__ && window.__DB__.ACC", timeout=20000); p.wait_for_timeout(1500)
    # a minimal day book: one term, one period, 8MA1 every day
    p.evaluate("""([ts,te])=>{ const S=window.__DB__.S; S.terms=[{start:ts,end:te,w1:'A'}]; S.periods=[{start:'11:20',end:'12:20'}]; S.breaks=[]; S.days={};
      S.classes=[{id:'c1',name:'8MA1',year:'8',col:0,plat:'8MA1'}]; S.tt={}; for(const ab of ['A','B']) for(let d=1;d<=5;d++) S.tt[ab+d+'|0']='c1';
      window.__DB__.render(); }""",[term_start,term_end])
    key=f"{MON}|0"
    p.evaluate("""(k)=>{ const S=window.__DB__.S; S.lessons[k]={title:'Circles',res:[{url:'/online-quizzes/stage-4/measurement-space/circumference.html',title:'Circumference and Sectors',kind:'Student quiz'}]};
      localStorage.setItem('mmt.dayBook.v1.t.AAA1', JSON.stringify(S)); }""", key)
    p.reload(); p.wait_for_function("window.__DB__ && window.__DB__.ACC", timeout=20000); p.wait_for_timeout(2000)
    p.evaluate("window.__DB__.loadPlatform(true)"); p.wait_for_timeout(1500)
    p.evaluate("(k)=>window.__DB__.openLesson(k)", key); p.wait_for_timeout(800)
    btn=p.locator("[data-act='taskOpen']").first
    ok(btn.count()==1, "Set as task button on the future lesson")
    btn.click(); p.wait_for_selector(".taskPop")
    pop=p.inner_text(".taskPop")
    ok("STUDENTS SEE IT" in pop.upper() and "When the lesson starts" in pop and "11:20am" in pop, "lesson start offered: "+pop.replace("\n"," | "))
    p.screenshot(path=os.path.join(HERE,"shots5","07-daybook-pop.png"))
    p.click(".taskPop [data-act='taskSet']"); p.wait_for_timeout(1500)
    t=[v for k,v in api({"op":"dump"}).items() if k.startswith("dashboardAssignments/")]
    sa=int(mon.replace(hour=11,minute=20).timestamp()*1000)
    ok(len(t)==1 and t[0]["active"]=="later" and t[0]["showAt"]==sa, "task scheduled for the lesson start: "+json.dumps([{k:x.get(k) for k in ('active','showAt')} for x in t]))
    p.wait_for_timeout(1500); p.evaluate("(k)=>window.__DB__.openLesson(k)", key); p.wait_for_timeout(800)
    line=p.locator(".taskLine").first.inner_text() if p.locator(".taskLine").count() else ""
    ok("students see it" in line and "11:20am" in line and "done" not in line, "lesson shows when it appears: "+line)
    p.screenshot(path=os.path.join(HERE,"shots5","08-daybook-line.png"))
    # 'Now' chip
    api({"op":"seed","docs":docs}); p.evaluate("(k)=>{ const L=window.__DB__.S.lessons[k]; L.res[0].task=''; window.__DB__.render(); }", key)
    p.evaluate("window.__DB__.loadPlatform(true)"); p.wait_for_timeout(1200); p.evaluate("(k)=>window.__DB__.openLesson(k)", key); p.wait_for_timeout(800)
    p.locator("[data-act='taskOpen']").first.click(); p.wait_for_selector(".taskPop"); p.click("#tkShow [data-k='now']")
    ok("next time they open it" in p.inner_text("#tkNote"), "Now changes the note")
    p.click(".taskPop [data-act='taskSet']"); p.wait_for_timeout(1500)
    t=[v for k,v in api({"op":"dump"}).items() if k.startswith("dashboardAssignments/")]
    ok(len(t)==1 and t[0]["active"] is True and not t[0].get("showAt"), "Now: shown straight away")
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    br.close()
print(f"{passed} passed, {failed} failed")
