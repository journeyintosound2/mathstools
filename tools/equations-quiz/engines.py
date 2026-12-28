"""The engines of the teaching tools behind the Stage 4 Equations family, cut from their tool-shell sources (used by build.py).

ENG.it = Is It True? · ENG.kl = Keep It Level

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. The colours of the
1 and −1 tiles are the teacher's choice in the tools (tilecol.js, kept on that computer): a quiz on the same computer uses them too, and
only reads them. A fix in a tool or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
EQ = ["E_", "Q_E", "valE", "letE", "linE", "solE", "exH", "eqH", "exH0", "txE", "exK", "balS", "itS", "pileS", "styS", "TC", "BAGC", "bagSvg", "unitSvg", "atLev", "until"]
SV = ["mkL", "mvL", "bestMv", "nMv", "optM", "wrongL", "solX", "sT", "lT", "lE", "lH", "sdT", "nT", "nH", "nB", "vS", "flat", "cT", "mvT", "mvH", "frV", "nrm", "solved", "eq0", "tileS"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "it": ("is-it-true.html", EQ + ["GAP", "SAME", "PACK", "WRD", "REV", "wEx", "tryN", "axb", "wkH", "mkMany", "linesOf", "lnH", "doMv"]),
  "kl": ("keep-it-level.html", EQ + SV + ["mk1", "mk2", "mk3", "stL", "BL", "wrongV", "goodQ"]),
})
TILE = "/*@INC relate/tilecol.js@*/"
READ = '  try { const v = JSON.parse(localStorage.getItem(TKEY) || "null"); if('
def one(key):
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    if t.count(TILE) != 1: sys.exit(f"engines.py: {f}: the colours of the tiles have moved")
    c = open(os.path.join(LE.REL, "tilecol.js"), encoding="utf-8").read(); w = "  function wireTile("
    if c.count(READ) != 1 or c.count(w) != 1: sys.exit("engines.py: tilecol.js has changed")
    c = c[:c.index(w)].replace(READ, '  try { const v = HOOK.tiles(); if(')
    t = t.replace(TILE, c.rstrip("\n"))
    keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return LE.one(key)
        finally: LE.SRC = keep
def engines(keys): return LE.bits() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in LE.TOOLS}); open("/tmp/eeng.js", "w").write("const HOOK={$:()=>({}),hide:(k,s)=>s,scene:s=>s,on(){},redraw(){},tiles:()=>null};const ENG = {};\n" + engines(list(LE.TOOLS)) + "\nif(typeof module!=='undefined') module.exports={ENG};")
