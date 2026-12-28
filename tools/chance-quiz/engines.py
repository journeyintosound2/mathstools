"""The engines behind the Chance Experiments family, cut from their tool-shell sources (used by build.py).

ENG.ai = Are You In? · ENG.wg = Which Bag? · ENG.ee = Everyone Else · ENG.ct = Count It or Try It?

The cutting is the Probability B family's (tools/probability-b-quiz/engines.py), which has it from the linear family. A fix in a tool, in
tools/chance or in tools/relate arrives the next time build.py runs. A class's own results (kept on that computer) are never read or written.
"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("people_engines", os.path.join(HERE, "..", "probability-b-quiz", "engines.py")); BE = importlib.util.module_from_spec(_s); _s.loader.exec_module(BE)
LE = BE.LE; BE.FIX.clear()
# a second name that starts on a line of its own is not found by the cutter
BE.FIX["ee"] = [("  }, OPL = {", "  };\n  const OPL = {")]
CH = BE.CH
S4 = CH + ["sRng", "seedR", "pkR", "shR", "low"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "ai": ("are-you-in.html", S4 + ["CL", "inC", "cnC", "slips", "lsT", "kidH", "KC", "toN", "TH4", "th4", "L1", "L2", "L3", "L4", "G1", "T2", "P2", "P3", "okR"]),
  "wg": ("which-bag.html", S4 + ["figH", "trap1", "pairs1", "ways2", "mk2", "mk3", "mk4", "comp3", "all3", "ts3", "kn3", "CX", "TB", "TK", "ty4", "min4", "goal3", "grid3", "ahead", "pmf"]),
  "ee": ("everyone-else.html", S4 + ["CL", "inC", "cnC", "slips", "slipR", "lsT", "kidH", "KC", "toN", "resC", "nvp", "nlb", "twoC", "whyC", "near1", "flt", "mk1", "mk2", "gen2", "OPP", "OPL", "valR", "makes", "hF", "chH", "chV", "CX2", "CF2", "TR2", "X4", "WD", "mk4", "ev4", "out4", "nm4", "PL2", "deck2", "G4"]),
  "ct": ("count-it-or-try-it.html", S4 + ["coinH", "dieH", "TRY", "IT", "BANK", "landH", "pmf", "shr", "LD", "DV", "RL3", "rlW", "P3", "best2", "winW", "mk1", "mk2", "mk3", "mk4", "topP", "tail2", "derive2", "derive3"]),
})
one = BE.one
def engines(keys): return LE.bits() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in ["ai", "wg", "ee", "ct"]})
