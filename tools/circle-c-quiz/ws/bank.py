# the worksheet's bank (run by build.py, with its names): the teaching tool's engine, the Which Theorem? quiz's makers, then ws/proofs.js
_A = open(os.path.join(CA, "build.py"), encoding="utf-8").read()
_i = _A.index('WSPRE = """') + len('WSPRE = """'); WSPRE = _A[_i:_A.index('"""', _i)]
_C1 = ca("parts", "c1_head.js"); HIDEBLK = _C1[_C1.index("function hideFor"):_C1.index("const HOOK = ")]
WC2 = C2[C2.index("/* @WS@"):]
_d7 = rd("parts", "d7_model.js"); D7 = _d7[_d7.index("function ownSteps(it, small){"):_d7.index("function applyLit(){")] + _d7[_d7.index("/* a proof: before checking"):]
_d8 = rd("parts", "d8_own.js"); D8 = _d8[_d8.index("const freeL = "):_d8.index("OWN.build = {")]
COMMONW = ca("ws", "common.js")
for a, b in [
    ("readOpts:o => Object.assign(o, { space:document.getElementById(\"spaceSel\").value }),", "readOpts:o => { Object.assign(o, { space:document.getElementById(\"spaceSel\").value }); return c.readOpts ? c.readOpts(o) : o; },"),
    ('redraw:["spaceSel"],', 'redraw:["spaceSel"].concat(c.redraw || []),'),
    ('reset:() => { document.getElementById("spaceSel").value = "fade"; }', 'reset:() => { document.getElementById("spaceSel").value = "fade"; if(c.reset) c.reset(); }'),
]:
    assert COMMONW.count(a) == 1, a; COMMONW = COMMONW.replace(a, b)
_dr = ca("ws", "draw.js"); NTH = _dr[_dr.index("  const nth = "):]; NTH = NTH[:NTH.index("\n") + 1]
body = ("  /* =====================================================================\n"
    "     CIRCLE PROOFS — THE WORKSHEET'S BANK (built file: do not edit)\n"
    "     Written by tools/circle-c-quiz/build.py: the engine of Prove It in Circles: Circle Theorems, cut from its\n"
    "     tool-shell source (ENG.pic); the question makers of the two quizzes; then circle-a-quiz/ws/common.js and\n"
    "     ws/proofs.js. Change the tool's proofs or these files, then re-run build.py and\n"
    "     tools/worksheet-frame/rebuild.py . circle-proofs\n"
    "     ===================================================================== */\n"
    + HIDEBLK + "  const HOOK = { $:() => null, hide:hideFor, redraw:() => {} };\n" + "const ENG = {};\n" + "".join(ENGS.values()) + WSPRE + WC2 + ca("parts", "c3_inputs.js") + C4 + rd("parts", "d4_items.js")
    + rd("parts", "m_wt.js") + rd("parts", "m_pf.js") + D8 + D7 + COMMONW + NTH + rd("ws", "proofs.js"))
WSRC = os.path.join(ROOT, "tools", "worksheet-frame", "src")
open(os.path.join(WSRC, "_ccc_core.js"), "w", encoding="utf-8").write(body)
exec(compile(rd("ws", "page.py"), os.path.join(HERE, "ws", "page.py"), "exec"), dict(ROOT=ROOT, DQA=DQA, WSRC=WSRC, TOOLCSS=TOOLCSS, PCSS_A=ca("ws", "paper.css"), PCSS_B=rd("ws", "paper.css")))
