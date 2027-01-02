document.documentElement.classList.add("tt");
PK.start({
  name:"Ten Times as Large", lead:"Make a number ten times as large. Where does each digit go?", hero:TT.hero, fit:PL.fit, line:true, stage2:TT.S2, levels:TT.LEVELS, own:"Your own number",
  parts:TT.S2 ? [{ id:"make", name:"Make it larger", small:"10, 100 or 1000 times.", icon:PL.icon.make }, { id:"times", name:"How many times?", small:"What is each digit worth?", icon:PL.icon.times }]
    : [{ id:"make", name:"Ten times, one tenth", small:"Make a number larger or smaller.", icon:PL.icon.make }, { id:"times", name:"How many times?", small:"What is each digit worth?", icon:PL.icon.times }],
  screens:(p, l) => TT.PLAN[p][p === "check" || p === "own" ? "sweet" : l](),
  talk:{
    make:TT.S2 ? { sweet:"Why does every digit move when you make a number ten times as large?", mild:"Why is ten times, and ten times again, not 20 times?", medium:"How do you get back to the number you started with?", spicy:"What would you say to Ali to help him?" } : { sweet:"Why does every digit move when you make a number ten times as large?", mild:"How are one tenth of a number and dividing it by 10 the same?", medium:"When do you need to write a 0?", spicy:"What would you say to Zoe to help her?" },
    times:{ sweet:"How can two digits look the same, and be worth different amounts?", mild:"Why is a digit two places along worth 100 times as much?", medium:"How do you find out how many times as large one number is as another?", spicy:"What would you say to Ava to help her?" }
  },
  check:{ end:() => `<div class="ask" style="text-align:left;align-items:stretch"><h2 class="q">Where do we start?</h2><table class="ck"><tr><th>Question</th><th>Answer</th><th>If many missed it</th></tr>${TT.CHECK.map(c => { const g = c[2].split(":"), n = { make:TT.S2 ? "Make it larger:" : "Ten times, one tenth:", times:"How many times?" }[g[0]]; return `<tr><td>${c[0]}</td><td><b class="nb">${c[1]}</b></td><td><button type="button" class="shB" data-go="${c[2]}">${n} ${g[1][0].toUpperCase() + g[1].slice(1)}</button></td></tr>`; }).join("")}<tr><td colspan="2">All five right</td><td><button type="button" class="shB" data-go="make:spicy">${TT.S2 ? "Make it larger:" : "Ten times, one tenth:"} Spicy</button></td></tr></table></div>` }
});
