/* Houses for reading big numbers: three digits in each, hundreds, tens and ones, then say the house's name.
   HS.show(n, { houses:2|3, hto:true (labels), mark:{ h:house, d:digit }, ask:house whose name is hidden, digits:"typed so far", chunks:[40, 6, 0] (no zeros yet) }) */
var HS = (function(){
const NM = ["million", "thousand", "ones"], CL = ["m", "t", "o"];
function show(n, o){
  o = o || {}; const k = o.houses || 3, s = o.chunks ? o.chunks.map(x => (x ? String(x) : "").padStart(3, " ")).join("") : (o.digits !== undefined ? o.digits : String(n)).slice(-k * 3).padStart(k * 3, " ");
  let h = ""; for(let i = 0; i < k; i++){ const g = s.slice(i * 3, i * 3 + 3), j = i + 3 - k; h += `<div class="ho ${CL[j]}"><div class="dg">${[...g].map((c, d) => `<b class="${c === " " ? "e" : ""}${o.mark && o.mark.h === j && o.mark.d === d ? " mk" : ""}">${o.hto ? `<small>${"HTO"[d]}</small>` : ""}${c === " " ? "&nbsp;" : c}</b>`).join("")}</div><span>${o.ask === j ? "?" : o.names === false ? "&nbsp;" : NM[j]}</span></div>`; }
  return `<div class="hs h${k}" role="img" aria-label="${o.chunks ? "Houses with the numbers you were told, before the zeros go in" : s.trim() ? "The number " + PK.fmt(+s) + " in houses of three digits" : "Empty houses of three digits"}">${h}</div>`;
}
const icon = `<svg viewBox="0 0 78 66" aria-hidden="true"><g font-family="Inter,Segoe UI,system-ui,sans-serif" font-size="19" font-weight="800" text-anchor="middle"><path d="M3 27L20 9 37 27" fill="none" stroke="#6d28d9" stroke-width="3.5" stroke-linejoin="round"/><rect x="4" y="27" width="32" height="31" rx="4" fill="#e4d6fd" stroke="#6d28d9" stroke-width="2"/><text x="20" y="49.500" fill="#3b1178" font-size="15">302</text><path d="M41 27L58 9 75 27" fill="none" stroke="#1d4ed8" stroke-width="3.5" stroke-linejoin="round"/><rect x="42" y="27" width="32" height="31" rx="4" fill="#d3e2ff" stroke="#1d4ed8" stroke-width="2"/><text x="58" y="49.500" fill="#12296b" font-size="15">045</text></g></svg>`;
return { show, icon };
})();
