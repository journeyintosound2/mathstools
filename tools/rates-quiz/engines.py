"""The engines this family is built on, cut from their tool-shell sources (used by build.py).

ENG.hc = How Is It Changing? (all five tabs)
ENG.sg, ENG.ol = the two tools of the Direct and Inverse Variation family (for the Mixed quiz): see tools/variation-quiz/engines.py

The cutting is the linear family's (tools/linear-quiz/engines.py). This file only says which names the questions need. A fix in a tool, or in
tools/relate, arrives the next time build.py runs.
"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("variation_engines", os.path.join(HERE, "..", "variation-quiz", "engines.py")); VE = importlib.util.module_from_spec(_s); _s.loader.exec_module(VE)
VE.LE.TOOLS["hc"] = ("how-is-it-changing.html", ["CON", "VAR", "TRIP", "INV", "DRAW", "EXPO", "smooth", "kindD", "difs", "NICE", "niceN", "miniGraph"])
data, bits, engines = VE.data, VE.bits, VE.engines
if __name__ == "__main__": print({k: len(VE.LE.one(k)) for k in VE.LE.TOOLS})
