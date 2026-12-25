"""The engines of the three polynomial tools this family is built on, cut from their tool-shell sources (used by build.py).

ENG.an = Any Number for Ten · ENG.wl = What's Left Over? · ENG.cb = Cross, Touch, Bend

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. This file only says
which tools, and which names the questions need from each. The tools read what is typed with the grapher's own reader
(tools/grapher/src/1-maths.js): it is here once, as GRM. PG is the part of tools/relate/polygraph.js that needs no board (factored form,
zeroes, signs, small pictures): every page has it. A fix in a tool, in tools/relate or in the grapher's maths arrives the next time
build.py runs.
"""
import importlib.util, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
POLY = ["trimP", "degP", "cfAt", "valP", "linP", "mulP", "divP", "sameP", "terms", "powsOf", "nu", "cfT", "polT", "polH", "terB", "terH", "powH", "magT", "brH", "brS", "stay", "PX", "EX", "polyOf", "sumOf", "hasX", "numOf", "whyYes", "fixPi", "putParts", "wortH", "signHO", "nb", "nbp", "EQ0", "exH", "nv", "z0"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "an": ("any-number-for-ten.html", POLY + ["TEN", "QS", "QN", "QP", "QA", "QM", "BANK", "atLev"]),
  "wl": ("whats-left-over.html", POLY + ["zeroOf", "candOf", "wholeZ", "quadZ", "splitP", "ldH", "surdH", "QN", "QD", "QZ", "QF", "QE", "BANK", "atLev"]),
  "cb": ("cross-touch-bend.html", POLY + ["cOfF", "facH", "signRow", "turnsP", "realZ", "winP", "moveC", "skF", "skSay", "skMark", "fitR", "endS_", "QS", "QK", "QE", "QG", "QM", "BANK", "atLev", "fullQ"]),
})
def grm():
    s = open(os.path.join(HERE, "..", "grapher", "src", "1-maths.js"), encoding="utf-8").read()
    return "const GRM = (() => {\n" + s.rstrip() + "\n  return GR;\n})();\n"
def pg():
    """polygraph.js without its board: what a page can use before any engine is asked"""
    s = open(os.path.join(HERE, "..", "relate", "polygraph.js"), encoding="utf-8").read()
    a, b, c = "  const sideAt = a =>", "  /* ---------------- pictures ---------------- */\n", "  /* a small graph with no numbers."
    for m in (a, b, c):
        if s.count(m) != 1: sys.exit(f"engines.py: polygraph.js: {m.strip()[:50]!r} has moved")
    w0 = s.index("  function winP("); w1 = s.index("  const planeU =", w0)
    e = s[s.index(a):s.index(b)] + s[w0:w1] + s[s.index(c):]
    names = sorted(LE._names(e))
    need = ["z0", "isInt", "r6", "trimP", "mulP", "valP", "degP", "cfAt", "polH", "polT", "cfT", "terms", "MINUS", "PX", "EQ0", "COL", "nu", "clamp", "lerp", "stay"]
    return "const PG = (() => {\n  const { " + ", ".join(need) + " } = ENG[Object.keys(ENG).find(k => k !== \"bits\")];\n" + e.rstrip() + "\n  return { " + ", ".join(names) + " };\n})();\n"
def engines(keys): return LE.bits() + grm() + "".join(LE.one(k) for k in keys) + pg()
if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS}); open("/tmp/eng.js", "w").write("const HOOK={$:()=>({}),hide:(k,s)=>s,scene:s=>s,on(){},redraw(){}};const ENG = {};\n" + engines(["an", "wl", "cb"]) + "\nif(typeof module!=='undefined') module.exports={ENG,PG,GRM};")
