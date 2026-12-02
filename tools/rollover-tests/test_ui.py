"""End-to-end UI checks for roll-over (Teacher Platform + Student Platform).
Runs against server.js (real Cloud Functions on an in-memory Firestore)."""
import json, re, sys, os, urllib.request
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8810"
HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS = os.path.join(HERE, "shots")
os.makedirs(SHOTS, exist_ok=True)
passed = failed = 0
def ok(c, m):
    global passed, failed
    if c: passed += 1
    else: failed += 1; print("FAIL:", m)
def api(b):
    req = urllib.request.Request(BASE + "/api", data=json.dumps(b).encode(), method="POST")
    return json.loads(urllib.request.urlopen(req).read())

TS = {"__fv": None}
def stu(code, first, last, cls, t="AAA1", tn="Ann Able"):
    return {"studentCode": code, "firstName": first, "surname": last, "name": f"{first} {last}", "className": cls,
            "teacherCode": t, "teacherName": tn, "school": "Coffs Harbour High School", "active": True}
seed = {
  "teachers/AAA1": {"teacherName": "Ann Able", "school": "Coffs Harbour High School", "email": "a@x.edu.au", "suburb": "Coffs Harbour", "country": "Australia", "state": "NSW", "lat": 1, "lng": 1},
  "teachers/BBB1": {"teacherName": "Bob Brown", "school": "Coffs Harbour HS", "email": "b@x.edu.au", "suburb": "Coffs Harbour", "country": "Australia", "state": "NSW", "lat": 1, "lng": 1},
  "students/S1AAAA": stu("S1AAAA", "Sam", "Nguyen", "7MA1"),
  "students/S2AAAA": stu("S2AAAA", "Ava", "Li", "7MA1"),
  "students/S3AAAA": stu("S3AAAA", "Mia", "Patel", "7MA2"),
  "students/S4AAAA": stu("S4AAAA", "Mia", "Patel", "7MA2"),
  "students/S5AAAA": stu("S5AAAA", "Tom", "Ray", "7MA3"),
  "classes/AAA1__7MA1": {"classId": "AAA1__7MA1", "name": "7MA1", "teacherCode": "AAA1", "active": True, "year": 2026},
  "classes/AAA1__7MA2": {"classId": "AAA1__7MA2", "name": "7MA2", "teacherCode": "AAA1", "active": True, "year": 2026},
  "classes/AAA1__7MA3": {"classId": "AAA1__7MA3", "name": "7MA3", "teacherCode": "AAA1", "active": True, "year": 2026},
  "dashboardAssignments/t1": {"assignmentId": "t1", "teacherCode": "AAA1", "className": "7MA1", "active": True, "toolId": "integers-quiz", "title": "Integers", "assignedAt": 1, "dueAt": None},
  "achievements/a1": {"studentCode": "S4AAAA", "teacherCode": "AAA1", "className": "7MA2", "tool": "integers-student-quiz", "score": 3, "total": 5, "percent": 60, "studentName": "Mia Patel", "createdAtClient": "2026-11-01T00:00:00Z"},
  "achievements/a2": {"studentCode": "S1AAAA", "teacherCode": "AAA1", "className": "7MA1", "tool": "integers-student-quiz", "score": 4, "total": 5, "percent": 80, "studentName": "Sam Nguyen", "createdAtClient": "2026-11-02T00:00:00Z"},
}
api({"op": "seed", "docs": seed})
store = lambda: api({"op": "dump"})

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
    p.wait_for_selector("#dashView:not(.hidden)", timeout=15000)
    p.wait_for_timeout(400)

