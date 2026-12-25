"""The engines of the three networks tools this family is built on, cut from their tool-shell sources (used by build.py).

ENG.oj = Only the Joins Matter · ENG.eb = Every Bridge Once · ENG.ut = Untangle It

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. This file only says
which tools, and which names the questions need from each. A fix in a tool or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
NET = ["NT", "LET", "degN", "oddN", "inc", "joined", "piecesN", "dropN", "walkN", "routeN", "bestN", "sameN", "permN", "ringP", "ringQ", "rndN", "layN", "okLay", "crossN", "fitP", "edgeP", "unlike", "dSegU", "atLev", "SPOTS", "midP", "alongP", "r2", "crossU", "nearL"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "oj": ("only-the-joins-matter.html", NET + ["SYS", "FITS", "LOOK", "MAPS", "mapN", "mapOnly", "fromD", "MK"]),
  "eb": ("every-bridge-once.html", NET + ["SH", "shN", "nameW", "vsW", "farE", "genW", "cutE", "MAPS", "mapN", "gapsN", "SW", "MU", "PCS"]),
  "ut": ("untangle-it.html", NET + ["isPlanar", "flatP", "fewP", "genPl", "tangP", "oneP", "xL", "onL", "facesD", "faceAt", "facePath", "spotF", "linesP", "SOL", "solP", "PZ", "HX", "DG", "ordB", "ordT", "PAINT", "OUTP"]),
})
# headings that only make sense in the tool's own story
WORDS = [('k ? "The question we kept" : "Eight bridges"', 'k ? "Make it a network" : "Eight bridges"')]
def engines(keys):
    t = LE.bits() + "".join(LE.one(k) for k in keys)
    if "eb" in keys:
        for a, b in WORDS:
            assert t.count(a) == 1, a
            t = t.replace(a, b)
    return t
if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS}); open("/tmp/neng.js", "w").write("const HOOK={$:()=>({}),hide:(k,s)=>s,scene:s=>s,on(){},redraw(){}};const ENG = {};\n" + engines(["oj", "eb", "ut"]) + "\nif(typeof module!=='undefined') module.exports={ENG};")
