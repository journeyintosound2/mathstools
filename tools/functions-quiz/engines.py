"""The engines of the three tools this family is built on, cut from their tool-shell sources (used by build.py).

ENG.io = One In, One Out · ENG.mg = Move the Graph · ENG.wd = Which Side?

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. This file only says
which tools, and which names the questions need from each. The three tools read rules with the grapher's own reader
(tools/grapher/src/1-maths.js): it is here once, as GRM. A fix in a tool, in tools/relate or in the grapher's maths arrives the next time
build.py runs.
"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
RULE = ["RU", "exH", "ruH", "ruSub", "fx", "fv", "nv", "EQ0", "ivH", "IV", "ALL", "NOT", "SETV", "ivKey", "FP", "WIDE"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "io": ("one-in-one-out.html", RULE + ["STORY", "VEND", "NUMR", "relOf", "wOf", "turnR", "GB", "gOf", "K2", "B3", "T3", "G3", "B4", "B5", "pieceDR", "HIRE", "ivT"]),
  "mg": ("move-the-graph.html", RULE + ["FL", "SH", "EQ1", "QS", "Q5", "gOf", "MV", "mvH", "mvRH", "mvMap", "mvFrom", "mvFn", "mvPcs", "mvSet", "mvIn", "mvEqual", "mvWord", "mvDoes", "mvName", "mvIs", "slips", "slipV", "slipW", "whyP", "twinOf", "winOf", "zigG", "miniM", "NAME"]),
  "wd": ("which-side.html", RULE + ["STO", "FOLK", "RIDE", "QP", "QD", "Q1", "QB", "QR", "Q2", "mk", "IQ", "YQ", "XQ", "SG", "SGS", "lhs", "isIn", "onQ", "allIn", "sameQ", "asY", "iqH", "edgeH", "ptSum", "workQ", "tstH", "cmpH", "readIq", "cutP", "onEdge", "twoOn", "goodP", "slipE", "oneH", "whyOff", "lineQ", "lattice", "miniP", "miniN"]),
})
def grm():
    s = open(os.path.join(HERE, "..", "grapher", "src", "1-maths.js"), encoding="utf-8").read()
    return "const GRM = (() => {\n" + s.rstrip() + "\n  return GR;\n})();\n"
def bits(): return LE.bits()
def engines(keys): return LE.bits() + grm() + "".join(LE.one(k) for k in keys)
if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS}); open("/tmp/eng.js", "w").write("const ENG = {};\n" + engines(["io", "mg", "wd"]))