with sync_playwright() as pw:
    br = pw.chromium.launch(executable_path=os.environ.get("CHROME") or None, args=["--no-sandbox"])
    # ---------------- Teacher A ----------------
    ctxA = br.new_context(); route(ctxA); A = page_of(ctxA)
    teacher_login(A, "AAA1")
    ok(A.is_visible("#tileBringIn"), "Bring Students In tile")
    ok(A.is_visible("#rollNudge"), "roll-over banner shows in December")
    A.screenshot(path=f"{SHOTS}/01-dashboard.png", full_page=False)

    # Add Class: year + archive + join code
    A.click("#tileAddClass"); A.wait_for_selector("#acYear")
    ok(A.locator("[data-archcls='7MA1']").count() == 1 and A.locator("[data-jcls='7MA1']").count() == 1, "archive + join code buttons")
    A.click("[data-archcls='7MA1']"); A.wait_for_selector("#arGo")
    ok("7MA1 (2026)" in A.inner_text(".modal-body"), "archive modal names the archived class")
    A.screenshot(path=f"{SHOTS}/02-archive.png")
    A.click("#arGo"); A.wait_for_selector("#arUndo", timeout=10000)
    s = store()
    ok("classes/AAA1__7MA1 (2026)" in s and "classes/AAA1__7MA1" not in s, "class archived in store")
    ok(s["students/S1AAAA"]["className"] == "7MA1 (2026)", "students kept in archived class")
    ok(s["dashboardAssignments/t1"]["active"] is False, "task closed")
    ok(A.locator("[data-archcls='7MA1']").count() == 0, "7MA1 gone from current classes")
    A.screenshot(path=f"{SHOTS}/03-archived-msg.png")

    # Students & Classes: not in a current class + past classes
    A.click("[data-close]"); A.click("#tileStudents"); A.wait_for_selector("#stChips")
    chips = A.inner_text("#stChips")
    ok("Not in a current class" in chips and "Past classes" in chips, "new chips: " + chips.replace("\n", " "))
    ok("7MA1 (2026)" not in [c.strip() for c in chips.split("\n")], "archived class not a normal chip")
    A.click(f"[data-cls='__nocls']"); A.wait_for_timeout(200)
    ok(A.locator("#stBody tr[data-code]").count() == 2, "2 students not in a current class")
    A.screenshot(path=f"{SHOTS}/04-nocls.png")
    # move one of them into 7MA2 with the bulk bar
    A.check("[data-ck='S2AAAA']"); A.select_option("#stMoveTo", "7MA2"); A.click("[data-bulk='move']"); A.wait_for_timeout(600)
    ok(store()["students/S2AAAA"]["className"] == "7MA2", "moved from archived class into 7MA2")
    A.click("[data-cls='__past']"); A.wait_for_selector("[data-unarch]")
    A.screenshot(path=f"{SHOTS}/05-past.png")
    ok("7MA1" in A.inner_text("#stBody"), "past classes lists 7MA1")

    # Duplicate check when adding a student
    A.click("#stAdd"); A.wait_for_selector("#asFirst")
    A.fill("#asFirst", "Mia"); A.fill("#asLast", "Patel"); A.select_option("#asClass", "7MA2"); A.click("#asBtn")
    A.wait_for_selector(".ro-review", timeout=10000)
    ok("Already in your class" in A.inner_text(".ro-review"), "duplicate found in own classes")
    A.screenshot(path=f"{SHOTS}/06-dupe.png")
    before = len([k for k in store() if k.startswith("students/")])
    A.click("#asBtn"); A.wait_for_timeout(500)
    ok(len([k for k in store() if k.startswith("students/")]) == before, "no account made when not ticked")
    # a genuinely new student goes straight through
    A.fill("#asFirst", "Zed"); A.fill("#asLast", "Quinn"); A.click("#asBtn"); A.wait_for_timeout(900)
    ok("login code" in A.inner_text("#asMsg"), "new student made: " + A.inner_text("#asMsg"))

    # Merge the two Mia Patels from the student page
    A.click("[data-close]"); A.click("#tileStudents"); A.wait_for_selector("#stBody")
    A.click("[data-cls='7MA2']"); A.wait_for_timeout(200)
    A.click("#stBody tr[data-code='S3AAAA'] td.nm"); A.wait_for_selector("#spMergeWith")
    A.select_option("#spMergeWith", "S4AAAA"); A.click("#spMerge"); A.wait_for_selector("#mgGo")
    A.screenshot(path=f"{SHOTS}/07-merge.png")
    A.click("#mgGo"); A.wait_for_timeout(1500)
    s = store()
    merged = [k for k in ("students/S3AAAA", "students/S4AAAA") if s[k].get("mergedInto")]
    ok(len(merged) == 1, "one account merged")
    ok(s["achievements/a1"]["studentCode"] in ("S3AAAA", "S4AAAA") and s["achievements/a1"].get("mergedFrom") in (None, "S3AAAA", "S4AAAA"), "results kept")
    kept = "S3AAAA" if merged[0].endswith("S4AAAA") else "S4AAAA"

    # Reissue a code
    A.wait_for_selector("#spReissue"); A.click("#spReissue"); A.click("#spRiYes"); A.wait_for_selector("#spRiPrint", timeout=8000)
    s = store(); newc = s["students/" + kept].get("loginCode")
    ok(newc and newc in A.inner_text("#spRiRow"), "new code shown")
    A.screenshot(path=f"{SHOTS}/08-reissue.png")
    # print cards use the new code
    A.click("#spRiPrint"); A.wait_for_selector("#pcPrev .pc-card")
    ok(newc.replace("", "") and all(ch in A.inner_text("#pcPrev") for ch in newc), "card shows new code")

    # Join code for 7MA2
    A.click("[data-close]"); A.click("#tileAddClass"); A.click("[data-jcls='7MA2']"); A.click("#jcMake"); A.wait_for_selector(".jc-code")
    jcA = A.inner_text(".jc-code").strip()
    ok(re.fullmatch(r"[A-Z2-9]{6}", jcA) is not None, "join code made " + jcA)
    A.screenshot(path=f"{SHOTS}/09-joincode.png")

    # ---------------- Teacher B: add by code ----------------
    ctxB = br.new_context(); route(ctxB); B = page_of(ctxB)
    teacher_login(B, "BBB1")
    B.click("#tileBringIn"); B.wait_for_selector("#biCodes")
    B.fill("#biCodes", "S1AAAA, Sam Nguyen\nS5AAAA Tom X")
    B.select_option("#biCls", "__new"); B.fill("#biNewCls", "8b"); B.click("#biGo"); B.wait_for_timeout(1200)
    t = B.inner_text("#biMsg")
    ok("was with Ann Able" in t and "Not added" in t, "add by code result: " + t.replace("\n", " | "))
    ok(store()["students/S1AAAA"]["teacherCode"] == "BBB1", "Sam now Bob's")
    B.screenshot(path=f"{SHOTS}/10-bycode.png")
    B.click("[data-bi='codes']"); B.click("[data-jc='8B']"); B.click("#jcMake"); B.wait_for_selector(".jc-code")
    jcB = B.inner_text(".jc-code").strip()

    # ---------------- Student: join Bob's class ----------------
    ctxS = br.new_context(); route(ctxS); S = page_of(ctxS, 1280, 900)
    S.goto(BASE + "/portal/student/"); S.wait_for_function("!document.getElementById('loginBtn').disabled")
    S.fill("#codeInput", "S5AAAA"); S.click("#loginBtn"); S.wait_for_selector("#dashView:not(.hidden)", timeout=15000)
    S.wait_for_selector("#joinOpen", timeout=8000)
    S.click("#joinOpen"); S.fill("#joinCode", "WRONG9"); S.click("#joinGo"); S.wait_for_timeout(600)
    ok("didn't work" in S.inner_text("#joinCard"), "bad join code message")
    S.fill("#joinCode", jcB.lower()); S.click("#joinGo"); S.wait_for_timeout(800)
    ok("Waiting to join 8B" in S.inner_text("#joinCard"), "pending shown: " + S.inner_text("#joinCard"))
    S.screenshot(path=f"{SHOTS}/11-student-pending.png")

    # ---------------- Teacher B accepts ----------------
    B.click("[data-close]"); B.click("#refreshBtn"); B.wait_for_timeout(1200)
    ok(B.is_visible("#bcJoin") and B.inner_text("#bcJoin") == "1", "request badge")
    ok(B.is_visible("#rollNudge") and "asked to join" in B.inner_text("#rollNudge") or "request" in B.inner_text("#rollNudge").lower(), "banner mentions request")
    B.click("#tileBringIn"); B.wait_for_selector("[data-rq='yes']")
    ok("Tom Ray" in B.inner_text("#biPane"), "request lists Tom")
    B.screenshot(path=f"{SHOTS}/12-requests.png")
    B.click("[data-rq='yes']"); B.wait_for_timeout(1200)
    ok(store()["students/S5AAAA"]["teacherCode"] == "BBB1" and store()["students/S5AAAA"]["className"] == "8B", "Tom moved to 8B")

    # Student sees it after signing in again
    S.reload(); S.wait_for_function("!document.getElementById('loginBtn').disabled")
    S.fill("#codeInput", "S5AAAA"); S.click("#loginBtn"); S.wait_for_selector("#dashView:not(.hidden)")
    S.wait_for_timeout(800)
    ok("8B" in S.inner_text("#profileMeta") and "Bob Brown" in S.inner_text("#profileMeta"), "student now in 8B: " + S.inner_text("#profileMeta"))

    # Student whose class was archived and who is still waiting
    S2 = page_of(ctxS); S2.goto(BASE + "/portal/student/"); S2.wait_for_function("!document.getElementById('loginBtn').disabled")
    # Ava (S2) was moved into 7MA2 above; use the archived-class student Sam? He moved. Park a fresh one:
    api({"op": "put", "path": "students/S6AAAA", "doc": stu("S6AAAA", "Liv", "Wu", "7MA1 (2026)")})
    S2.fill("#codeInput", "S6AAAA"); S2.click("#loginBtn"); S2.wait_for_selector("#dashView:not(.hidden)")
    ok("waiting for your next class" in S2.inner_text("#profileMeta"), "parked student meta")

    # Old code after reissue
    S3 = page_of(ctxS); S3.goto(BASE + "/portal/student/"); S3.wait_for_function("!document.getElementById('loginBtn').disabled")
    S3.fill("#codeInput", kept); S3.click("#loginBtn"); S3.wait_for_timeout(1200)
    ok("replaced" in S3.inner_text("#loginMsg"), "old code refused: " + S3.inner_text("#loginMsg"))
    S3.fill("#codeInput", newc); S3.click("#loginBtn"); S3.wait_for_selector("#dashView:not(.hidden)")
    ok("Mia" in S3.inner_text("#profileName"), "new code signs in")

    # ---------------- Teacher A: moved on + roll-over guide ----------------
    A.click("[data-close]"); A.click("#refreshBtn"); A.wait_for_timeout(800)
    A.click("#tileStudents"); A.wait_for_selector("#stChips")
    A.click("[data-cls='__moved']"); A.wait_for_timeout(1200)
    tx = A.inner_text("#stBody")
    ok("Sam Nguyen" in tx and "Tom Ray" in tx and "Bob Brown" in tx, "moved on lists Sam + Tom: " + tx[:200])
    A.screenshot(path=f"{SHOTS}/13-moved.png")
    A.click("[data-cls='']"); A.wait_for_timeout(200)
    ok("moved on" in A.inner_text("#stBody"), "Sam's old results row says moved on")
    A.click("[data-close]"); A.click("#rollGo"); A.wait_for_selector("#roNew")
    A.screenshot(path=f"{SHOTS}/14-rollover.png")
    A.fill("#roNew", "8ma1\n8ma2"); A.click("#roAdd"); A.wait_for_timeout(1200)
    s = store()
    ok(s.get("classes/AAA1__8MA1", {}).get("year") in (2026, 2027) and "classes/AAA1__8MA2" in s, "roll-over adds classes")
    ok("8MA1" in A.inner_text(".modal-body"), "new classes listed as done")
    # archive from the guide, then undo
    A.click("[data-roarch='7MA2']"); A.click("input[name=arAct][value=remove]"); A.click("#arGo"); A.wait_for_selector("#arUndo")
    s = store()
    ok(s["students/S2AAAA"]["active"] is False and s["students/S6AAAA"]["active"] is True, "remove archives the class's students only")
    A.screenshot(path=f"{SHOTS}/14b-rollover-after-archive.png")
    A.click("#arUndo"); A.wait_for_timeout(1500)
    s = store()
    ok(s.get("classes/AAA1__7MA2", {}).get("active") is True and s["students/S2AAAA"]["active"] is True and s["students/S2AAAA"]["className"] == "7MA2", "undo archive restores class + students")

    # ---------------- Phone width ----------------
    P = page_of(ctxA, 390, 844); P.goto(BASE + "/portal/teacher/"); P.wait_for_selector("#dashView:not(.hidden)", timeout=15000)
    P.click("#tileBringIn"); P.wait_for_selector("#biCodes")
    sw = P.evaluate("document.documentElement.scrollWidth")
    ok(sw <= 392, "no sideways scroll at 390: %s" % sw)
    P.screenshot(path=f"{SHOTS}/15-phone-bringin.png")
    P.click("[data-close]"); P.click("#rollGo"); P.wait_for_selector("#roNew")
    ok(P.evaluate("document.documentElement.scrollWidth") <= 392, "rollover fits 390")
    P.screenshot(path=f"{SHOTS}/16-phone-rollover.png")
    SP = page_of(ctxS, 390, 844); SP.goto(BASE + "/portal/student/"); SP.wait_for_function("!document.getElementById('loginBtn').disabled")
    SP.fill("#codeInput", "S6AAAA"); SP.click("#loginBtn"); SP.wait_for_selector("#joinOpen"); SP.click("#joinOpen")
    ok(SP.evaluate("document.documentElement.scrollWidth") <= 392, "student join fits 390")
    SP.screenshot(path=f"{SHOTS}/17-phone-join.png")

    br.close()

real = [e for e in errors if "favicon" not in e and "404" not in e and "Failed to load resource" not in e]
ok(not real, "page errors: " + "\n".join(real[:8]))
print(f"{passed} passed, {failed} failed")
sys.exit(1 if failed else 0)
