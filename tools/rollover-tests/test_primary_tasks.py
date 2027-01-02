# The Stage 2 and 3 practices (tools/primary/) set, done and reported, like a Stage 4 or 5 quiz: the real platform pages and the real server functions, with a stand-in database
import tempfile,json,re,os,datetime,urllib.request,sys
from playwright.sync_api import sync_playwright
BASE="http://localhost:8810"; HERE=os.path.dirname(os.path.abspath(__file__)); SHOTS=os.environ.get("SHOTS") or tempfile.mkdtemp()+"/"
def api(b): return json.loads(urllib.request.urlopen(urllib.request.Request(BASE+"/api",data=json.dumps(b).encode(),method="POST")).read())
def route(ctx):
    S=HERE+"/stubs/"
    for mod,name in [("firebase-app","app"),("firebase-auth","auth"),("firebase-firestore","firestore"),("firebase-functions","functions")]:
        ctx.route(re.compile(r"https://www\.gstatic\.com/firebasejs/.*/"+mod+r"\.js"),(lambda nm: lambda r: r.fulfill(status=200,content_type="text/javascript",body=open(S+nm+".js").read().replace("export async function addDoc(){ return { id:\"x\" }; }",ADD)))(name))
    ctx.route(re.compile(r"https://(static\.cloudflareinsights|unpkg|fonts\.|cdnjs|cdn\.jsdelivr).*"),lambda r:r.fulfill(status=200,body="",content_type="text/javascript"))
ok=0; bad=[]
# a save goes into the store only if the live rule would let it: the student's own code and their own teacher's
ADD="""export async function addDoc(c,d){ const u=window.__authOf("[DEFAULT]")||{}, k=u.claims||{}; if(c.col==="achievements" && !(k.role==="student" && d.studentCode===k.studentCode && (d.teacherCode||"")===k.teacherCode)) throw new Error("Missing or insufficient permissions"); const id="n"+Date.now()+Math.random().toString(36).slice(2,6); await api({op:"put",path:c.col+"/"+id,doc:{...d,createdAt:null}}); return { id }; }"""
def t(n,c,x=""):
    global ok
    if c: ok+=1
    else: bad.append((n,x)); print("FAIL",n,str(x)[:400],flush=True)
