document.documentElement.classList.add("tt");
PK.start({
  name:"Ten Times as Large: Practice", lead:TT.S2 ? "Make whole numbers 10, 100 and 1000 times as large." : "Make decimals 10 and 100 times as large, and find one tenth of them.", hero:TT.hero, fit:PL.fit, line:true, stage2:TT.S2, levels:TT.LEVELS,
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:PL.icon.make }],
  screens:(p, l) => TT.PLAN.quiz[l](), talk:{},
  quiz:{ save:TT.S2 ? "ten-times-as-large-stage-2-student-quiz" : "ten-times-as-large-student-quiz", topic:"Represents Numbers", mastery:TT.S2 ? "ten-times-as-large-stage-2" : "ten-times-as-large", cats:TT.CATS, tool:"/interactive-tools/stage-3/number/ten-times-as-large/" + (TT.S2 ? "?stage=2" : "") }
});
