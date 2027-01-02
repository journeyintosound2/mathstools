"""The engines of the teaching tools behind the Stage 4 Algebraic Techniques family, cut from their tool-shell sources (used by build.py).

ENG.wn = What Can n Be? · ENG.hw = How Would You Say It? · ENG.om = Does the Order Matter? · ENG.gw = Groups of What? ·
ENG.wg = What Goes Into Every Term? Factorising
ENG.al = the kit's own reading and writing of expressions, sentences and terms (relate/letters.js, words.js, terms.js, and the reading
in rows.js and takeout.js), with no board and no pictures

The cutting is the indices family's (tools/indices-quiz/engines.py), which is the linear family's. A fix in a tool or in tools/relate
arrives the next time build.py runs.
"""
import importlib.util, os, re, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("indices_engines", os.path.join(HERE, "..", "indices-quiz", "engines.py")); IE = importlib.util.module_from_spec(_s); _s.loader.exec_module(IE)
LE = IE.LE
KIT = ["AX", "axT", "vA", "letA", "LET2", "makeQ"]
# the boards have the tools' own names since 2 January 2027; the stepped questions, which these are cut from, are <name>-questions.html
LE.TOOLS.clear()
LE.TOOLS.update({
  "wn": ("what-can-n-be-questions.html", KIT + ["ASN", "TWO", "MK", "FIT", "LNG", "ODD", "BK", "CLU", "SGN", "BOX", "THG"]),
  "hw": ("how-would-you-say-it-questions.html", KIT + ["STY", "TRK", "FS", "CMP", "readW", "exW", "sayW", "fillW", "PH"]),
  "om": ("does-the-order-matter-questions.html", KIT + ["PAIRS", "EZ", "WM", "NJ", "readT", "trV", "tmS", "colT", "poS", "gcdT", "mxE"]),
  "gw": ("groups-of-what-questions.html", KIT + ["WM", "SR", "readB", "exB", "br1"]),
  "wg": ("what-goes-into-every-term-questions.html", KIT + ["MO", "IS", "MK", "RC", "RD", "R3", "TI", "TM", "T3", "CHQ", "WR", "fzE", "doneF", "dvE", "hcT", "tlT"]),
})
def one(key):
    """as the indices family does it. In these tools the steps of a typed question sit in the middle, under a heading that looks like the end: it gets another name first"""
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read(); keep = LE.SRC
    t = re.sub(r"^  /\* -+ your own -+ \*/$", "  /* the steps of a typed question */", t, flags=re.M)
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return IE.one(key)
        finally: LE.SRC = keep
def al():
    rd = lambda f: open(os.path.join(LE.REL, f), encoding="utf-8").read()
    def cut(t, at):
        if t.count(at) != 1: sys.exit(f"engines.py: the kit has moved: {at.strip()!r}")
        return t[:t.index(at)]
    u, b = rd("util.js"), rd("bits.js")
    e = u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")] + "\n  const up1 = z => z.charAt(0).toUpperCase() + z.slice(1);\n" + cut(rd("letters.js"), "  /* ---------------- on the board ---------------- */") + "\n" + cut(rd("words.js"), "  /*PICS*/") + "\n" + cut(rd("terms.js"), "  /* ---------------- lines under a picture ---------------- */") + "\n" + cut(rd("rows.js"), "  function rwL(Z, b, L, u){") + "\n" + cut(rd("takeout.js"), "  const tileC = s =>")
    names = LE._names(e)
    for n in ["AX", "axT", "vA", "letA", "chkA", "tidyA", "AT", "LET2", "axH0", "putA", "upW", "htW", "fillW", "phW", "readW", "exW", "fuW", "evW", "sayW", "readT", "trV", "tmN", "tmM", "tmD", "tmS", "tmK", "colT", "poS", "gcdT", "readB", "exB", "pfN", "tlT", "hcT", "dvE", "fzE", "doneF"]:
        if n not in names: sys.exit(f"engines.py: the kit has lost {n!r}")
    return "ENG.al = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return {\n" + ",\n".join(f"    get {n}(){{ return {n}; }}" for n in sorted(names - {"S"})) + " };\n})();\n"

def engines(keys): return LE.bits() + "".join(IE.eq() if k == "eq" else al() if k == "al" else one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in LE.TOOLS}, len(al()))
    if len(sys.argv) > 1: open(sys.argv[1], "w", encoding="utf-8").write("const HOOK = { $:() => null, hide:(k, s) => s, scene:s => s, on:() => {}, redraw:() => {} }, ENG = {};\n" + engines(["eq", "al", "wn", "hw", "om", "gw", "wg"]) + "\nmodule.exports = ENG;")
