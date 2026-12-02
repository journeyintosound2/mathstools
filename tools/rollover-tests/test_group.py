import json, re, os, datetime, urllib.request
HERE=os.path.dirname(os.path.abspath(__file__))
exec(open(os.path.join(HERE,"test_teacher_upgrades.py")).read().split("with sync_playwright() as pw:")[0].split("passed=failed=0")[0])
from playwright.sync_api import sync_playwright
passed=failed=0
def ok(c,m):
    global passed,failed
    if c: passed+=1
    else: failed+=1; print("FAIL:",m)
SH=os.path.join(HERE,"shots3"); os.makedirs(SH,exist_ok=True)
store=lambda: api({"op":"dump"})
st=store(); studs={v["studentCode"]:v for k,v in st.items() if k.startswith("students/")}
c8=sorted([c for c,v in studs.items() if v["className"]=="8MA1"], key=lambda c: studs[c]["name"])
c9=[c for c,v in studs.items() if v["className"]=="9MA3"]
def pick_quiz(p, word, tid):
    p.wait_for_selector("#otSearch", timeout=15000); p.fill("#otSearch", word); p.wait_for_timeout(500)
    p.locator(f"label.ot-q[data-qrow='{tid}']").first.click(); p.wait_for_timeout(250)
def tasks(): return {k:v for k,v in store().items() if k.startswith("dashboardAssignments/")}
with sync_playwright() as pw:
    br=pw.chromium.launch(executable_path=os.environ.get("CHROME") or "/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=br.new_context(); route(ctx); p=ctx.new_page(); p.set_viewport_size({"width":1366,"height":900})
    errs=[]; p.on("pageerror",lambda e: errs.append(str(e)))
    p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput","AAA1"); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(600)
    # --- tick 3 students in 8MA1 → Set task
    p.click("#tileStudents"); p.wait_for_selector("#stChips"); p.click("[data-cls='8MA1']"); p.wait_for_timeout(300)
    grp=c8[:3]
    for c in grp: p.check(f"[data-ck='{c}']")
    p.click("[data-bulk='task']"); p.wait_for_selector("#otWho:not([hidden])")
    ok(p.input_value("#dtClass")=="8MA1", "class preselected")
    ok(p.locator("#otWho [data-who='some'].on").count()==1 and p.locator("#otWho input[data-wck]:checked").count()==3, "some students, 3 ticked")
    pick_quiz(p, "fraction to percentage", "fraction-to-percentage-quiz")
    ok("For 3 students in 8MA1" in p.inner_text("#otFor"), "cart says 3 students: "+p.inner_text("#otFor"))
    p.screenshot(path=f"{SH}/01-who.png")
    before=set(tasks())
    p.click("#dtBtn"); p.wait_for_timeout(1200)
    new=[v for k,v in tasks().items() if k not in before]
    ok(len(new)==1 and new[0]["active"]=="some" and sorted(new[0]["studentCodes"])==sorted(grp) and new[0]["className"]=="8MA1", "group task stored: "+json.dumps(new[:1])[:200])
    ok("3 students" in p.inner_text("#dtMsg") and "Tick another group" in p.inner_text("#dtMsg"), "success message")
    ok(p.locator("#otWho input[data-wck]:checked").count()==0 and p.locator("#otWho [data-who='some'].on").count()==1, "ready for the next group")
    gid=new[0]["assignmentId"]
    # next group: Need support quick pick, different quiz
    sup_btn=p.locator("[data-wt='support']")
    if sup_btn.count():
        sup_btn.click(); p.wait_for_timeout(200)
        ok(p.locator("#otWho input[data-wck]:checked").count()>0, "need-support pick ticks students")
    p.click("[data-wt='all']"); p.wait_for_timeout(100)
    ok("(everyone ticked)" in p.inner_text("#otFor"), "all ticked = whole class")
    p.click("[data-who='class']")
    pick_quiz(p, "substitution", "substitution-quiz"); before=set(tasks()); p.click("#dtBtn"); p.wait_for_timeout(1200)
    new2=[v for k,v in tasks().items() if k not in before]
    ok(len(new2)==1 and new2[0]["active"] is True and "studentCodes" not in new2[0], "whole-class task unchanged")
    p.screenshot(path=f"{SH}/02-after.png")
    p.click("[data-close]")
    # --- cross-class selection
    p.click("#tileStudents"); p.wait_for_selector("#stChips"); p.click("[data-cls='']"); p.wait_for_timeout(300)
    two=[c8[5], c9[0]]
    for c in two: p.check(f"[data-ck='{c}']")
    p.click("[data-bulk='task']"); p.wait_for_selector("#otWho:not([hidden])")
    ok(p.input_value("#dtClass")=="__sel" and "from 2 classes" in p.inner_text("#otWho"), "cross-class selection")
    pick_quiz(p, "circumference", "circumference-quiz"); before=set(tasks()); p.click("#dtBtn"); p.wait_for_timeout(1500)
    new3=[v for k,v in tasks().items() if k not in before]
    ok(len(new3)==2 and sorted(v["className"] for v in new3)==["8MA1","9MA3"] and all(v["active"]=="some" and len(v["studentCodes"])==1 for v in new3), "one task per class")
    p.screenshot(path=f"{SH}/03-cross.png")
    p.click("[data-close]")
    # --- Manage Tasks + detail
    p.click("#tileTasks"); p.wait_for_selector("[data-dview]")
    ok("👥 3 students" in p.inner_text("#mtDashBody"), "manage tasks shows group size")
    row=p.locator(f"#mtDashBody tr:has([data-dview='{gid}'])").inner_text()
    ok("0/3" in row, "done 0/3: "+row.replace("\n"," | "))
    p.click(f"button.done-btn[data-dview='{gid}']"); p.wait_for_selector(".td-grid")
    ok(re.search(r"Not started \(3\)", p.inner_text(".td-grid"), re.I) is not None and "only these students see it" in p.inner_text(".st-sum"), "detail lists the group")
    p.screenshot(path=f"{SH}/04-detail.png")
    p.click("[data-close]")
    # --- student portal: in group vs not
    def student_tasks(code):
        c=br.new_context(); route(c); s=c.new_page(); s.goto(BASE+"/portal/student/"); s.wait_for_function("!document.getElementById('loginBtn').disabled")
        s.fill("#codeInput", code); s.click("#loginBtn"); s.wait_for_selector("#dashView:not(.hidden)"); s.wait_for_timeout(700)
        t=s.inner_text("#missionsCard"); return t, s
    t_in, s_in = student_tasks(grp[0])
    ok("Fraction to Percentage" in t_in, "group student sees group task: "+t_in[:150])
    s_in.screenshot(path=f"{SH}/05-student-in.png")
    t_out,_ = student_tasks(c8[10])
    ok("Fraction to Percentage" not in t_out and "Substitution" in t_out, "student outside group doesn't (sees class task): "+t_out[:150])
    # --- Results › Tasks shows the group
    p.click("#refreshBtn"); p.wait_for_timeout(1200); p.click("#tileResults"); p.wait_for_timeout(1500)
    p.click("#modal button:has-text('Tasks')"); p.wait_for_timeout(1200)
    ok("8MA1 · 3 students" in p.inner_text("#axBody"), "results task card shows group")
    p.screenshot(path=f"{SH}/06-results.png")
    p.click("[data-close]")
    # --- from a student's page
    p.click("#tileStudents"); p.wait_for_selector("#stBody"); p.click(f"#stBody tr[data-code='{c9[3]}'] td.nm"); p.wait_for_selector("#spTask")
    p.click("#spTask"); p.wait_for_selector("#otWho:not([hidden])")
    ok(p.input_value("#dtClass")=="9MA3" and p.locator("#otWho input[data-wck]:checked").count()==1, "student page → task for one student")
    ok(not errs, "errors: "+"; ".join(errs[:3]))
    P=ctx.new_page(); P.set_viewport_size({"width":390,"height":844}); P.goto(BASE+"/portal/teacher/"); P.wait_for_selector("#dashView:not(.hidden)", timeout=15000)
    P.click("#tileDashTask"); P.wait_for_selector("#dtClass"); P.select_option("#dtClass","8MA2"); P.click("[data-who='some']"); P.wait_for_timeout(300)
    ok(P.evaluate("document.documentElement.scrollWidth")<=392, "who list fits 390"); P.screenshot(path=f"{SH}/07-phone.png")
    br.close()
print(f"{passed} passed, {failed} failed")
