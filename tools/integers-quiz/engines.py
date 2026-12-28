"""The engines of the four teaching tools behind the Integers family, cut from their tool-shell sources (used by build.py).

ENG.hf = How Far, Which Way? · ENG.wm = What Is the Minus Doing? · ENG.wp = Why Is It Positive? · ENG.wd = Where Do the Brackets Go?

The cutting is the linear family's (tools/linear-quiz/engines.py): the same shared kit, the same marks in the sources. brk.js (a row of
integers with its brackets, exactly) is read on its own as well: every page needs it to work out and to read a row that is typed.
A fix in a tool or in tools/relate arrives the next time build.py runs.
"""
import importlib.util, os, re, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("linear_engines", os.path.join(HERE, "..", "linear-quiz", "engines.py")); LE = importlib.util.module_from_spec(_s); _s.loader.exec_module(LE)
LE.TOOLS.clear()
LE.TOOLS.update({
  "hf": ("how-far-which-way.html", ["atLev"]),
  "wm": ("what-is-the-minus-doing.html", ["atLev"]),
  "wp": ("why-is-it-positive.html", ["atLev"]),
  "wd": ("where-do-the-brackets-go.html", ["atLev", "bkV", "bkH", "bkT", "bkRead", "bkSame", "bkPlaces", "bkOn", "bkNeed", "keysOf"]),
})
ST3 = '  const ST3 = new URLSearchParams(location.search).get("stage") === "3";\n'      # the page's own link setting
KEYZ = re.compile(r'  document\.addEventListener\("keydown", e => \{ if\(\(e\.key === "z".*\n')      # Z changes the pictures on the board: not in a quiz
TILE = re.compile(r'/\*@INC relate/tilecol\.js@\*/\n\n'); WIRE = re.compile(r'  /\* the words on the cards take the colours.*?onTiles\(\);\n', re.S)
PUT = ' $("boardWrap").appendChild(sw);'      # nor is there a switch for them
BOX = re.compile(r'^  \$\("bOv"\)\.addEventListener\(.*\n', re.M)      # a box on the board to type a row in: the quizzes have their own
def one(key):
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read()
    if key == "hf":
        if t.count(ST3) != 1: sys.exit(f"engines.py: {f}: ST3 has moved")
        t = t.replace(ST3, "  const ST3 = false;\n")
    elif key in ("wm", "wp"):
        t, n = KEYZ.subn("", t)
        if n != 1: sys.exit(f"engines.py: {f}: the Z key has moved")
        if t.count(PUT) != 1: sys.exit(f"engines.py: {f}: the switch for the pictures has moved")
        t = t.replace(PUT, "")
        for z in (TILE, WIRE):      # the quizzes keep blue and orange: the choice of colours is the teacher's, on the teacher's computer
            t, n = z.subn("", t)
            if n != 1: sys.exit(f"engines.py: {f}: the colours of the tiles have moved")
    else:
        t, n = BOX.subn("", t)
        if n != 3: sys.exit(f"engines.py: {f}: the box for a row on the board has moved")
    keep = LE.SRC
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return LE.one(key)
        finally: LE.SRC = keep

def rows_():
    """brk.js without its pictures: a row of numbers and signs with its brackets, for every page"""
    r = lambda f: open(os.path.join(LE.REL, f), encoding="utf-8").read()
    b = r("bits.js"); e = r("util.js").replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")]
    e += '\n  const absI = Math.abs, IN = v => `<span class="nw">${vs(v)}</span>`;\n'
    k = r("brk.js"); z = "  /* ---------------- the picture: the row, and the joins under it"
    if k.count(z) != 1: sys.exit("engines.py: brk.js: the picture has moved")
    e += k[:k.index(z)]
    api = ["BK", "bkDo", "bkNum", "bkEq", "bkTree", "bkJoins", "bkV", "bkRows", "bkSame", "bkNeed", "bkOn", "bkX", "bkPlaces", "bkVT", "bkVH", "bkTok", "bkT", "bkH", "bkTuck", "bkRead"]
    miss = [n for n in api if n not in LE._names(e)]
    if miss: sys.exit(f"engines.py: brk.js has lost {miss}")
    return "ENG.bk = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + ", ".join(api) + " };\n})();\n"
def engines(keys): return LE.bits() + rows_() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in LE.TOOLS}); open("/tmp/ieng.js", "w").write("const HOOK={$:()=>({}),hide:(k,s)=>s,scene:s=>s,on(){},redraw(){}};const ENG = {};\n" + engines(list(LE.TOOLS)) + "\nif(typeof module!=='undefined') module.exports={ENG};")
