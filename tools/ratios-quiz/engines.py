"""The engines of the teaching tools behind the Ratios and Rates family, cut from their tool-shell sources (used by build.py).

ENG.hm = How Many Times as Much? · ENG.wb = What Is One Box Worth? · ENG.cy = Can You Stack Them? · ENG.iw = Is It Worth It?

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. A fix in a tool or
in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
LE.TOOLS.clear()
LE.TOOLS.update({
  "hm": ("how-many-times-as-much.html", ["atLev", "C1", "C1U", "C1T", "C2", "C3", "AS", "S4", "simR", "eqR", "RT", "mxH", "uW", "hcfL", "amT", "amH", "CB", "UN"]),
  "wb": ("stacked-bar-ratio.html", ["atLev", "talk", "plL", "nP", "hiV", "sayP", "isP", "CP", "CG", "MX", "C5", "HD", "lenT", "boxAsk", "simR", "eqR", "RT", "aH", "aT"]),
  "cy": ("can-you-stack-them.html", ["atLev", "RC", "rS", "rTx", "rP", "A_", "AH", "unW", "sgU", "cntR", "okA", "renU", "smU", "T1", "TR", "MT", "TWO", "ODD", "N4", "ratioOf", "mk1", "mk2", "mk3", "mk4", "UN", "uW", "simR", "eqR", "RT", "hcfL", "CB", "amT", "amH", "vs", "money"]),
  "iw": ("is-it-worth-it.html", ["atLev", "RC", "rS", "rTx", "rP", "A_", "AH", "unW", "sgU", "cntR", "okA", "PR", "SAY", "PER", "WH", "CHN", "STO", "FEE", "V5", "nm5", "dOf", "hm", "hmH", "USES", "mk1", "mk2", "mk3", "mk4", "mk5", "UN", "uW", "simR", "eqR", "RT", "hcfL", "CB", "amT", "amH", "vs", "money", "sizeH"]),
})
def engines(keys): return LE.engines(keys)

if __name__ == "__main__":
    print({k: len(LE.one(k)) for k in LE.TOOLS})
