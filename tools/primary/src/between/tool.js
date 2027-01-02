/* ?part=own&n=3450000 was the page for a number of your own: it opens the flag on that number */
(function(){ const q = new URLSearchParams(location.search); if(q.get("part") === "own" || (q.get("n") && !q.get("part") && !q.get("board"))){ q.delete("part"); q.set("board", "round"); history.replaceState(null, "", "?" + q); } })();
PK.start({
  name:"Between Which Two?", lead:"Which two is it between? Which is nearer?", hero:() => LN.hero(...BW.HERO), fit:LN.fit, line:true, stage2:BW.S2, levels:BW.LEVELS, boards:BWB.boards,
  parts:[{ id:"order", name:"Order it", small:"Where does it go?", icon:LN.icon.order }, { id:"round", name:"Round it", small:"Which is nearer?", icon:LN.icon.round }],
  screens:(p, l) => BW.PLAN[p][p === "check" ? "sweet" : l](),
  talk:{
    order:{ sweet:"How do you work out what one step on a line is worth?", mild:BW.S2 ? "How do you know that 1020 is larger than 987?" : `How do you know that ${PK.fmt(1020000)} is larger than ${PK.fmt(987000)}?`, medium:"When you compare two numbers, which place do you look at first? Why?", spicy:"What would you say to Mia to help her?" },
    round:{ sweet:"What does “nearer” mean on a number line?", mild:"How do you find the halfway number?", medium:"When is “about” good enough? When is it not?", spicy:"What would you say to Ben to help him?" }
  },
  check:{ end:() => `<div class="ask" style="text-align:left;align-items:stretch"><h2 class="q">Where do we start?</h2><table class="ck"><tr><th>Question</th><th>Answer</th><th>If many missed it</th></tr>${BW.CHECK.map(c => { const g = c[2].split(":"); return `<tr><td>${c[0]}</td><td><b class="nb">${c[1]}</b></td><td><button type="button" class="shB" data-go="${c[2]}">${g[0] === "order" ? "Order it" : "Round it"}: ${g[1][0].toUpperCase() + g[1].slice(1)}</button></td></tr>`; }).join("")}<tr><td colspan="2">All five right</td><td><button type="button" class="shB" data-go="round:spicy">Round it: Spicy</button></td></tr></table></div>` }
});
