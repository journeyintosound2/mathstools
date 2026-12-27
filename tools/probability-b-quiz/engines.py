"""The engines behind the Probability B family, cut from their tool-shell sources (used by build.py).

ENG.vd = Venn Diagrams: Guess My Rules · ENG.sp = Same People, Two Pictures · ENG.to = This, That or Both? · ENG.wi = Who Is It? · ENG.sw = Says Who?

The cutting is the Probability A family's (tools/probability-a-quiz/engines.py), which has it from the linear family. A fix in a tool, in
tools/chance or in tools/relate arrives the next time build.py runs. A class's own counts (kept on that computer) are never read or written.
"""
import importlib.util, os, re, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
_s = importlib.util.spec_from_file_location("chance_engines", os.path.join(HERE, "..", "probability-a-quiz", "engines.py")); PE = importlib.util.module_from_spec(_s); _s.loader.exec_module(PE)
LE = PE.LE
CH = ["qx", "qp", "qn", "cT", "cH", "lcm", "HC", "facs", "partN", "pN", "an", "cmpQ", "fH", "mxH", "FN", "MN", "DN", "RN", "PCN", "nmT", "nmH", "decOf", "decT", "dotH"]
SV = CH + ["figH", "PR", "FAIR", "HANDS_UP", "isF", "sayG", "ASK", "GRP", "crowdR", "mkC", "uw", "lcF", "manH"]
AO = SV + ["SNT", "sntG", "sayN", "RULE", "SETN", "RL", "grB", "diffG", "callT", "hiH", "manT", "tickH"]
LE.TOOLS.clear()
LE.TOOLS.update({
  "vd": ("venn-diagrams.html", CH + ["TOPICS", "THING", "RU", "IT", "itN", "nameIt", "deckOf", "DOM", "codeOf", "relOf", "whyR", "cdH", "divs", "svgC", "Q2", "Q3", "Q4", "canFill"]),
  "sp": ("same-people-two-pictures.html", SV),
  "to": ("this-that-or-both.html", AO),
  "wi": ("who-is-it.html", AO + ["giv", "hiGH"]),
  "sw": ("says-who.html", AO + ["giv", "DECK", "deckOf", "clmOf"]),
})
# a question here has one sentence, so its model doesn’t say which of two is bigger
FIX = { "wi": [('tipNow:() => told("two") ? `${ok === "c" ? "The same." : ok === "a" ? "The first is bigger." : "The second is bigger."}${verdict("call", W, ok)}` : "Now somebody else is still in."', 'tipNow:() => "Now somebody else is still in."')] }
def one(key):
    f = LE.TOOLS[key][0]; t = open(os.path.join(LE.SRC, f), encoding="utf-8").read(); u = '  "use strict";\n'
    t = re.sub(r"\bHOOK\b", "THK", t).replace("localStorage.", "NOMEM.").replace(u, u + "  const NOMEM = { getItem:() => null, setItem(){}, removeItem(){} };\n", 1); keep = LE.SRC
    for a, b in FIX.get(key, []):
        if t.count(a) != 1: raise SystemExit(f"engines.py: {f} has changed: expected one of {a[:80]!r}")
        t = t.replace(a, b)
    with tempfile.TemporaryDirectory() as d:
        open(os.path.join(d, f), "w", encoding="utf-8").write(t); LE.SRC = d
        try: return LE.one(key)
        finally: LE.SRC = keep
def engines(keys): return LE.bits() + "".join(one(k) for k in keys)

if __name__ == "__main__":
    print({k: len(one(k)) for k in ["vd", "sp", "to", "wi", "sw"]})
