"""The engines of the three tools this family is built on, cut from their tool-shell sources (used by build.py).

ENG.am = Add or Multiply? · ENG.gs = Growing Steps · ENG.ob = Outbreak

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. This file only says
which tools, and which names the questions need from each. A fix in a tool, or in tools/relate, arrives the next time build.py runs.
"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
GROW = ["ADD", "MUL", "valG", "gT", "gH", "powH", "eqGH", "YG", "YN", "sg", "pctOf", "crossN", "fraOf", "miniGraph"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "am": ("add-or-multiply.html", GROW + ["OFFER", "makeOffer", "LISTS", "DBL", "steps", "mults", "typeOf", "makeList", "qv", "lad"]),
  "gs": ("growing-steps.html", GROW + ["QD", "valQ", "eqQH", "exQH", "subQ", "feat", "conW", "readQ", "mxT", "ptQ", "miniPar", "miniTurn", "BRK", "ARCS", "CABLES", "DROPS", "UPS", "DOWNS", "OVERS", "READS", "recQ", "tilesS"]),
  "ob": ("outbreak.html", GROW + ["STORY", "LINE", "FRONT", "ALL", "valW", "eqW", "fullDay", "ruleW", "nameW", "meetX", "meetBefore", "dblT", "toPop", "simT", "usualT", "townS", "townOf", "SAMPLE"]),
})
def bits(): return LE.bits()
def engines(keys): return LE.bits() + "".join(LE.one(k) for k in keys)
if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS}); open("/tmp/eng.js", "w").write("const ENG = {};\n" + engines(["am", "gs", "ob"]))
