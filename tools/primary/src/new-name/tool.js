/* ?part=own&n=3456000 was the page for a number of your own, and Partition Splitter's old links carry ?n=: they open the folding strip with that number on it */
(function(){ const q = new URLSearchParams(location.search); if(q.get("part") === "own" || (q.get("n") && !q.get("part") && !q.get("board"))){ q.delete("part"); q.set("board", "fold"); history.replaceState(null, "", "?" + q); } })();
PK.start({
  name:"Same Number, New Name", lead:"How many names can one number have?", hero:() => NX.hero(...NW.HERO), fit:NX.fit, stage2:NW.S2, levels:NW.LEVELS, boards:NWB.boards,
  parts:[{ id:"trade", name:"Trade it", small:"Ten of these for one of those.", icon:PC.icon }, { id:"fold", name:"Fold it", small:"Fold a name away. What is it now?", icon:NX.icon }],
  screens:(p, l) => NW.PLAN[p][p === "check" ? "sweet" : l](),
  talk:NW.S2 ? {
    trade:{ sweet:"You trade 1 hundred for 10 tens. Why is the number still the same?", mild:"How do you know that 34 hundreds is more than 3 thousands?", medium:"Which is easier to read: 2 thousands and 13 hundreds, or 3300? Why?", spicy:"What would you say to Mia to help her?" },
    fold:{ sweet:"Which digits moved when the name folded away?", mild:"How can you see how many hundreds are in a number?", medium:"When is it useful to think of a number in tens?", spicy:"What would you say to Ben to help him?" }
  } : {
    trade:{ sweet:"You trade 1 thousand for 10 hundreds. Why is the number still the same?", mild:"How do you know that 34 hundred thousands is more than 3 million?", medium:"Find three ways to make 4 million 200 thousand.", spicy:"What would you say to Mia to help her?" },
    fold:{ sweet:"Which digits moved when the name folded away?", mild:"How can you see how many thousands are in a number?", medium:"When is it useful to think of millions as hundred thousands?", spicy:"What would you say to Ben to help him?" }
  },
  check:{ end:() => `<div class="ask" style="text-align:left;align-items:stretch"><h2 class="q">Where do we start?</h2><table class="ck"><tr><th>Question</th><th>Answer</th><th>If many missed it</th></tr>${NW.CHECK.map(c => { const g = c[2].split(":"); return `<tr><td>${c[0]}</td><td><b class="nb">${c[1]}</b></td><td><button type="button" class="shB" data-go="${c[2]}">${g[0] === "trade" ? "Trade it" : "Fold it"}: ${g[1][0].toUpperCase() + g[1].slice(1)}</button></td></tr>`; }).join("")}<tr><td colspan="2">All five right</td><td><button type="button" class="shB" data-go="fold:spicy">Fold it: Spicy</button></td></tr></table></div>` }
});
