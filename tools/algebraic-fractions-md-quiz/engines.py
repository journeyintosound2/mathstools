"""The engine of Where Did the x Go? Multiplying and Dividing Algebraic Fractions, cut from its tool-shell source (used by build.py).

ENG.wx = the tool · ENG.al and ENG.eq = the kit's own reading and writing of expressions, with no board (as the Stage 4 algebra family has them)

The cutting is the algebra family's (tools/algebra-quiz/engines.py), which is the indices family's, which is the linear family's.
A fix in the tool or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("algebra_engines", os.path.join(HERE, "..", "algebra-quiz", "engines.py")); AE = importlib.util.module_from_spec(_s); _s.loader.exec_module(AE)
LE = AE.LE
LE.TOOLS.clear()
LE.TOOLS.update({"wx": ("where-did-the-x-go.html", ["atLev", "makeQ", "fitQ", "mixR", "mixVal", "mixX", "stmOf", "trueAt", "valOf", "ansOf", "tH", "tS", "xs_", "XMIN", "XMAX", "FIRST", "P4", "STL", "rF", "rM", "rD", "rAdd", "rSub", "gcd", "lcm", "mxH", "derive"])})
engines = AE.engines

if __name__ == "__main__":
    print({k: len(AE.one(k)) for k in LE.TOOLS})
    if len(sys.argv) > 1: open(sys.argv[1], "w", encoding="utf-8").write("const HOOK = { $:() => null, hide:(k, s) => s, scene:s => s, on:() => {}, redraw:() => {} }, ENG = {};\n" + engines(["eq", "al", "wx"]) + "\nmodule.exports = ENG;")