S3=["build-a-million","same-number-new-name","between-which-two","cut-it-in-ten","does-longer-mean-larger","ten-times-as-large"]
Q=[(s+"-quiz","Stage 3") for s in S3]+[("build-ten-thousand-quiz","Stage 2")]+[(s+"-stage-2-quiz","Stage 2") for s in S3[1:]]
REF=[("patterns-and-lines-points-on-the-plane-quiz","Stage 4"),("linear-path-any-form-quiz","Stage 5")]
docs={"teachers/AAA1":{"teacherName":"Ann Able","school":"Test School","email":"a@x.edu.au","suburb":"Coffs Harbour","country":"Australia","state":"NSW","lat":1,"lng":1},"classes/AAA1__5B":{"classId":"AAA1__5B","name":"5B","teacherCode":"AAA1","active":True,"year":2027}}
for i,(c,n) in enumerate([("TST001","Ava Brown"),("TST002","Leo Singh"),("TST003","Mia Chen")]): docs["students/"+c]={"studentCode":c,"firstName":n.split()[0],"surname":n.split()[1],"name":n,"className":"5B","teacherCode":"AAA1","teacherName":"Ann Able","school":"Test School","active":True}
api({"op":"seed","docs":docs})
def tasks(): return {k:v for k,v in api({"op":"dump"}).items() if k.startswith("dashboardAssignments/")}
def results(): return {k:v for k,v in api({"op":"dump"}).items() if k.startswith("achievements/")}
PLAY="""()=>{const s=PK.S.list[PK.S.i],i=PK.S.i; if(s.board){PK.S.st[i].b.load(s.answer);PK.markBoard()} else if(s.make){} else if(s.seq){for(const z of s.seq.slice(0,-1))PK.choose(z)} else if(s.pad){for(const c of String(s.pad.dp?s.pad.dp(s.pad.ans):s.pad.ans).replace(/[^\\d.]/g,''))PK.pad(c);PK.pad('ok')} else if(s.opts) PK.choose(s.opts.findIndex(o=>o.ok)); return !!s.board||!s.make}"""
with sync_playwright() as pw:
    br=pw.chromium.launch(args=["--no-sandbox"]); ctx=br.new_context(viewport=dict(width=1366,height=900),service_workers="block"); route(ctx); p=ctx.new_page(); p.on("pageerror",lambda e:bad.append(("error teacher",str(e))))
    p.goto(BASE+"/portal/teacher/"); p.wait_for_function("!document.getElementById('loginBtn').disabled"); p.fill("#codeInput","AAA1"); p.click("#loginBtn"); p.wait_for_selector("#dashView:not(.hidden)"); p.wait_for_timeout(600)
    # 1. Set an Online Task
    p.click("#tileDashTask"); p.wait_for_selector("#otSearch",timeout=15000); p.select_option("#dtClass","5B"); p.wait_for_timeout(200)
    for st in ("Stage 3","Stage 2"):
        p.click(f'#modal [data-stage="{st}"]' if p.locator(f'#modal [data-stage="{st}"]').count() else f'[data-stage="{st}"]'); p.wait_for_timeout(250)
        got=p.evaluate("()=>[...document.querySelectorAll('[data-qrow]')].map(e=>[e.dataset.qrow,(e.closest('details,.ot-topic,section')||e.parentElement).innerText.split('\\n')[0]])"); d=dict(got)
        for q,s in Q:
            if s==st: t("listed under its stage "+q,q in d)
        print(st,"rows:",len(d),"")
        if st=="Stage 3": p.screenshot(path=SHOTS+"k1.png")
    due=(datetime.date.today()+datetime.timedelta(days=7)).isoformat()
    for q,s in Q+REF:
        p.click(f'[data-stage="{s}"]'); p.wait_for_timeout(150); r=p.locator(f"label.ot-q[data-qrow='{q}']").first; title=r.evaluate("e=>e.innerText")
        r.evaluate("e=>{const d=e.closest('details');if(d)d.open=true;e.querySelector('input').checked||e.click()}"); p.wait_for_timeout(80)
    p.click('[data-stage="Stage 3"]'); p.wait_for_timeout(200); t("all in the task",p.inner_text("#dtCount").strip().startswith(str(len(Q+REF))),p.inner_text("#dtCount"))
    if p.locator("#dtDue").count(): p.fill("#dtDue",due)
    p.screenshot(path=SHOTS+"k2.png"); p.click("#dtBtn"); p.wait_for_timeout(1500); T=tasks(); by={v["toolId"]:v for v in T.values()}
    t("one task for each",len(T)==len(Q+REF) and set(by)==set(q for q,s in Q+REF),len(T)); ref=by[REF[0][0]]
    for q,s in Q: t("the task is stored the same "+q,q in by and set(by[q])==set(ref) and all(type(by[q][k])==type(ref[k]) for k in ref) and by[q]["className"]=="5B" and by[q]["active"] is True and by[q]["launchUrl"].startswith("/online-quizzes/") and by[q]["dueAt"]==ref["dueAt"],by.get(q))
    print("a task's fields:",sorted(ref))
    # 2. the student's dashboard, then each quiz from its Start button
    sc=br.new_context(viewport=dict(width=1180,height=820),service_workers="block",reduced_motion="reduce"); route(sc); s=sc.new_page(); s.on("pageerror",lambda e:bad.append(("error student",str(e))))
    s.goto(BASE+"/portal/student/"); s.wait_for_function("!document.getElementById('loginBtn').disabled"); s.fill("#codeInput","TST001"); s.click("#loginBtn"); s.wait_for_selector("#dashView:not(.hidden)"); s.wait_for_timeout(900)
    if s.locator(".modal:visible, [role=dialog]:visible").count(): s.screenshot(path=SHOTS+"k3.png"); s.keyboard.press("Escape"); s.wait_for_timeout(200)
    shown=s.inner_text("#missionsCard"); 
    for q,st in Q: t("the student sees it "+q,by[q]["title"] in shown,by[q]["title"])
    recs={}; want={}
    for q,st in Q+REF:
        before=set(results()); u=by[q]["launchUrl"]
        with sc.expect_page() as w: s.evaluate("u=>{const a=[...document.querySelectorAll('a')].find(a=>a.getAttribute('href')===u||a.href.split('#')[0].endsWith(u));a.click()}",u)
        z=w.value; z.on("pageerror",lambda e,q=q:bad.append(("error quiz "+q,str(e)))); z.wait_for_load_state(); 
        try: z.wait_for_function("window.MMTAuth&&MMTAuth.signedIn()",timeout=12000); si=True
        except Exception: si=False
        t("signed in from the dashboard "+q,si); z.wait_for_timeout(1400); t("no sign-in box in the way "+q,not z.locator("#mmtLoginOverlay").is_visible())
        if (q,st) in Q:
            lv="mild" if q.startswith("b") else "sweet"; z.click(f"[data-lv={lv}]"); z.click("[data-part=quiz]"); n=z.evaluate("PK.S.list.length")
            right=0
            for i in range(n):
                right+=z.evaluate(PLAY); z.wait_for_timeout(40); z.click("#pkNext"); z.wait_for_timeout(20)
                if z.evaluate("PK.S.at")=="ask" and z.evaluate("PK.S.i")==i: z.click("#pkNext"); z.wait_for_timeout(20)
                if z.evaluate("PK.S.at")=="ask" and z.evaluate("PK.S.i")==i: z.click("#pkNext"); z.wait_for_timeout(20)
            want[q]=(right,n)
            if q==Q[0][0]: z.wait_for_timeout(600); z.screenshot(path=SHOTS+"k4.png")
        else:
            z.locator("#lvlList button").first.click(); z.wait_for_timeout(500)
            for i in range(40):
                if z.locator("#certModal").is_visible(): break
                z.evaluate("document.querySelector('#nextBtn').click()"); z.wait_for_timeout(120)
        z.wait_for_timeout(600); new=[v for k,v in results().items() if k not in before]; t("one result saved "+q,len(new)==1,len(new)); recs[q]=new[0] if new else {}; z.close()
    R=recs[REF[0][0]]; R5=recs[REF[1][0]]; print("a result's fields:",sorted(R)); t("the two reference quizzes agree",set(R)==set(R5),set(R)^set(R5))
    for q,st in Q:
        r=recs[q]; t("the result is stored the same "+q,set(r)==set(R) and all(type(r[k])==type(R[k]) or k in("percent",) for k in R),set(r)^set(R)); t("who and where "+q,r["studentCode"]=="TST001" and r["teacherCode"]=="AAA1" and r["className"]=="5B",r)
        t("score "+q,(r["score"],r["total"])==want[q] and r["total"]==r["quizLength"]==r["attempted"] and r["percent"]==round(100*r["score"]/r["total"]) and r["completion"]=="complete" and r["countsToMastery"] is True,(want[q],r)); K=[x for x in r["types"] if isinstance(x,dict)]; t("kinds of question, as in Stage 4 and 5 "+q,K and all(set(x)==set([y for y in R["types"] if isinstance(y,dict)][0]) for x in K) and sum(x["total"] for x in K)==r["total"],r["types"]); t("level tag "+q,("level:"+r["levelKey"]) in r["types"],r["types"])
    # 3. back on the dashboard
    s.evaluate("window.dispatchEvent(new Event('focus'))"); s.reload(); s.wait_for_selector("#dashView:not(.hidden)",timeout=8000) if s.locator("#dashView:not(.hidden)").count() else None; s.wait_for_timeout(1200)
    if s.locator("#loginBtn").is_visible(): s.fill("#codeInput","TST001"); s.click("#loginBtn"); s.wait_for_selector("#dashView:not(.hidden)"); s.wait_for_timeout(900)
    s.keyboard.press("Escape"); rows=s.evaluate("()=>[...document.querySelectorAll('#missionsCard li.task')].map(e=>e.innerText.replace(/\\s+/g,' '))")
    for q,st in Q: t("the student's best shows "+q,any(by[q]["title"] in x and f"Best so far {recs[q]['percent']}%" in x for x in rows),[x for x in rows if by[q]["title"] in x])
    s.screenshot(path=SHOTS+"k5.png",full_page=True)
    # 4. the teacher sees it
    p.click("[data-close]") ; p.wait_for_timeout(200); p.evaluate("(document.querySelector('#refreshBtn')||{click(){}}).click()"); p.wait_for_timeout(1500); p.click("#tileTasks"); p.wait_for_selector("[data-dview]")
    for q,st in Q:
        x=p.locator(f"#mtDashBody tr:has([data-dview='{by[q]['assignmentId']}'])").inner_text(); t("Manage Tasks counts it "+q,"1/3" in x,x)
    p.screenshot(path=SHOTS+"k6.png"); a=by[Q[0][0]]["assignmentId"]; p.click(f"button.done-btn[data-dview='{a}']"); p.wait_for_selector(".td-grid"); x=p.inner_text(".td-grid"); t("who has done it","Ava Brown" in x and "Leo Singh" in x and "100%" in x,x); p.screenshot(path=SHOTS+"k7.png")
    b=p.locator("button:has-text('Full report')"); 
    if b.count(): b.first.click(); p.wait_for_timeout(1500); x=p.inner_text("body"); t("the report names the kinds","Make a number" in x or "Make" in x,x[:300]); p.screenshot(path=SHOTS+"k8.png",full_page=True)
    p.click("[data-close]"); p.wait_for_timeout(300)
    # 5. from the board: Tools, Set as task
    for sl in S3:
        before=set(tasks()); b=ctx.new_page(); b.on("pageerror",lambda e,sl=sl:bad.append(("error tool "+sl,str(e)))); b.goto(BASE+f"/interactive-tools/stage-3/number/{sl}/"); b.wait_for_timeout(700); b.click("#pkTb"); k=b.locator("#practiseMenu .big >> nth=0").locator("[data-task]"); t("Set as task is on the card "+sl,k.is_visible()); 
        if not k.is_visible(): b.close(); continue
        k.click(); b.wait_for_timeout(1500)
        if sl==S3[0]: b.screenshot(path=SHOTS+"k9.png")
        c=b.locator("text=/^5B/").first; c.click(); b.wait_for_timeout(150); b.locator("button:has-text('Set task')").last.click(); b.wait_for_timeout(1300); new=[v for k_,v in tasks().items() if k_ not in before]; t("a task from the board "+sl,len(new)==1 and set(new[0])==set(ref) and new[0]["toolId"]==sl+"-quiz" and new[0]["launchUrl"]==by[sl+"-quiz"]["launchUrl"] and new[0]["title"]==by[sl+"-quiz"]["title"],new)
        if sl==S3[0]: b.screenshot(path=SHOTS+"k10.png")
        b.close()
    # 6. a teacher who isn't signed in: the button in Tools signs them in, then the task can be set
    c2=br.new_context(viewport=dict(width=1366,height=768),service_workers="block"); route(c2); b=c2.new_page(); b.on("pageerror",lambda e:bad.append(("error signed out",str(e)))); b.goto(BASE+"/interactive-tools/stage-3/number/build-a-million/"); b.wait_for_timeout(700); b.click("#pkTb"); t("no Set as task before signing in",not b.locator("#practiseMenu .big [data-task]").first.is_visible())
    b.locator("#pkTools .mmtlSignIn").first.click(); b.wait_for_timeout(600); b.screenshot(path=SHOTS+"k11.png"); f=b.locator("input:visible").first; f.fill("AAA1"); f.press("Enter"); b.wait_for_timeout(2500); b.screenshot(path=SHOTS+"k12.png")
    if not b.locator("#pkTools").is_visible(): b.click("#pkTb")
    t("Set as task is there once signed in",b.locator("#practiseMenu .big [data-task]").first.is_visible())
print("checks",ok+len(bad),"failed",len(bad)); [print("  ",str(x)[:500]) for x in bad[:40]]
