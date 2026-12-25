"""The engines of the two logarithm tools this family is built on, cut from their tool-shell sources (used by build.py).

ENG.wp = What Power? · ENG.at = Add the Steps

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. This file only says
which tools, and which names the questions need from each. The Law Book (tools/relate/lawbook.js) belongs to the tool's page, so here it is a
stand-in. What a student types is read with the grapher's own reader (tools/grapher/src/1-maths.js, with logarithms on): it is here once, as
GRM. A fix in a tool, in tools/relate or in the grapher's maths arrives the next time build.py runs.
"""
import importlib.util, os, re, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
LOGS = ["Q", "toQ", "qv", "sameQ", "mulQ", "negQ", "Q1", "powQ", "rootQ", "exLog", "logV", "decOf", "EQ0", "tH", "PW0", "LG0", "PW", "LG", "eqPW", "eqLG", "bigW", "sfT", "FR", "RAD", "BANK", "atLev", "fullQ"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "wp": ("what-power.html", LOGS + ["SETS", "QB", "QP", "QW", "QN", "QX"]),
  "at": ("add-the-steps.html", LOGS + ["addQ", "divQ", "SC", "TH", "GR0", "QS", "QL", "QO", "QE", "QC"]),
})
_src = LE.SRC; _tmp = tempfile.mkdtemp()
for k, (f, _) in LE.TOOLS.items():
    t = open(os.path.join(_src, f), encoding="utf-8").read(); m = "/*@INC relate/lawbook.js@*/"
    if k == "at":
        if t.count(m) != 1: sys.exit("engines.py: add-the-steps.html: the Law Book has moved")
        t = t.replace(m, "  const LB = { reach(){}, open(){}, close(){}, isOpen:() => false };")
    open(os.path.join(_tmp, f), "w", encoding="utf-8").write(t)
LE.SRC = _tmp
def grm():
    s = open(os.path.join(HERE, "..", "grapher", "src", "1-maths.js"), encoding="utf-8").read()
    return "const GRM = (() => {\n" + s.rstrip() + "\n  GR.logs(true);\n  return GR;\n})();\n"
def engines(keys): return LE.bits() + grm() + "".join(LE.one(k) for k in keys)
if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS}); open("/tmp/eng.js", "w").write("const HOOK={$:()=>({}),hide:(k,s)=>s,scene:s=>s,on(){},redraw(){}};const ENG = {};\n" + engines(["wp", "at"]) + "\nif(typeof module!=='undefined') module.exports={ENG,GRM};")
