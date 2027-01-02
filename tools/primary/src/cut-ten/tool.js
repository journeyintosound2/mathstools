/* ?part=own&n=0.375 was the page for a number of your own: it opens Name it with that number on it */
(function(){ const q = new URLSearchParams(location.search); if(q.get("part") === "own" || (q.get("n") && !q.get("part") && !q.get("board"))){ q.delete("part"); q.set("board", "name"); history.replaceState(null, "", "?" + q); } })();
PK.start({
  name:"Cut It in Ten", lead:"Cut 1 into ten. Cut a part into ten. What is that?", hero:() => ST.hero(CT.S2), stage2:CT.S2, levels:CT.LEVELS, boards:CTB.boards,
  parts:[{ id:"make", name:"Cut it", small:"What is one part called?", icon:ST.icon.make }, { id:"name", name:"Name it", small:"What else can we call it?", icon:ST.icon.name }],
  screens:(p, l) => CT.PLAN[p][p === "check" ? "sweet" : l](),
  talk:{
    make:CT.S2 ? { sweet:"Why are ten equal parts called tenths?", mild:"How is 0.4 different from 0.04?", medium:"Why does 2.05 need a 0?", spicy:"What would you say to Zoe to help her?" } : { sweet:"How is 0.4 different from 0.04?", mild:"How many cuts does it take to get from 1 to 1 thousandth?", medium:"Why does 0.305 need a 0?", spicy:"What would you say to Zoe to help her?" },
    name:CT.S2 ? { sweet:"How do you read 0.7? What does it mean?", mild:"Why is 0.5 the same as 50 hundredths?", medium:"Where do you use decimals at home?", spicy:"What would you say to Tom to help him?" } : { sweet:"Why is 0.5 the same as 50 hundredths?", mild:"Give 0.256 three different names.", medium:"How do you know which place gives a decimal its name?", spicy:"What would you say to Tom to help him?" }
  },
  check:{ end:() => `<div class="ask" style="text-align:left;align-items:stretch"><h2 class="q">Where do we start?</h2><table class="ck"><tr><th>Question</th><th>Answer</th><th>If many missed it</th></tr>${CT.CHECK.map(c => { const g = c[2].split(":"); return `<tr><td>${c[0]}</td><td><b class="nb">${c[1]}</b></td><td><button type="button" class="shB" data-go="${c[2]}">${g[0] === "make" ? "Cut it" : "Name it"}: ${g[1][0].toUpperCase() + g[1].slice(1)}</button></td></tr>`; }).join("")}<tr><td colspan="2">All five right</td><td><button type="button" class="shB" data-go="make:spicy">Cut it: Spicy</button></td></tr></table></div>` }
});
