"""The engines of the three linear teaching tools, cut from their tool-shell sources and wrapped (used by build.py).

ENG.wt = Walk the Graph · ENG.ot = One Triangle, Three Questions · ENG.ss = Start and Step

Each source is put together from its own code and the shared kit in tools/relate (the /*@INC relate/x@*/ marks). The page's own
buttons, menus, saved settings and keys are left out (from the section "the working, the question card, the step text" of stage.js to
its end, and from "settings, and the start" of the tool). The board asks the quiz for its elements (HOOK.$), for words that would give
an answer away (HOOK.hide) and for changes to a picture (HOOK.scene). Nothing is said on top of the board: the picture has all of it.
"""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
SRC = os.path.join(ROOT, "tools", "tool-shell", "src")
REL = os.path.join(ROOT, "tools", "relate")

TOOLS = {
  "wt": ("walk-the-graph.html", ["RATES", "TRIPS", "GLASS", "BOLT", "CURVES", "CANT", "CAN", "taxOn", "taxRate", "walkFacts", "walkStory", "walkChoices", "partWords", "makeWalk", "makeTrip", "makePair", "makeFill", "makeRate", "makeCan", "tripFacts", "whenAt", "meetOf", "axOf", "glassFacts", "fillChoices", "rateFacts", "rateX", "rateY", "perOne", "miniGraph"]),
  "ot": ("one-triangle-three-questions.html", ["intFacts", "makeInt", "makeTwo", "makeRamp", "makeRoof", "makeMap", "makeWhich", "TWO", "TRIP", "WHICH", "rat", "ratH", "ratT", "FR", "RAD", "place"]),
  "ss": ("start-and-step.html", ["OPS", "hitsOf", "EVERY", "START", "LN", "UP", "eqH", "eqT", "readL", "sameL", "yOf", "crossOf", "perpOf", "makeLine", "makePick", "makeOn", "makeTable", "makePar", "makePerp", "makeKind", "makeEqn", "rat", "ratH", "ratT", "FR", "miniGraph"]),
}
ALWAYS = ["S", "G", "ST", "IDX", "REST", "HOLD", "COL", "buildSteps", "setChips", "sceneAt", "sceneRaw", "renderSprite", "renderBoard", "layoutBoard", "tipOf", "declutter", "derive", "makeQ", "okQ", "outcomeOf", "txW", "vs", "money", "r6", "NB", "LV"]

def _names(e):
    names = set(re.findall(r"^  (?:function|const|let)\s+([A-Za-z_$][\w$]*)", e, re.M))
    for m in re.finditer(r"^  (?:const|let) (.*)$", e, re.M):
        s, depth, start, parts, q = m.group(1), 0, 0, [], None
        k = 0
        while k < len(s):
            ch = s[k]
            if q:
                if ch == "\\": k += 2; continue
                if ch == q: q = None
            elif ch in "\"'`": q = ch
            elif ch in "([{": depth += 1
            elif ch in ")]}": depth -= 1
            elif ch == "," and depth == 0: parts.append(s[start:k]); start = k + 1
            elif ch == ";" and depth == 0: break
            k += 1
        parts.append(s[start:k])
        for part in parts[1:]:
            mm = re.match(r"\s*([A-Za-z_$][\w$]*)\s*=(?!=)", part)
            if mm: names.add(mm.group(1))
    return names

