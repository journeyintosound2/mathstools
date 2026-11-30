    const MAX_P = 5;    // hundred thousands, the same board as the tool
    const MIN_P = -4;   // ten thousandths

    // digits: a string of significant digits; lo: the place of its last one
    const mk = (digits, lo) => ({ digits, lo });
    const hiOf  = n => n.lo + n.digits.length - 1;
    const dpOf  = n => Math.max(0, -n.lo);
    const shiftN = (n, k) => mk(n.digits, n.lo + k);
    const inRange = n => hiOf(n) <= MAX_P && n.lo >= MIN_P;

    function numStr(n){
      const hi = Math.max(hiOf(n), 0), lo = Math.min(n.lo, 0);
      let out = "";
      for (let p = hi; p >= lo; p--){
        const idx = hiOf(n) - p;
        out += (idx >= 0 && idx < n.digits.length) ? n.digits[idx] : "0";
        if (p === 0 && lo < 0) out += ".";
      }
      return out;
    }
    // the digit sitting in a given place, or "" if that column is empty
    function digitAt(n, p){
      const hi = Math.max(hiOf(n), 0), lo = Math.min(n.lo, 0);
      if (p > hi || p < lo) return "";
      const idx = hiOf(n) - p;
      return (idx >= 0 && idx < n.digits.length) ? n.digits[idx] : "0";
    }

    const OPS = [
      { k: 1,  label:"× 10",   power:"10"   },
      { k: 2,  label:"× 100",  power:"100"  },
      { k: 3,  label:"× 1000", power:"1000" },
      { k:-1,  label:"÷ 10",   power:"10"   },
      { k:-2,  label:"÷ 100",  power:"100"  },
      { k:-3,  label:"÷ 1000", power:"1000" }
    ];
    const opOf = k => OPS.find(o => o.k === k);

    // The level says how many decimal places either side of the question may
    // carry, and how big the numbers get. It does NOT restrict the operations —
    // those are the teacher's own tick list, so a sweet paper can still be all
    // x1000 if that is the lesson.
    const LEVEL = {
      sweet:  { dp:0, len:[2,3], cross:false },
      mild:   { dp:1, len:[2,3], cross:false },
      medium: { dp:2, len:[2,4], cross:false },
      spicy:  { dp:3, len:[3,4], cross:true  }
    };
    const ORDER = ["sweet","mild","medium","spicy"];
    const LEVEL_NAME = { sweet:"Sweet", mild:"Mild", medium:"Medium", spicy:"Spicy", mixed:"Mixed — sweet to spicy" };

    function randDigits(len){
      let s = String(randInt(1,9));
      for (let i = 1; i < len; i++) s += String(randInt(0,9));
      if (s[len-1] === "0") s = s.slice(0,-1) + String(randInt(1,9));
      return s;
    }

    // Build a question whose BOTH sides sit on the board and inside the
    // level's decimal-place budget. The valid positions are enumerated rather
    // than guessed at, so the generator can never fail quietly.
    function makeQuestion(level, k){
      const L = LEVEL[level];
      for (let attempt = 0; attempt < 40; attempt++){
        const len = randInt(L.len[0], L.len[1]);
        const digits = randDigits(len);
        const ok = [];
        for (let lo = MIN_P; lo + len - 1 <= MAX_P; lo++){
          const q = mk(digits, lo), a = shiftN(q, k);
          if (!inRange(q) || !inRange(a)) continue;
          if (dpOf(q) > L.dp || dpOf(a) > L.dp) continue;
          ok.push(lo);
        }
        if (!ok.length) continue;
        let choice = ok;
        if (L.cross){
          // a question that moves digits across the point is the one worth
          // asking at this level; fall back if the numbers cannot do it
          const crossing = ok.filter(lo => (lo >= 0) !== (lo + k >= 0));
          if (crossing.length) choice = crossing;
        }
        if (L.dp > 0){
          const withDecimal = choice.filter(lo => lo < 0 || lo + k < 0);
          if (withDecimal.length) choice = withDecimal;
        }
        const lo = pick(choice);
        return { q: mk(digits, lo), a: shiftN(mk(digits, lo), k), k, level };
      }
      return null;
    }

    const WORDS = [
      { k: 1, t:q=>`A tank holds ${q} litres. How much do 10 tanks hold?` },
      { k: 1, t:q=>`One step is ${q} m. How far is it in 10 steps?` },
      { k: 2, t:q=>`A ribbon is ${q} cm long. A roll holds 100 of them. How long is the roll?` },
      { k: 2, t:q=>`One page is ${q} mm thick. How thick are 100 pages?` },
      { k: 3, t:q=>`One tile is ${q} mm wide. How wide are 1000 tiles laid in a row?` },
      { k:-1, t:q=>`A rope ${q} m long is cut into 10 equal pieces. How long is one piece?` },
      { k:-1, t:q=>`10 identical books weigh ${q} kg altogether. How much does one book weigh?` },
      { k:-2, t:q=>`${q} litres of juice is shared equally into 100 bottles. How much is in each bottle?` },
      { k:-2, t:q=>`${q} kg of flour is shared equally into 100 bags. How much is in each bag?` },
      { k:-3, t:q=>`A stack of 1000 sheets of paper is ${q} mm thick. How thick is one sheet?` }
    ];

    const POINT = { on:true };
    function pvGridHTML(item, showAnswer){
      const { q, a } = item;
      const hi = Math.max(hiOf(q), hiOf(a), 0);
      const lo = Math.min(q.lo, a.lo, 0);
      const NAMES = { 5:"hundred thousands", 4:"ten thousands", 3:"thousands", 2:"hundreds",
        1:"tens", 0:"ones", "-1":"tenths", "-2":"hundredths", "-3":"thousandths", "-4":"ten thousandths" };
      let head = "", rowQ = "", rowA = "";
      for (let p = hi; p >= lo; p--){
        head += `<th>${NAMES[p].replace(" ","<br>")}</th>`;
        rowQ += `<td>${digitAt(q, p)}</td>`;
        rowA += `<td class="ans">${showAnswer ? digitAt(a, p) : ""}</td>`;
        if (p === 0 && lo < 0){
          head += `<th class="pt">&nbsp;</th>`;
          rowQ += `<td class="pt">.</td>`;
          rowA += `<td class="pt">${POINT.on ? "." : "&nbsp;"}</td>`;
        }
      }
      const cols = (hi - lo + 1) + (lo < 0 ? 1 : 0);
      const colW = 40, ptW = 12;
      const px = (hi - lo + 1) * colW + (lo < 0 ? ptW : 0);
      return `<div class="pvWrap"><table class="pvTable" style="width:${px}px">
        <tr>${head}</tr><tr>${rowQ}</tr>
        <tr><td class="pvOp" colspan="${cols}">${opOf(item.k).label}</td></tr>
        <tr>${rowA}</tr></table></div>`;
    }

    function cardHTML(item, idx, sec, showAnswer){
      const qs = numStr(item.q), as = numStr(item.a), op = opOf(item.k);
      const num = `<span class="qNum ${item.level}">${idx}</span>`;
      const blank = t => `<span class="${showAnswer ? "ans" : "blank"}">${showAnswer ? t : ""}</span>`;
      let body = "";

      if (sec.id === "grid"){
        body = `<div class="qTop">${num}<span class="qSentence">${qs} <span>${op.label}</span></span></div>
                ${pvGridHTML(item, showAnswer)}`;
      } else if (sec.id === "missing"){
        body = item.shape === "power"
          ? `<div class="qTop">${num}<span class="qSentence">${qs} <span>${item.k > 0 ? "×" : "÷"}</span> ${blank(op.power)} <span>=</span> ${as}</span></div>`
          : `<div class="qTop">${num}<span class="qSentence">${blank(qs)} <span>${op.label}</span> <span>=</span> ${as}</span></div>`;
      } else if (sec.id === "word"){
        body = `<div class="qTop">${num}<span class="qWord">${item.word.t(qs)}</span></div>
                <div class="qSentence" style="margin-top:4px;"><span>Answer:</span> ${blank(as)}</div>`;
      } else {
        body = `<div class="qTop">${num}<span class="qSentence">${qs} <span>${op.label}</span> <span>=</span> ${blank(as)}</span></div>`;
      }
      return `<div class="qCard">${body}</div>`;
    }

