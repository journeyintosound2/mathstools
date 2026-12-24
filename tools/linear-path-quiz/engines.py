"""The engines of the four tools this family is built on, cut from their tool-shell sources (used by build.py).

ENG.ot = One Triangle, Three Questions (its With formulas tab) · ENG.af = Any Point, Any Form · ENG.ir = Is It Really? · ENG.sf = Slide, Flip, Turn

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. This file only says
which tools, and which names the questions need from each. A fix in a tool, or in tools/relate, arrives the next time build.py runs.
"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
LINE = ["LN", "UP", "yOf", "sameL", "eqH", "subH", "crossOf", "toR", "sumH", "genOf", "lineOf", "genH", "pgH", "formH", "tidyRows", "toGenRows", "fromGenRows", "perpR", "thruL", "xIntOf", "mulR", "addR", "negR", "subR", "readAny", "eqR"]
SHAPE = ["gradP", "sameG", "perpG", "d2", "midP", "infer", "factsOf", "trueNames", "special", "fewest", "goodQ", "MEAS", "WHY", "SIDES", "INTS", "gOf", "lOf", "mOf"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "ot": ("one-triangle-three-questions.html", ["intFacts", "makeInt", "TRIP", "place", "rat", "ratH", "FR", "RAD"]),
  "af": ("any-point-any-form.html", LINE + ["PHOTO", "MIX", "makePt", "makeTwo", "makeGen", "makeTo", "makeCoats", "makeDraw", "makeSay", "makeFind", "makeK", "easyOf", "gridOf", "ptFor", "relOf", "wr", "fH", "FORMS", "gradL"]),
  "ir": ("is-it-really.html", LINE + SHAPE + ["makeQuad", "makeTri", "makeKra", "PLAN", "GOAL", "makePlans", "makeEnough", "ENOUGH", "EV", "make3", "thirds", "makeSq", "squaresOf", "makeLine", "makeKl", "PLACES", "makeAB", "bisOf", "makeNear", "makeKq", "mk", "lenH", "root", "workM"]),
  "sf": ("slide-flip-turn.html", SHAPE + ["SL", "FL", "TN", "moAt", "moInv", "MAT", "thenM", "mAt", "moOf", "sameM", "wayW", "pathW", "pathT", "turnW", "turnO", "moSay", "moRule", "symOf", "SHAPES", "symS", "foldLines", "GRAPHS", "onGr", "MV3", "M3N", "grPts", "flagOf", "ptsF", "mapF", "orient", "FO", "mkSlide", "mkTwo", "mkFlip", "mkTurn", "mkBack", "mkName", "mkOne", "mkBoth", "mkOrd", "FITS", "GRL", "SHL"]),
})
def bits(): return LE.bits()
def engines(keys): return LE.bits() + "".join(LE.one(k) for k in keys)
if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS}); open("/tmp/eng13.js", "w").write("const ENG = {};\n" + engines(["ot", "af", "ir", "sf"]))
