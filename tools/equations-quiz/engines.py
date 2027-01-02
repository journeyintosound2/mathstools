"""The engines of the teaching tools behind the Stage 4 Equations family, cut from their tool-shell sources (used by build.py).

ENG.it = Is It True? · ENG.kl = Keep It Level · ENG.we = What's the Equation? · ENG.tw = Two Ways Back

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. The colours of the
1 and −1 tiles are the teacher's choice in the tools (tilecol.js, kept on that computer): a quiz on the same computer uses them too, and
only reads them. A fix in a tool or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
EQ = ["E_", "Q_E", "valE", "letE", "linE", "solE", "exH", "eqH", "exH0", "txE", "exK", "balS", "itS", "pileS", "styS", "TC", "BAGC", "bagSvg", "unitSvg", "atLev", "until"]
SV = ["mkL", "mvL", "bestMv", "nMv", "optM", "wrongL", "solX", "sT", "lT", "lE", "lH", "sdT", "nT", "nH", "nB", "vS", "flat", "cT", "mvT", "mvH", "frV", "nrm", "solved", "eq0", "tileS"]
EQ1 = ["E_", "Q_E", "valE", "letE", "linE", "solE", "exH", "eqH", "exH0", "txE", "exK", "atLev", "until"]
SV1 = [z for z in SV if z != "tileS"]
WE = ["CTX", "CIDS", "OWN2", "EQF", "ONE4", "TWO4", "getS", "wrongE", "wrongBars", "barSt", "blank", "barWhy", "miniB", "trayOf", "judge", "bldGeo", "sbPc", "sbSm", "capS", "bdBar", "rowsL", "BR", "barX", "FO", "FIDS", "fxt", "uV", "mkF", "FT4", "K4", "mk4K", "mk2", "mkPair", "mkSt", "PAIR", "pathB", "mH", "LT", "AN", "short", "chkW", "revQ", "e4", "xOf", "lettH", "wN2", "rawS", "okZ", "eq0", "plain0", "vH", "mkS", "figS"]
TW = ["FO", "ST4", "solve4", "FIRST", "fix3", "mk1", "mk2", "mk3", "mk4", "H", "H0", "bothA", "rS", "rV", "isEx", "nS", "sqA", "n9", "numA", "or2", "sqS", "sqF", "rngR", "ansS", "atX", "sq", "zmS", "cpS", "miniC", "rowsH", "keysOf", "RAD", "FR", "atLev", "until", "TRI", "perf", "nonP", "sqs", "uOf", "pz", "xx", "txS", "capS", "rawS"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "it": ("is-it-true-questions.html", EQ + ["GAP", "SAME", "PACK", "WRD", "REV", "wEx", "tryN", "axb", "wkH", "mkMany", "linesOf", "lnH", "doMv"]),
  "kl": ("keep-it-level-questions.html", EQ + SV + ["mk1", "mk2", "mk3", "stL", "BL", "wrongV", "goodQ"]),
  "we": ("whats-the-equation-questions.html", EQ1 + SV1 + WE),
  "tw": ("two-ways-back-questions.html", TW),
})
TILE = "/*@INC relate/tilecol.js@*/"
READ = '  try { const v = JSON.parse(localStorage.getItem(TKEY) || "null"); if('
def one(key):
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    if key in ("we", "tw"):                              # no tiles in these two, and "your own" has no title of its own
        if t.count("\n  const OWN = { 1:") != 1: sys.exit(f"engines.py: {f}: “your own” has moved")
        t = t.replace('  $("workIn").addEventListener("click",', '  HOOK.on("click",')      # the page's own button for the calculator
        t = t.replace("  const SH = {}; const getS", "  const SH = {};\n  const getS")
        t = t.replace("\n  const OWN = { 1:", "\n  /* ---------------- your own ---------------- */\n  const OWN = { 1:")
    else:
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
def eq():
    """reading and writing expressions alone (relate/equ.js), for a page whose tools don't have it: ENG.eq"""
    u, b, q = (open(os.path.join(LE.REL, f), encoding="utf-8").read() for f in ("util.js", "bits.js", "equ.js"))
    e = u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")] + "\n" + q
    names = LE._names(e)
    for n in ("E_", "Q_E", "valE", "letE", "linE", "solE", "exH", "exH0", "eqH", "eqH0", "txE"):
        if n not in names: sys.exit(f"engines.py: equ.js has lost {n}")
    return "ENG.eq = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + ", ".join(sorted(names - {"S"})) + " };\n})();\n"

def engines(keys): return LE.bits() + "".join(eq() if k == "eq" else one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in LE.TOOLS}); open("/tmp/eeng.js", "w").write("const HOOK={$:()=>({}),hide:(k,s)=>s,scene:s=>s,on(){},redraw(){},tiles:()=>null};const ENG = {};\n" + engines(list(LE.TOOLS)) + "\nif(typeof module!=='undefined') module.exports={ENG};")
