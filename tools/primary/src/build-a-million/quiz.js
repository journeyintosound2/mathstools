PK.start({
  name:BM.S2 ? "Build Ten Thousand: Practice" : "Build a Million: Practice", lead:BM.S2 ? "Build, read and write numbers to 100 thousand." : "Build, read and write big numbers.", hero:() => UN.hero(BM.S2 ? 4 : 6), stage2:BM.S2, levels:BM.LEVELS,
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:UN.icon }],
  screens:(p, l) => BM.PLAN.quiz[l](), talk:{},
  quiz:{ save:BM.S2 ? "build-ten-thousand-student-quiz" : "build-a-million-student-quiz", topic:"Represents Numbers", mastery:BM.S2 ? "build-ten-thousand" : "build-a-million", cats:BM.CATS, tool:"/interactive-tools/stage-3/number/build-a-million/" + (BM.S2 ? "?stage=2" : "") }
});
