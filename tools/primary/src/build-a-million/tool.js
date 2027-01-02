PK.start({
  name:BM.S2 ? "Build Ten Thousand" : "Build a Million", lead:BM.lead, hero:() => UN.hero(BM.S2 ? 4 : 6), stage2:BM.S2, levels:BM.LEVELS, boards:BMB.boards,
  parts:[{ id:"build", name:"Build it", small:"Ten of these make one of those.", icon:UN.icon }, { id:"say", name:"Say it", small:"Read and write big numbers.", icon:HS.icon }],
  screens:(p, l) => BM.PLAN[p][p === "check" ? "sweet" : l](),
  talk:BM.S2 ? {
    build:{ sweet:"Why do ten short strips make a sheet?", mild:"How do you know that 100 thousands is not a million?", medium:"What changes when a number gets 100 times as large?", spicy:"What would you say to Ari to help him?" },
    say:{ sweet:"How do the houses help you read a number?", mild:"What is the zero doing in 30 004?".replace("30 004", PK.fmt(30004)), medium:"What goes wrong if you leave out a zero?", spicy:"What would you say to Zoe to help her?" }
  } : {
    build:{ sweet:"Where could you see 1 million of something?", mild:"Which is a bigger jump: 1 thousand to 1 million, or 1 million to 1 billion?", medium:"How can you work out how many thousands make 5 million?", spicy:"People mix up million and billion. How would you show the difference?" },
    say:{ sweet:"How do the houses help you read a number?", mild:"Why does 6 million and 4 need so many zeros?", medium:"What goes wrong if you leave out a zero?", spicy:"What would you say to Zoe to help her?" }
  },
  check:{ end:() => `<div class="ask" style="text-align:left;align-items:stretch"><h2 class="q">Where do we start?</h2><table class="ck"><tr><th>Question</th><th>Answer</th><th>If many missed it</th></tr>${BM.CHECK.map(c => { const g = c[2].split(":"); return `<tr><td>${c[0]}</td><td><b class="nb">${c[1]}</b></td><td><button type="button" class="shB" data-go="${c[2]}">${g[0] === "build" ? "Build it" : "Say it"}: ${g[1][0].toUpperCase() + g[1].slice(1)}</button></td></tr>`; }).join("")}<tr><td colspan="2">All five right</td><td><button type="button" class="shB" data-go="build:medium">Build it: Medium</button></td></tr></table></div>` }
});
