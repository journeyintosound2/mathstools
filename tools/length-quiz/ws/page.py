# the new sections of the two worksheet creators that were here already: a bank for each, put between marks in the page (run by build.py)
PBQ, CHQ = T_("probability-b-quiz"), T_("chance-quiz")
_c = open(os.path.join(CHQ, "ws", "page.py"), encoding="utf-8").read(); _cut = 'T = "/interactive-tools/'
if _c.count(_cut) != 1: sys.exit("ws/page.py: tools/chance-quiz/ws/page.py has changed")
exec(compile(_c[:_c.index(_cut)], "tools/chance-quiz/ws/page.py", "exec"))          # what every bank begins with, the fractions family's card with chance's changes, and every paper's style
FRC = re.sub(r"\bnmH\(", "nmHR(", re.sub(r"\bnmT\(z\)", "nmTR(z)", FRC))
for a, b in [(".test(s.tpl) ? w + t : t + w;", ".test(s.tpl) ? w + t : w + t;"),
             ("(s.L ? s.L.map(z => z.k === \"t\" ? z.t : nmTR(z)).join()", "(s.L ? s.L.map(nmTR).sort().join()"),
             ("const tplP = (s0, key) => { if(s0.over) return ovP(s0, key);", 'const tplP = (s0, key) => { if(s0.over) return ovP(s0, key); if(s0.tpl.includes("|")) return s0.tpl.split("|").map(t => tplP(Object.assign({}, s0, { tpl:t }), key)).join("");'),
             ("wls(f.n != null ? f.n :", 'wls(f.n != null ? f.n :'),
             ('/[?:=]$/.test(lab)', '/[?:=…]$/.test(lab)'), ('TICKS(lab + (/[?:]$/.test(lab)', 'TICKS(lab + (/[?:…]$/.test(lab)'), ('RING(lab + (/[?:]$/.test(lab)', 'RING(lab + (/[?:…]$/.test(lab)')]:
    if FRC.count(a) != 1: sys.exit(f"ws/page.py: the fractions family's paper has changed: {a!r} × {FRC.count(a)}")
    FRC = FRC.replace(a, b)
FRC, PRB_, FCOM = (re.sub(r"\bPARTS\b", "PARTSW", re.sub(r"\bexQ\b", "exQR", t)) for t in (FRC, PRB_, FCOM))          # p4_len.js has an exQ of its own, and q_cp.js has its PARTS
def scoped(css):
    """the paper's style, for these cards only: nothing else on the two pages may change"""
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S); out = []
    def sel(s):
        s = s.strip()
        if ".exStrip" in s or ".exLine" in s or ".typeOpt" in s or ".quick" in s: return None
        m = re.match(r"^(\.page(?:\.[\w-]+)*|\.bw|\.isKey|\.d-[\w-]+)\s+(.*)$", s); pre, rest = (m.group(1) + " ", m.group(2)) if m else ("", s)
        rest = re.sub(r"^\.wsPg", ".qCard.wsPg", rest)
        return pre + (re.sub(r"^\.qCard", ".qCard.lnw", rest) if rest.startswith(".qCard") else ".qCard.lnw " + rest)
    def block(t):
        r = []
        for m in re.finditer(r"([^{}]+)\{([^{}]*)\}", t):
            L = [z for z in (sel(x) for x in re.split(r",(?![^(]*\))", m.group(1))) if z]
            if L: r.append(", ".join(L) + "{" + m.group(2) + "}")
        return "\n".join(r)
    i = 0
    while i < len(css):                                     # @media blocks keep their brackets
        j = css.find("@", i); r = css[i:j if j >= 0 else len(css)]; out.append(block(r))
        if j < 0: break
        k = css.index("{", j); d = 1; e = k + 1
        while d: d += {"{": 1, "}": -1}.get(css[e], 0); e += 1
        h = css[j:k].strip()
        if h.startswith("@media"): out.append(h + "{\n" + block(css[k + 1:e - 1]) + "\n}")
        i = e
    return "\n".join(x for x in out if x)
WS = {
  "pps": dict(page=os.path.join(ROOT, "tools", "worksheet-frame", "src", "perimeter-plane-shapes.html"), makers=["q_cm.js"], own="pps.js", title="Perimeter of Plane Shapes"),
  "cas": dict(page=os.path.join(ROOT, "worksheet-creators", "stage-4", "measurement-space", "circumference-of-a-circle.html"), makers=["q_cp.js", "q_ae.js", "q_mx.js"], own="cas.js", title="Circumference and Sectors"),
}
CSSW = "\n".join("    " + l for l in scoped(PCSS).split("\n"))
def between(t, a, b, x, name):
    if t.count(a) != 1 or t.count(b) != 1: sys.exit(f"ws/page.py: {name}: the marks {a} … {b} are not there once each")
    return t[:t.index(a) + len(a)] + "\n" + x + "\n" + t[t.index(b):]
for core, W in WS.items():
    mk_ = "".join(part(p) for p in ["pics.js", "c3_inputs.js", "c4_items.js", "p1_base.js", "p2_answers.js", "tapped", "p4_len.js"] + W["makers"])
    own = WCOM + FCOM + FRC + PRB_ + rd("ws", "lnw.js") + rd("ws", W["own"])
    own = own.replace('return `<div class="qCard ${q0.cc || ""}"', 'return `<div class="qCard lnw ${q0.cc || ""}"')
    assert own.count('"qCard lnw ') == 1
    body = ("  /* =====================================================================\n"
            f"     {W['title'].upper()}, THE NEW SECTIONS (built: do not edit between these marks)\n"
            "     Written by tools/length-quiz/build.py: the quizzes' pictures and question makers (paper needs no\n"
            "     engine), the families' shared paper (linear, functions, fractions and probability), then this\n"
            f"     family's ws/lnw.js and ws/{W['own']}. The older sections of this creator are not touched.\n"
            "     ===================================================================== */\n"
            "  const LNW = (() => {\n  const esc = s => String(s).replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\");\n"
            + WSPRE + SHR + HK + "const ENG = {};\n" + engines([]) + C2 + mk_ + own
            + "  return { TYPES, begin:o => { OPTS = o; }, fit:fitL };\n  })();").replace("/*@ENGINES@*/", "")
    top = lambda t, n: re.findall(rf"^{' ' * n}(?:function|const|let) ([A-Za-z_$][\w$]*)", t, re.M)
    names = top(mk_, 0) + top(own, 2); twice = sorted({n for n in names if names.count(n) > 1})
    if twice: sys.exit(f"ws/page.py: {core}: two things called {twice}")
    p = W["page"]; t = open(p, encoding="utf-8").read()
    t = between(t, "/*@LNW_CSS@*/", "/*@/LNW_CSS@*/", CSSW, core); t = between(t, "/*@LNW@*/", "/*@/LNW@*/", body, core)
    open(p, "w", encoding="utf-8").write(t); print("worksheet sections", core, len(body))
