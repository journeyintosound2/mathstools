"""The engine of the tool this family is built on, cut from its tool-shell source (used by build.py).

ENG.sg = Same Graph, Different Story (its Variation tab)

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. This file only says
which tool, and which names the questions need. A fix in the tool, or in tools/relate, arrives the next time build.py runs.
"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
LE.TOOLS.clear()
LE.TOOLS.update({ "sg": ("same-graph-different-story.html", ["T4", "T4W", "T4N", "T4NL", "whichOf", "TMS", "KD", "q2", "miniGraph", "xsOf", "pl", "near", "rat", "ratH", "FR"]) })
def bits(): return LE.bits()
def engines(keys): return LE.bits() + "".join(LE.one(k) for k in keys)
if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS}); open("/tmp/engv.js", "w").write("const ENG = {};\n" + engines(["sg"]))
