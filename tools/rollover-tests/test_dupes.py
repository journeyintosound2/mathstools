"""Duplicate prevention in the Teacher Platform (2026-12-21): year level on Add Student, the duplicate review with
Add to my class, a transfer request approved from the other teacher's Transfers tab.
With the server running: FN=$PWD/game-platforms/mills-maths-adventure-source/functions SITE=$PWD node tools/rollover-tests/server.js &
then python3 tools/rollover-tests/test_dupes.py   (re-seeds the server's store)"""
import json, re, os, urllib.request, datetime
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8810"
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, "shots8"); os.makedirs(SHOTS, exist_ok=True)
passed = failed = 0
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print("FAIL:", m)
def api(b):
    req = urllib.request.Request(BASE + "/api", data=json.dumps(b).encode(), method="POST")
    return json.loads(urllib.request.urlopen(req).read())
store = lambda: api({"op": "dump"})

NOWY = datetime.date.today().year + (1 if datetime.date.today().month == 12 else 0)   # AU school year with the 1 Dec cut-over
SCH = "Coffs Harbour High School"
def stu(code, first, last, cls, t="AAA1", tn="Ann Able", **x):
    d = {"studentCode": code, "firstName": first, "surname": last, "name": f"{first} {last}", "className": cls, "teacherCode": t, "teacherName": tn, "school": SCH, "active": True}
    d.update(x); return d
def teacher(n, sc=SCH):
    return {"teacherName": n, "school": sc, "email": "t@x.edu.au", "suburb": "Coffs Harbour", "country": "Australia", "state": "NSW", "lat": 1, "lng": 1, "active": True}
seed = {
  "teachers/AAA1": teacher("Ann Able"), "teachers/BBB1": teacher("Bob Brown", "Coffs Harbour HS"),
  "students/S1AAAA": stu("S1AAAA", "Sam", "Nguyen", "7MA1", entryLevel=7, entrySchoolYear=NOWY, levelScheme="AU", levelOffset=0),
  "students/S3AAAA": stu("S3AAAA", "Mia", "Patel", "7MA2 (2026)"),
  "classes/AAA1__7MA1": {"classId": "AAA1__7MA1", "name": "7MA1", "teacherCode": "AAA1", "active": True, "year": 2026},
  "classes/AAA1__7MA2 (2026)": {"classId": "AAA1__7MA2 (2026)", "name": "7MA2 (2026)", "teacherCode": "AAA1", "active": False, "archived": True},
  "classes/BBB1__8MA1": {"classId": "BBB1__8MA1", "name": "8MA1", "teacherCode": "BBB1", "active": True, "year": 2027},
}
api({"op": "seed", "docs": seed})

def route(ctx):
    def stub(name):
        return lambda r: r.fulfill(status=200, content_type="text/javascript", body=open(os.path.join(HERE, "stubs", name + ".js")).read())
    for mod, name in [("firebase-app", "app"), ("firebase-auth", "auth"), ("firebase-firestore", "firestore"), ("firebase-functions", "functions")]:
        ctx.route(re.compile(r"https://www\.gstatic\.com/firebasejs/.*/" + mod + r"\.js"), stub(name))
    ctx.route(re.compile(r"https://(cdnjs|static\.cloudflareinsights|unpkg|cdn\.jsdelivr|fonts\.).*"), lambda r: r.fulfill(status=200, body="", content_type="text/javascript"))
    ctx.route(re.compile(r".*/(pwa\.js|sw\.js).*"), lambda r: r.fulfill(status=200, body="", content_type="text/javascript"))
errors = []
def page_of(ctx, w=1366, h=900):
    p = ctx.new_page(); p.set_viewport_size({"width": w, "height": h})
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on("console", lambda m: m.type == "error" and errors.append("console: " + m.text))
    return p
def teacher_login(p, code):
    p.goto(BASE + "/portal/teacher/")
    p.wait_for_function("!document.getElementById('loginBtn').disabled")
    p.fill("#codeInput", code); p.click("#loginBtn")
    p.wait_for_selector("#dashView:not(.hidden)", timeout=15000); p.wait_for_timeout(500)

