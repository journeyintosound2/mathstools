"""The engines behind the Probability A family, cut from their tool-shell sources (used by build.py).

ENG.tw = Two Shots · ENG.dr = Does It Remember? · ENG.al = At Least One · ENG.sn = Stand-In

The cutting is the Fractions and Decimals family's (tools/fractions-quiz/engines.py), which is the linear family's; this file adds the
files of tools/chance to what can be included. A fix in a tool, in tools/chance or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, re, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("fraction_engines", os.path.join(HERE, "..", "fractions-quiz", "engines.py")); FE = importlib.util.module_from_spec(_s); _s.loader.exec_module(FE)
LE = FE.LE
CH = ["qx", "qp", "qn", "Qr", "cT", "cH", "cEq", "ofN", "ends10", "sRng", "luck", "tally", "figH", "look", "blockIn", "treeG", "coinH", "dieH", "spinH", "hoopH", "binH", "ringsH", "standT", "ballH", "stallH", "TARGET"]
LE.TOOLS.update({
  "tw": ("two-shots.html", CH + ["lcm", "HC", "facs", "partN", "pN", "an", "cmpQ", "fH", "mxH", "FN", "MN", "DN", "RN", "PCN", "nmT", "nmH", "decOf", "decT", "dotH"] + ["CX", "Q1", "Q2", "Q4", "KD", "mk1", "mk2", "mk3", "mk4", "WIN2"]),
  "dr": ("does-it-remember.html", CH + ["Q1", "Q2", "Q4", "CX2", "mk1", "mk2", "mk4", "cnt1", "bagOf", "bagF", "bagS", "counterH"]),
  "al": ("at-least-one.html", CH + ["Q1", "Q4", "Q5", "mk1", "mk4", "mk5", "whoLeft"]),
  "sn": ("stand-in.html", CH + ["DEV", "Q1", "Q2", "mk1", "mk2", "mk5", "PL", "atLeast", "binP"]),
})
_re_sub = re.sub
class _R:                                   # LE.one fills /*@INC relate/x@*/; here chance/x as well
    def __getattr__(self, k): return getattr(re, k)
    def sub(self, p, r, s, *a, **k): return _re_sub(p.replace("(relate/[\\w.]+)", "((?:relate|chance)/[\\w.]+)"), r, s, *a, **k)
LE.re = _R()
_one = FE.one
def one(key):
    """a tool's own class results (kept on that computer) are never read or written here"""
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read(); u = '  "use strict";\n'
    if key not in ("tw", "dr", "al", "sn"): return _one(key)
    t = re.sub(r"\bHOOK\b", "THK", t).replace("localStorage.", "NOMEM.").replace(u, u + "  const NOMEM = { getItem:() => null, setItem(){}, removeItem(){} };\n", 1); keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return LE.one(key)
        finally: LE.SRC = keep
def engines(keys): return LE.bits() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in ["tw", "dr", "al", "sn"]}); open("/tmp/peng.js", "w").write("const ENG = {};\n" + engines(["tw", "dr", "al", "sn"]))