def one(key):
    fname, need = TOOLS[key]
    die = lambda m: sys.exit(f"engines.py: {fname}: {m}")
    t = open(os.path.join(SRC, fname), encoding="utf-8").read()
    a = t.index('  "use strict";\n'); a = t.index("\n", a) + 1
    b = t.index("  startStage({", a)
    e = t[a:b]
    end = "  /* ---------------- settings, and the start ---------------- */\n"
    if end in e: e = e[:e.index(end)]
    else:                                     # Walk the Graph: the wiring of its settings comes just before the start
        m = re.search(r"^  (?:TABS\.forEach\(t => wireSet|wireSet\()", e, re.M)
        if not m: die("the wiring of the settings has moved")
        e = e[:m.start()]
    m = re.search(r"^  (?:/\* -+ your own -+ \*/|const canOwn = )", e, re.M)     # "your own" is the last thing before the settings
    if not m: die("“your own” has moved")
    e = e[:m.start()]
    def inc(m):
        s = open(os.path.join(ROOT, "tools", m.group(1)), encoding="utf-8").read()
        if m.group(1) == "relate/stage.js":
            cut = "  /* ---------------- the working, the question card, the step text ---------------- */\n"
            if s.count(cut) != 1: sys.exit("engines.py: stage.js: the working section has moved")
            s = s[:s.index(cut)]
            i = s.index("  try { const sv = JSON.parse(localStorage"); j = s.index("  /* a later quiz masks answers through this")
            s = s[:i] + "  const save = () => {};\n  function setTab(t){ S.set.tab = t; }\n" + s[j:]
            for x, y in [
                ("  const HIDE = (k, s) => s;\n", "  const HIDE = (k, s) => HOOK.hide(k, s);\n"),
                ("    let r = REST.get(k); if(r) return r;\n    const e = G.e; G.e = 1; r = declutter(sceneRaw(k)); G.e = e; REST.set(k, r); return r;\n",
                 "    let r = REST.get(k); if(r) return r;\n    const e = G.e; G.e = 1; r = declutter(HOOK.scene(sceneRaw(k), k)); G.e = e; REST.set(k, r); return r;\n"),
                ("    G.e = e; const L = sceneRaw(k); G.e = 1;\n", "    G.e = e; const L = HOOK.scene(sceneRaw(k), k); G.e = 1;\n"),
                ("    if(liveOn() && k === S.step) return declutter(sceneRaw(k));\n", ""),
                ("    if(!S.q || !st || G.card) return out;\n", "    return out;\n"),
                ("    const r = { top:0, right:0, bot:0 }; if(G.card) return r;\n", "    return { top:0, right:0, bot:0 }; const r = {};\n"),
                ("    G.wide = W >= 600; G.cw = clamp(W * .3, 214, 340);\n", "    G.wide = false; G.cw = 0;\n"),
                ("G.u = clamp(Math.min(W / 46, H / 22), 11, 25) * fz;", "G.u = clamp(Math.min(W / 38, H / 22), 11.5, 25);"),
            ]:
                if s.count(x) != 1: sys.exit(f"engines.py: stage.js: expected one of {x.strip()[:80]!r}, found {s.count(x)}")
                s = s.replace(x, y)
            s += "  const stopLive = () => {}, draw = () => HOOK.redraw(), atRest = () => true, wake = () => {}; let qKey = 0;\n  const setChips = sp => { chips = chipsOf(sp); };\n  const dSeg = (p, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2, 0, 1) : 0; return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); };\n"
        return s.rstrip("\n") + "\n"
    e = re.sub(r"/\*@INC (relate/[\w.]+)@\*/", inc, e)
    if "@INC" in e: die("an include was not filled")
    x = "  const $ = id => document.getElementById(id);\n"
    if e.count(x) != 1: die("the first helper should be $")
    e = e.replace(x, "  const $ = id => HOOK.$(id);\n")
    for bad in ["localStorage", "location.", "MMTShell("]:
        if bad in e: die(f"the engine still uses {bad}")
    e = re.sub(r"\b(?:document|window)\.addEventListener\(", "HOOK.on(", e)
    names = _names(e)
    for n in ALWAYS + need:
        if n not in names: die(f"has lost {n!r}")
    api = ",\n".join(f"      get {n}(){{ return {n}; }}" for n in sorted(names))
    return f"ENG.{key} = (function(HOOK){{\n  \"use strict\";\n" + e.rstrip() + "\n  return {\n      reset(){ lastSvg = \"\"; REST.clear(); HOLD.clear(); },\n" + api + "\n  };\n})(HOOK);\n"

def bits():
    """the kit's small helpers alone (numbers, fractions, points), for every page"""
    u, b = (open(os.path.join(REL, f), encoding="utf-8").read() for f in ("util.js", "bits.js"))
    e = u.replace("  const $ = id => document.getElementById(id);\n", "") + "\n  const S = { set:{ form:\"frac\" } };\n" + b[:b.index("  const tile = (t, v, c)")]
    api = ", ".join(sorted(_names(e) - {"S"}))
    return "ENG.bits = (function(){\n  \"use strict\";\n" + e.rstrip() + "\n  return { " + api + " };\n})();\n"

def engines(keys): return bits() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    s = "const ENG = {};\n" + engines(["wt", "ot", "ss"]); print({k: len(one(k)) for k in TOOLS}); open("/tmp/eng.js", "w").write(s)
