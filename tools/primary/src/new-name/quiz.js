PK.start({
  name:"Same Number, New Name: Practice", lead:"Trade it, fold it, rename it.", hero:() => NX.hero(...NW.HERO), fit:NX.fit, stage2:NW.S2, levels:NW.LEVELS,
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:NX.icon }],
  screens:(p, l) => NW.PLAN.quiz[l](), talk:{},
  quiz:{ save:NW.S2 ? "same-number-new-name-stage-2-student-quiz" : "same-number-new-name-student-quiz", topic:"Represents Numbers", mastery:NW.S2 ? "same-number-new-name-stage-2" : "same-number-new-name", cats:NW.CATS, tool:"/interactive-tools/stage-3/number/same-number-new-name/" + (NW.S2 ? "?stage=2" : "") }
});
