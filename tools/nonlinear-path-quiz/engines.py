"""The engines of the two tools this family is built on, cut from their tool-shell sources (used by build.py).

ENG.rs = Read It, Sketch It · ENG.df = Does It Fit?

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. This file only says
which tools, and which names the questions need from each. A fix in a tool, or in tools/relate, arrives the next time build.py runs.
"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
LINE = ["LN", "UP", "yOf", "sameL", "eqH", "crossOf", "toR", "mulR", "addR", "negR", "subR", "absR", "eqR", "readAny"]
PARA = ["PQ", "valP", "numP", "divR", "hxP", "vtP", "eqPar", "discP", "zerP", "surdH", "mulF", "FT", "zerF", "facP", "gpH", "fpH", "vpH", "brH", "subP", "subF", "ptR", "readP", "gpT", "fpT", "vpT"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "rs": ("read-it-sketch-it.html", LINE + PARA + ["PRODS", "TWINS", "USES", "pool", "fits", "makeP", "makeProd", "makeSketch", "makeCount", "makeForms"]),
  "df": ("does-it-fit.html", LINE + PARA + ["CIR", "POW", "HYP", "EXP", "PAR", "LIN", "valK", "fitsK", "sumK", "kindK", "KINDW", "cvH", "cvT", "genD", "cirOf", "genCH", "gridOn", "meetK", "readK", "runsK", "miniK", "niceR", "aboutR", "FAR", "FARS", "NEARP", "nearP", "THRU", "READ", "pool2", "HAND", "POWS", "SETS", "FEAT", "KQ", "pool5", "pick5", "KF", "featOf", "endOf", "ENDS"]),
})
def bits(): return LE.bits()
def engines(keys): return LE.bits() + "".join(LE.one(k) for k in keys)
if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS}); open("/tmp/eng16.js", "w").write("const ENG = {};\n" + engines(["rs", "df"]))
