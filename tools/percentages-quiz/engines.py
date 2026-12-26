"""The engines behind the Percentages family, cut from their tool-shell sources (used by build.py).

ENG.pw = 100% of What? · and, for the Mixed quiz, the four of the Fractions and Decimals family (tools/fractions-quiz/engines.py):
ENG.wb = Which Is Bigger? · ENG.hm = How Many Fit? · ENG.mx = Adding and Subtracting Fractions · ENG.eo = Decimal Zoom Rounding

The cutting is that family's. A fix in a tool or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("fraction_engines", os.path.join(HERE, "..", "fractions-quiz", "engines.py")); FE = importlib.util.module_from_spec(_s); _s.loader.exec_module(FE)
FE.LE.TOOLS["pw"] = ("percent-of-what.html", FE.KIT + ["PT1", "MX1", "CT2", "CT3", "CP3", "CT4", "CT5", "GSTX", "CM2", "PC3", "TW3", "PL5", "PC5", "UN", "uW", "amH", "amT", "amX", "amL", "sameU", "pT", "pH", "pE", "pX", "mT", "planP", "blockOf", "spreadX", "howP", "tidy", "aN", "AN"])
engines = FE.engines

if __name__ == "__main__":
    print({k: len(FE.one(k)) for k in FE.LE.TOOLS})
