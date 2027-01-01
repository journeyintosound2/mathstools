PK.start({
  name:"Cut It in Ten: Practice", lead:CT.S2 ? "Make and name tenths and hundredths." : "Make and name decimals to thousandths.", hero:() => ST.hero(CT.S2), stage2:CT.S2, levels:CT.LEVELS,
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:ST.icon.make }],
  screens:(p, l) => CT.PLAN.quiz[l](), talk:{},
  quiz:{ save:CT.S2 ? "cut-it-in-ten-stage-2-student-quiz" : "cut-it-in-ten-student-quiz", topic:"Represents Numbers", mastery:CT.S2 ? "cut-it-in-ten-stage-2" : "cut-it-in-ten", cats:CT.CATS, tool:"/interactive-tools/stage-3/number/cut-it-in-ten/" + (CT.S2 ? "?stage=2" : "") }
});