with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    ctxB = br.new_context(); route(ctxB); B = page_of(ctxB)
    teacher_login(B, "BBB1")
    ok(any(k.startswith("students/") for k in store()) and store()["students/S1AAAA"].get("schoolKey") is None, "seed has no keys yet")
    B.wait_for_timeout(600)
    ok(store()["students/S1AAAA"].get("nameKey") is None, "another teacher's students are not stamped by Bob's page")

    # Add Student: year level control, pre-filled from the class name
    B.click("#mastAdd"); B.wait_for_selector("#asLvSel", timeout=8000)
    lab = B.inner_text("#asLvS label")
    ok(re.search(r"Year level in \d{4}", lab) is not None, "year level label: " + lab)
    B.select_option("#asClass", "8MA1"); B.wait_for_timeout(150)
    ok(B.input_value("#asLvSel") == "8", "level pre-filled from class name 8MA1 -> 8 (got %r)" % B.input_value("#asLvSel"))
    opts = B.locator("#asLvSel option").all_inner_texts()
    ok("Kindergarten" in opts and "Year 12" in opts and "Year 13" not in opts, "AU choices: " + ",".join(opts[:3]))
    B.screenshot(path=f"{SHOTS}/01-add-student.png")

    # Sam Nguyen: a student of Ann's in her CURRENT class -> request
    n0 = len([k for k in store() if k.startswith("students/")])
    B.fill("#asFirst", "Sam"); B.fill("#asLast", "Nguyen"); B.select_option("#asLvSel", "7")
    B.click("#asBtn"); B.wait_for_selector(".ro-review")
    rv = B.inner_text(".ro-review")
    ok("Ann Able" in rv and "Year 7" in rv and "7MA1" in rv, "review names teacher, level, class: " + rv.replace("\n", " ")[:200])
    ok("different year level" not in rv, "Year 7 vs Year 7: no warning")
    ok(B.locator("[data-claim]").count() == 1, "Add to my class button")
    html = B.content()
    ok("S1AAAA" not in html, "Ann's student's code is nowhere in the page")
    ok(not B.is_checked("[data-rv='0']"), "new account unticked by default")
    B.screenshot(path=f"{SHOTS}/02-review-request.png")
    B.click("[data-claim]"); B.wait_for_selector(".ro-claimed")
    ok("Asked Ann Able to approve" in B.inner_text(".ro-claimed"), "request message")
    s = store()
    ok(s["students/S1AAAA"]["teacherCode"] == "AAA1", "Sam has not moved")
    ok(len([k for k in s if k.startswith("students/")]) == n0, "no new account was made")
    reqs = [v for k, v in s.items() if k.startswith("transferRequests/")]
    ok(len(reqs) == 1 and reqs[0]["status"] == "pending", "one pending transfer request")
    ok(not any("BBB1" in k or "S1AAAA" in k for k in s if k.startswith("transferRequests/")), "request id holds no codes")
    ok("S1AAAA" not in B.content(), "still no student code in the page")
    B.screenshot(path=f"{SHOTS}/03-requested.png")

    # Mia Patel: waiting in an archived class -> added at once, with her login code
    B.fill("#asFirst", "Mia"); B.fill("#asLast", "Patel"); B.click("#asBtn"); B.wait_for_selector("[data-claim]")
    ok("waiting for a new class" in B.inner_text(".ro-review"), "waiting wording")
    B.click("[data-claim]"); B.wait_for_selector(".ro-claimed .codechip", timeout=8000)
    ok("Added to 8MA1" in B.inner_text(".ro-claimed"), "added message")
    s = store(); ok(s["students/S3AAAA"]["teacherCode"] == "BBB1" and s["students/S3AAAA"]["className"] == "8MA1", "Mia moved to Bob's 8MA1")
    ok(s["students/S3AAAA"].get("entryLevel") == 7, "Mia got the level on the form when claimed")
    B.screenshot(path=f"{SHOTS}/04-claimed.png")

    # a new student (no match) still gets an account with keys and a level
    B.click("[data-close]"); B.click("#mastAdd"); B.wait_for_selector("#asLvSel")
    B.select_option("#asClass", "8MA1"); B.fill("#asFirst", "Zed"); B.fill("#asLast", "Zhu"); B.click("#asBtn"); B.wait_for_selector("#asMsg.ok", timeout=8000)
    z = [v for v in store().values() if isinstance(v, dict) and v.get("firstName") == "Zed"][0]
    ok(z.get("nameKey") == "zed|zhu" and z.get("entryLevel") == 8 and z.get("entrySchoolYear") == NOWY and z.get("schoolKey"), "new student stamped: " + str({k: z.get(k) for k in ("nameKey", "entryLevel", "entrySchoolYear")}))
    B.click("[data-close]")

    # 390px: the Add Student modal still fits
    B.set_viewport_size({"width": 390, "height": 800}); B.click("#mastAdd"); B.wait_for_selector("#asLvSel")
    B.fill("#asFirst", "Sam"); B.fill("#asLast", "Nguyen"); B.click("#asBtn"); B.wait_for_selector(".ro-review")
    ok(B.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), "no sideways scroll at 390")
    B.screenshot(path=f"{SHOTS}/05-phone.png"); B.set_viewport_size({"width": 1366, "height": 900})

    # ---------------- Ann approves ----------------
    ctxA = br.new_context(); route(ctxA); A = page_of(ctxA)
    teacher_login(A, "AAA1")
    ok(A.inner_text("#bcJoin").strip() == "1", "badge counts the transfer request: " + A.inner_text("#bcJoin"))
    A.wait_for_timeout(600)
    ok(store()["students/S1AAAA"].get("nameKey") == "sam|nguyen", "Ann's own students were stamped when she signed in")
    A.click("#tileBringIn"); A.wait_for_selector("[data-tr]")
    tx = A.inner_text("#biPane")
    ok("Bob Brown" in tx and "8MA1" in tx and "Sam Nguyen" in tx, "Transfers tab: " + tx.replace("\n", " ")[:160])
    ok("BBB1" not in A.content(), "Bob's teacher code is nowhere in Ann's page")
    A.screenshot(path=f"{SHOTS}/06-transfers.png")
    A.click("[data-tr='yes']"); A.wait_for_selector("#trMsg.ok", timeout=8000)
    s = store(); ok(s["students/S1AAAA"]["teacherCode"] == "BBB1" and s["students/S1AAAA"]["className"] == "8MA1", "Sam moved to Bob's class after approval")
    ok(A.inner_text("#bcJoin").strip() in ("", "0") or "hidden" in A.get_attribute("#bcJoin", "class"), "badge clears")

    # Bob sees it approved
    B.reload(); B.wait_for_selector("#dashView:not(.hidden)"); B.wait_for_timeout(500)
    B.click("#tileBringIn"); B.click("[data-bi='transfers']"); B.wait_for_selector("#biPane .settask")
    ok("approved" in B.inner_text("#biPane"), "Bob sees: approved")

    ok(not errors, "no page errors: " + "; ".join(errors[:3]))
    br.close()
print(f"{passed} passed, {failed} failed")
raise SystemExit(1 if failed else 0)
