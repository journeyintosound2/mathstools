"""The engines behind the Length family, cut from their tool-shell sources (used by build.py).

ENG.qw = Is There a Quicker Way? · ENG.hf = How Far from the Middle? · ENG.ib = Is It Always 3 and a Bit? · ENG.ht = How Many Turns? ·
ENG.wf = What Fraction of the Way Round? · ENG.we = What Is on the Edge?

The cutting is the Probability B family's (tools/probability-b-quiz/engines.py), which has it from the linear family. A fix in a tool or in
tools/relate arrives the next time build.py runs. What a class has found (kept on that computer) is never read or written.
"""
import importlib.util, os, re, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("people_engines", os.path.join(HERE, "..", "probability-b-quiz", "engines.py")); BE = importlib.util.module_from_spec(_s); _s.loader.exec_module(BE)
LE = BE.LE; BE.FIX.clear()
ALL = ["atLev"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "qw": ("is-there-a-quicker-way.html", ALL),
  "hf": ("how-far-from-the-middle.html", ALL),
  "ib": ("is-it-always-3-and-a-bit.html", ALL),
  "ht": ("how-many-turns.html", ALL),
  "wf": ("what-fraction-of-the-way-round.html", ALL),
  "we": ("what-is-on-the-edge.html", ALL),
})
def one(key):
    """the family's cut, with two marks put in: where “your own” starts, and the page's own button for the calculator"""
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    t = t.replace('  $("workIn").addEventListener("click",', '  HOOKQ.on("click",')
    t = re.sub(r"\n  \{ const P = new URLSearchParams\(location\.search\), n = .*\n", "\n", t)      # old addresses are sent on by the page, not by its engine
    t = t.replace("S.shw === qKey", "true")                                                                    # a picture that a class asks for is there in the quiz's panel
    t, n = re.subn(r"\n  /\* with the calculator open on an iPad there isn['’]t room.*?\n  const setCalc0 = setCalc; let aside = false;\n  setCalc = function\(on\)\{\n.*?\n  \};?\n", "\n", t, flags=re.S)      # the tool's own calculator and its record: a quiz has its own
    if n != (key != "qw"): raise SystemExit(f"engines.py: {f}: the record that steps aside for the calculator has moved")
    if key == "we":                                                                                             # the studio on its own page is not in a quiz
        a = 'const STU = new URLSearchParams(location.search).get("studio") === "1";'
        if t.count(a) != 1: raise SystemExit("engines.py: what-is-on-the-edge.html: the studio's own page has moved")
        t = t.replace(a, "const STU = false;"); a, b = "  /* ---------------- the studio on the students’ own devices ---------------- */\n", "  function dynText(){"
        if t.count(a) != 1 or t.count(b) != 1: raise SystemExit("engines.py: what-is-on-the-edge.html: the studio on the students’ own devices has moved")
        t = t[:t.index(a)] + "  const qrBox = () => {};\n" + t[t.index(b):]
    m = re.search(r"\n  const (?:O3 = STORE \+ \":ours\", )?OWN = \{", t)
    if not m: raise SystemExit(f"engines.py: {f}: “your own” has moved")
    t = t[:m.start()] + "\n  /* ---------------- your own ---------------- */" + t[m.start():]; keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return BE.one(key).replace("HOOKQ.on(", "HOOK.on(")
        finally: LE.SRC = keep
def numbers():
    """the kit's numbers (whole, fractions, decimals: tools/relate/parts.js), for the boxes and the lines on a card"""
    u, b, p = (open(os.path.join(LE.REL, f), encoding="utf-8").read() for f in ("util.js", "bits.js", "parts.js"))
    e = u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")] + p
    api = ", ".join(n for n in "lcm HC facs partN pN an cmpQ fH mxH FN MN DN RN PCN nmT nmH decOf decT dotH N_".split())
    return "ENG.pt = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + api + " };\n})();\n"
def cut(t, b, what):
    if t.count(b) != 1: raise SystemExit(f"engines.py: {what} has moved")
    return t[:t.index(b)]
def shapes():
    """the shapes of the series, their edges in order and their exact lengths (tools/relate/edge.js, disc.js and joins.js), for every quiz and for paper"""
    rd = lambda f: open(os.path.join(LE.REL, f), encoding="utf-8").read()
    u, b = rd("util.js"), rd("bits.js")
    e = (u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")]
         + cut(rd("edge.js"), "  /* ---- frames ---- */\n", "relate/edge.js: its frames") + rd("edge.js")[rd("edge.js").index("  /* ---- unit squares ---- */\n"):] + "\n" + cut(rd("disc.js"), "  /* ---------------- drawing ---------------- */\n", "relate/disc.js: its drawing")
         + cut(rd("joins.js"), "  /* an ant from above,", "relate/joins.js: the ant"))
    api = ", ".join("SHN SHC SHP goodS perZ needZ anN cutZ bitsZ areaP cK cXY nbC openC perC oneC lessC okC sidesC edgesC onC arcP LN AC LNv ACv outE ptsE chL JN sdJ okJ bxJ nmV smV txV hyp".split())
    return "ENG.lk = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + api + " };\n})();\n"
def engines(keys): return LE.bits() + numbers() + shapes() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    import sys
    for k in LE.TOOLS:
        try: print(k, len(one(k)))
        except SystemExit as e: print(k, "STOP", e)
