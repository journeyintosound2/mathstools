"""The engines of the teaching tools behind the Stage 4 Area family, cut from their tool-shell sources (used by build.py).

ENG.hb = How Big Is a Hectare? · ENG.wh = Which Height Goes with It? · ENG.hf = How Many Formulas Do You Need?
ENG.hd = How Do You See It? (composite shapes) · ENG.hm = How Much of the Circle? (sectors and joined shapes)
ENG.un = the kit's own units of area (the top of relate/units.js: names, sizes, changing units, the things to cover), with no board and no pictures

The cutting is the indices family's (tools/indices-quiz/engines.py), which is the linear family's. A fix in a tool or in tools/relate
arrives the next time build.py runs.
"""
import importlib.util, os, re, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("indices_engines", os.path.join(HERE, "..", "indices-quiz", "engines.py")); IE = importlib.util.module_from_spec(_s); _s.loader.exec_module(IE)
LE = IE.LE
LE.TOOLS.clear()
LE.TOOLS.update({
  "hb": ("how-big-is-a-hectare.html", ["UN", "nV", "cvA", "nAl", "nIn", "TH", "thA", "inU", "ART", "unS", "WR", "WU", "PUh", "RS"]),
  "wh": ("which-height-goes-with-it.html", ["areaP", "bsP", "hiP", "ftP", "rtP", "triB", "parB", "triS3", "parS", "bhS", "leS", "BANK", "MKQ"]),
  "hf": ("how-many-formulas.html", ["kiP", "zP", "zM", "kiS", "wiS", "BANK", "MKQ"]),
  "hd": ("how-do-you-see-it.html", ["smP", "sideP", "bbP", "chOK", "splitP", "inP", "onE", "fmP", "exSum", "aP", "candP", "snapC", "freeC", "fnL", "CS", "BANK", "MKQ", "elP"]),
  "hm": ("how-much-of-the-circle.html", ["onA", "secA", "arcL", "secP", "cellN", "BANK", "MKQ"]),
})
def one(key):
    """as the indices family does it. The hectare tool also looks at its own link (?stage=3): not here"""
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read(); keep = LE.SRC; x = 'new URLSearchParams(location.search).get("stage") === "3"'
    if key == "hb":
        if t.count(x) != 1: sys.exit(f"engines.py: {f}: its link has moved")
        t = t.replace(x, "false")
    if key == "hm":      # its “your own” starts with the examples: everything from there on is left out
        x = '\n  const EGS = { s:"6, 40"'
        if t.count(x) != 1: sys.exit(f"engines.py: {f}: “your own” has moved")
        t = t.replace(x, "\n  const OWN = {}, EGS = { s:\"6, 40\"")
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return IE.one(key)
        finally: LE.SRC = keep
def un():
    rd = lambda f: open(os.path.join(LE.REL, f), encoding="utf-8").read()
    u, b, t = rd("util.js"), rd("bits.js"), rd("units.js"); end = "  /* the thing as an object in the picture */\n"
    if t.count(end) != 1: sys.exit("engines.py: relate/units.js has moved")
    e = u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")] + "\n" + t[:t.index(end)]
    names = LE._names(e)
    for n in ["UN", "UL", "sdU", "nAl", "nIn", "cvA", "nV", "aT", "TH", "thA", "inU", "rdA"]:
        if n not in names: sys.exit(f"engines.py: units.js has lost {n!r}")
    return "ENG.un = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + ", ".join(sorted(names - {"S"})) + " };\n})();\n"

def engines(keys): return LE.bits() + "".join(IE.eq() if k == "eq" else un() if k == "un" else one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in LE.TOOLS}, len(un()))
