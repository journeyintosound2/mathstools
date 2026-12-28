  /* ================= relate/tilecol.js: the colours of the 1 and −1 tiles, chosen by the teacher (28 December 2026) =================
     After stage.js. One choice for this computer, kept under its own key, so that every tool with tiles agrees. Blue and orange to start with.
       TCOL[name] = { f the tile, c its edge, t its number } · TC.p, TC.n the colours now · BAGC() the bag’s colours: purple, or canvas when a tile is purple
       tileOf(v) the colours of a sign · wireTile(id, "p" or "n", other)  a list in the settings, and onTiles() if the tool has one, when a colour changes. The two are never the same: choosing the other one’s colour swaps them. other: is the other list on this page? */
  const TCOL = { red:{ f:"#fca5a5", c:"#b91c1c", t:"#450a0a" }, yellow:{ f:"#fde047", c:"#a16207", t:"#422006" }, blue:{ f:"#93c5fd", c:"#1d4ed8", t:"#172554" }, green:{ f:"#86efac", c:"#15803d", t:"#052e16" }, orange:{ f:"#fdba74", c:"#c2410c", t:"#431407" }, purple:{ f:"#c4b5fd", c:"#6d28d9", t:"#2e1065" }, black:{ f:"#0f172a", c:"#0f172a", t:"#ffffff" }, white:{ f:"#ffffff", c:"#334155", t:"#0f172a" } };
  const TKEY = "mmt.tileColours.v1", TNAME = { p:"blue", n:"orange" }, TC = {};
  try { const v = JSON.parse(localStorage.getItem(TKEY) || "null"); if(v && TCOL[v.p] && TCOL[v.n] && v.p !== v.n) Object.assign(TNAME, { p:v.p, n:v.n }); } catch(e){}
  const tcNow = () => { TC.p = TCOL[TNAME.p]; TC.n = TCOL[TNAME.n]; }; tcNow();
  /* the same colours where a sign has a colour of its own (arrows, tiles and numbers in the Integers tools): c the line and the words, f a tile, t its number, s the pale box behind a number */
  const TSOFT = { red:"#fee2e2", yellow:"#fef08a", blue:"#dbeafe", green:"#dcfce7", orange:"#ffedd5", purple:"#ede9fe", black:"#0f172a", white:"#ffffff" }, tileOf = v => { const n = TNAME[v < 0 ? "n" : "p"]; return { c:TCOL[n].c, f:TSOFT[n], t:n === "black" ? "#ffffff" : TCOL[n].c, s:n === "black" ? "#e2e8f0" : n === "white" ? "#f1f5f9" : TSOFT[n] }; };
  const BAGC = () => TNAME.p === "purple" || TNAME.n === "purple" ? { f:"#f5f5f4", c:"#57534e", d:"#d6d3d1", t:"#6d28d9" } : { f:"#ede9fe", c:"#6d28d9", d:"#c4b5fd", t:"#5b21b6" };
  function wireTile(id, k, other){
    const el = $(id); el.innerHTML = Object.keys(TCOL).map(n => `<option value="${n}">${cap(n)}</option>`).join(""); el.value = TNAME[k];
    el.addEventListener("change", () => { const j = k === "p" ? "n" : "p"; if(TNAME[j] === el.value) TNAME[j] = TNAME[k]; TNAME[k] = el.value; tcNow(); try { localStorage.setItem(TKEY, JSON.stringify(TNAME)); } catch(e){} if(other && $(other)) $(other).value = TNAME[j]; if(typeof onTiles === "function") onTiles(); REST.clear(); if(S.q) rework(); });
  }
