/* A number on a folding strip (a number expander): the digits never move places, only the names fold away.
   NX.show(n, [places whose names show], { was:[places before], tap:true or [places] })   476 with [1, 0] is 47 tens, 6 ones
   NX.cards([[place, count], …], { was, move:true }) the same number as how many of each. */
var NX = (function(){
const { T, UNIT, u1, u } = NU, f = PK.fmt, CL = ["o", "t", "m"], fam = k => CL[Math.floor(k / 3)];
/* the count in each group */
const counts = (n, at) => at.map((k, i) => [k, Math.floor((i ? n % T(at[i - 1]) : n) / T(k))]);
function show(n, at, o){
  o = o || {}; const s = String(n), L = s.length, was = o.was, C = counts(n, at); let h = "";
  at.forEach((k, i) => {
    const top = i ? at[i - 1] - 1 : L - 1; let d = "", lead = true;
    for(let p = top; p >= k; p--){ const c = s[L - 1 - p], gone = was && p < top && was.includes(p + 1); if(c !== "0") lead = false; if(gone) d += `<i class="flap">${UNIT[p + 1]}</i>`; d += `<b class="${fam(p)}${lead && i && C[i][1] !== 0 || (i && !C[i][1]) ? " z" : ""}${p % 3 === 2 && p < top ? " sp" : ""}">${c}</b>`; }
    const nm = u1(k, C[i][1]), t = o.tap === true ? at.length > 1 && k !== 0 : o.tap && o.tap.includes(k);
    h += `<div class="gp ${fam(k)}${was && !was.includes(k) ? " new" : ""}"><div class="dg">${d}</div>${t ? `<button type="button" class="nm" data-tap="fold:${k}" aria-label="Fold away ${UNIT[k]}">${nm}</button>` : `<span class="nm">${nm}</span>`}</div>`;
  });
  return `<div class="nx" style="--n:${L};--g:${at.length}" role="${o.tap ? "group" : "img"}" aria-label="${f(n)} as ${C.map(x => u(x[0], x[1])).join(", ")}">${h}</div>`;
}
/* the strip stays in one row: on a narrow screen the digits get smaller, never wrap */
function fit(el){ const x = el.querySelector(".nx"); if(!x) return; x.style.removeProperty("--w"); x.classList.remove("tight"); const g = x.children, row = () => g[g.length - 1].offsetTop - g[0].offsetTop < 9; const go = () => { let w = x.querySelector("b").offsetWidth; while(w > 24 && !row()) x.style.setProperty("--w", (w -= 2) + "px"); }; go(); if(!row()){ x.classList.add("tight"); x.style.removeProperty("--w"); go(); } if(!row()) x.style.removeProperty("--w"); }
/* how many of each; go: [place] has a button that trades */
function cards(a, o){
  o = o || {}; return `<div class="cc" role="${o.go ? "group" : "img"}" aria-label="${a.map(x => u(x[0], x[1])).join(", ")}">${a.map((x, i) => {
    const up = i ? T(a[i - 1][0] - x[0]) : 0, dn = i < a.length - 1 ? T(x[0] - a[i + 1][0]) : 0, ch = o.was && o.was[i] && o.was[i][1] !== x[1];
    return `<div class="cd ${fam(x[0])}${x[1] > 9 ? " hot" : ""}${ch ? " ch" : ""}"><b>${f(x[1])}</b><span>${u1(x[0], x[1])}</span>${o.go ? `<div class="tr">${i ? `<button type="button" data-tap="up:${i}"${x[1] < up ? " disabled" : ""} aria-label="Trade ${u(x[0], up)} for ${u(a[i - 1][0], 1)}">&larr; ${f(up)} for 1</button>` : ""}${dn ? `<button type="button" data-tap="down:${i}"${x[1] < 1 ? " disabled" : ""} aria-label="Trade ${u(x[0], 1)} for ${u(a[i + 1][0], dn)}">1 for ${f(dn)} &rarr;</button>` : ""}</div>` : ""}</div>`; }).join("")}</div>`;
}
/* the opening: one number and three of its names */
function hero(n, tags){
  let s = `<rect x="110" y="24" width="380" height="96" rx="24" fill="#10233f"/><text x="300" y="92" text-anchor="middle" font-size="${f(n).length > 6 ? 60 : 68}" font-weight="800" fill="#fff">${f(n)}</text>`;
  tags.forEach((t, i) => { const y = 176 + i * 98, c = UN.fam(t[0]), w = 540; s += `<path d="M300 ${i ? y - 24 : 120}V${y}" stroke="#9fb0c9" stroke-width="5"/><rect x="${300 - w / 2}" y="${y}" width="${w}" height="74" rx="20" fill="${c[0]}" stroke="${c[1]}" stroke-width="3"/><text x="300" y="${y + 49}" text-anchor="middle" font-size="${t[1].length > 24 ? 32 : 36}" font-weight="800" fill="${c[2]}">${t[1]}</text>`; });
  return UN.svg(s, `${f(n)} has many names: ${tags.map(t => t[1]).join("; ")}`);
}
const icon = `<svg viewBox="0 0 78 66" aria-hidden="true"><g font-family="Inter,Segoe UI,system-ui,sans-serif" font-size="24" font-weight="800" text-anchor="middle" stroke-linejoin="round"><path d="M3 12h22v42H3z" fill="#d3e2ff" stroke="#1d4ed8" stroke-width="2.500"/><path d="M25 12l7 7v42l-7-7zM39 12l-7 7v42l7-7z" fill="#a9c8ff" stroke="#1d4ed8" stroke-width="2.500"/><path d="M39 12h22v42H39z" fill="#d3e2ff" stroke="#1d4ed8" stroke-width="2.500"/><path d="M61 12h13v42H61z" fill="#fff" stroke="#1d4ed8" stroke-width="2.500"/><text x="14" y="42" fill="#12296b">4</text><text x="50" y="42" fill="#12296b">7</text></g></svg>`;
return { show, fit, cards, counts, hero, icon };
})();
