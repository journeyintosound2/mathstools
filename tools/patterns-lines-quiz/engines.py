"""The engines behind the Patterns and Lines family, cut from their tool-shell sources (used by build.py).

ENG.bt = What's Between? · ENG.fz = What Is Figure 0? · ENG.w3 = Where Is the 3? · ENG.rm = Is There Room for One More? · ENG.wf = Who's in Front?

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
  "bt": ("whats-between.html", ALL),
  "fz": ("what-is-figure-0.html", ALL + ["PATS", "BY", "mP", "bP", "cntP", "figP", "LINP"]),
  "w3": ("where-is-the-3.html", ALL + ["PATS", "REPS", "RNM", "lieD", "STO"]),
  "rm": ("room-for-one-more.html", ALL + ["DLS", "dlOf"]),
  "wf": ("whos-in-front.html", ALL + ["DEALS", "dealOf"]),
})
def one(key):
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    m = re.search(r"\n  const OWN = \{", t)
    if not m: raise SystemExit(f"engines.py: {f}: “your own” has moved")
    t = t[:m.start()] + "\n  /* ---------------- your own ---------------- */" + t[m.start():]; keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return BE.one(key)
        finally: LE.SRC = keep
def numbers():
    """the kit's numbers (whole, fractions, decimals: tools/relate/parts.js), for the boxes and the lines on a card"""
    u, b, p = (open(os.path.join(LE.REL, f), encoding="utf-8").read() for f in ("util.js", "bits.js", "parts.js"))
    e = u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")] + p
    api = ", ".join(n for n in "lcm HC facs partN pN an cmpQ fH mxH FN MN DN RN PCN nmT nmH decOf decT dotH N_".split())
    return "ENG.pt = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + api + " };\n})();\n"
def cut(t, a, b, what):
    i = t.find(a); j = t.find(b, i + 1)
    if i < 0 or j < 0 or t.count(a) != 1: raise SystemExit(f"engines.py: {what} has moved")
    return t[i:j]
def stories():
    """the patterns and how each one is built (What Is Figure 0?), the situations that are dots or a line (relate/dotline.js), and the pairs of deals (relate/deals.js): for every quiz and for paper.
    The page loads visual-patterns/patterns.js first."""
    rd = lambda f: open(os.path.join(LE.REL, f), encoding="utf-8").read()
    u, b, st, fg = rd("util.js"), rd("bits.js"), rd("stage.js"), rd("figures.js"); f0 = open(os.path.join(LE.SRC, "what-is-figure-0.html"), encoding="utf-8").read()
    mix = [l for l in st.split("\n") if re.match(r"  const (mixC|hex3|isHex)\b", l)]
    if not any("mixC" in l for l in mix): raise SystemExit("engines.py: stage.js: the mixing of two colours has moved")
    e = (u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")] + "\n".join(mix) + "\n"
         + cut(fg, "  const VPL = window.MMT_VP", "  /* figures in a row, standing on one line.", "relate/figures.js: a figure")
         + cut(f0, "  const WD = {", "  /* =====================================================================\n     THE QUESTIONS", "what-is-figure-0.html: how each pattern is built")
         + rd("deals.js") + rd("dotline.js"))
    api = ", ".join("PATS cntP figP figG GRP grpC WD LINP BY nounP mP bP sayP DEALS dealOf low1 dM dXw dYw DLS dlOf dlX dlY dlN dlRow dNm".split())
    return "ENG.st = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + api + " };\n})();\n"
# a quiz leaves some steps out, so a picture may ask about a step that isn't there
def safe(k, t):
    if k != "fz": return t
    for a in ["ST[IDX.four].ask", "ST[IDX[id]].ask"]:
        if t.count(a) != 1: raise SystemExit(f"engines.py: what-is-figure-0.html: {a} has moved ({t.count(a)})")
        t = t.replace(a, "(" + a[:-4] + " || {}).ask")
    return t
def engines(keys): return LE.bits() + numbers() + stories() + "".join(safe(k, one(k)) for k in keys)

if __name__ == "__main__":
    print("stories", len(stories()))
    for k in LE.TOOLS:
        try: print(k, len(one(k)))
        except SystemExit as e: print(k, "STOP", e)
