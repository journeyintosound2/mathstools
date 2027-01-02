PK.start({
  name:"Does Longer Mean Larger? Practice", lead:DL.S2 ? "Compare decimals to hundredths, and find them on a line." : "Compare decimals to thousandths, and find them on a line.", hero:() => CP.hero("0.8", "0.35"), fit:LN.fit, line:true, stage2:DL.S2, levels:DL.LEVELS,
  parts:[{ id:"quiz", name:"Start", small:"Your first go counts.", icon:CP.icon.larger }],
  screens:(p, l) => DL.PLAN.quiz[l](), talk:{},
  quiz:{ save:DL.S2 ? "does-longer-mean-larger-stage-2-student-quiz" : "does-longer-mean-larger-student-quiz", topic:"Represents Numbers", mastery:DL.S2 ? "does-longer-mean-larger-stage-2" : "does-longer-mean-larger", cats:DL.CATS, tool:"/interactive-tools/stage-3/number/does-longer-mean-larger/" + (DL.S2 ? "?stage=2" : "") }
});
