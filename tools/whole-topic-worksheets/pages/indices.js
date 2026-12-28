/* Indices — MA4-IND-C-01. Question types come from the whole-topic quiz
   bank (online-quizzes/stage-4/topic-quiz/banks/indices.js), filed here
   under the three content statements, plus three written for paper.
   28 Dec 2026: numbers only (letters are Stage 5), and HCF and LCM start unticked. */
(() => {
  const C = WSF.C;
  const { ri, pick, sup } = C;
  const pw = (b, e) => e === 1 ? `${b}` : `${b}${sup(e)}`;
  const M = s => `<span class="m">${s}</span>`;
  const factorise = n => { const f = {}; let d = 2; while (n > 1) { while (n % d === 0) { f[d] = (f[d] || 0) + 1; n /= d; } d++; } return f; };
  const fstr = f => Object.entries(f).map(([b, e]) => pw(b, e)).join(' × ');

  WSF.page({
    topic: 'Indices', outcome: 'MA4-IND-C-01', langKey: 'mmt-ind-ws-lang', bank: true, skip: ['e-hcf-lcm'],
    translateTopic: 'Indices', defaultCount: 12, statements: STATEMENTS,
    stmtOf: {
      'b-notation': 'index-laws', 'b-words': 'index-laws', 'b-evaluate': 'index-laws', 'b-roots': 'roots',
      'b-prime-factors': 'prime-factors', 'b-multiply': 'index-laws', 'b-divide': 'index-laws', 'b-zero': 'index-laws',
      'e-prime-index': 'prime-factors', 'e-estimate-root': 'roots', 'e-root-decimal': 'roots', 'e-exact': 'roots', 'e-product': 'roots', 'e-order-ops': 'roots',
      'e-power-power': 'index-laws', 'e-alg-multiply': 'index-laws', 'e-alg-divide': 'index-laws',
      'e-mixed-laws': 'index-laws', 'e-zero-alg': 'index-laws', 'e-join': 'index-laws', 'e-true-false': 'index-laws'
    },
    order: ['b-notation', 'b-words', 'b-evaluate', 'b-roots', 'b-prime-factors', 'p-factor-tree', 'b-multiply', 'b-divide', 'b-zero',
      'e-prime-index', 'e-estimate-root', 'e-root-decimal', 'e-exact', 'e-product', 'e-order-ops', 'p-establish', 'e-power-power',
      'e-alg-multiply', 'e-alg-divide', 'e-mixed-laws', 'e-zero-alg', 'e-join', 'e-true-false', 'p-hcf-lcm'],
    paperTypes: [
      { id: 'p-factor-tree', level: 'basic', stmt: 'prime-factors', label: 'Draw a factor tree',
        gen() {
          let n, f;
          do { n = ri(24, 220); f = factorise(n); } while (Object.values(f).reduce((a, b) => a + b, 0) < 3 || Object.keys(f).length < 2 || Object.keys(f).some(p => +p > 13));
          // one way down the tree, splitting off the smallest prime each time
          const steps = []; let m = n, d = 2, done = [];
          while (m > 1) { while (m % d) d++; done.push(d); m /= d; if (m > 1 && !C.isPrime(m)) steps.push(`${done.join(' × ')} × ${m}`); }
          return {
            prompt: `Draw a factor tree for ${M(n)}. Then write ${M(n)} as a product of its prime factors, using index notation.`,
            mode: 'none', drawSpace: 32, drawTag: 'Factor tree',
            answerHTML: M(`${n} = ${fstr(f)}`),
            why: `${n} = ${steps.join(' = ')}${steps.length ? ' = ' : ''}${done.join(' × ')} = ${fstr(f)}`
          };
        } },
      { id: 'p-establish', level: 'expected', stmt: 'index-laws', label: 'Show why an index law works',
        gen() {
          const k = pick(['mul', 'div', 'pow']);
          const b = pick([2, 3, 4, 5, 6, 7, 10]);
          const run = (e) => Array(e).fill(b).join(' × ');
          if (k === 'mul') {
            const m = ri(2, 5), n = ri(2, 4);
            return { prompt: `Write ${M(`${pw(b, m)} × ${pw(b, n)}`)} in expanded form, then write it as a single power. Use it to explain the index law for multiplying powers.`,
              mode: 'none', drawSpace: 16, answerHTML: M(`(${run(m)}) × (${run(n)}) = ${pw(b, m + n)}`),
              why: `There are ${m} + ${n} = ${m + n} factors of ${b}: keep the base and add the indices.` };
          }
          if (k === 'div') {
            const n = ri(2, 4), m = n + ri(2, 3);
            return { prompt: `Write ${M(`${pw(b, m)} ÷ ${pw(b, n)}`)} as a fraction in expanded form. Cross out each pair that makes 1, then write it as a single power. Use it to explain the index law for dividing powers.`,
              mode: 'none', drawSpace: 20, answerHTML: M(pw(b, m - n)),
              why: `${m} factors of ${b} over ${n} factors of ${b}: ${n} pairs make 1, leaving ${m} − ${n} = ${m - n}. Keep the base and subtract the indices.` };
          }
          const m = ri(2, 3), n = ri(2, 3);
          return { prompt: `Write ${M(`(${pw(b, m)})${sup(n)}`)} as ${n} lots of ${M(pw(b, m))} multiplied together, then as a single power. Use it to explain the index law for a power of a power.`,
            mode: 'none', drawSpace: 16, answerHTML: M(`${Array(n).fill(pw(b, m)).join(' × ')} = ${pw(b, m * n)}`),
            why: `${n} groups of ${m} factors is ${m} × ${n} = ${m * n} factors: keep the base and multiply the indices.` };
        } },
      { id: 'p-hcf-lcm', level: 'expected', stmt: 'prime-factors', off: true, label: 'HCF and LCM from prime factors (extension)',
        gen() {
          let fa, fb, a, b; const val = f => Object.entries(f).reduce((v, [p, e]) => v * Math.pow(+p, e), 1);
          do {
            fa = {}; fb = {};
            [2, 3, 5, 7].forEach(p => { if (Math.random() < 0.7) fa[p] = ri(1, p === 2 ? 4 : 2); if (Math.random() < 0.7) fb[p] = ri(1, p === 2 ? 4 : 2); });
            a = val(fa); b = val(fb);
          } while (a === b || a < 12 || b < 12 || a > 600 || b > 600 || C.gcd(a, b) === 1 || C.gcd(a, b) === Math.min(a, b));
          const askH = Math.random() < 0.5, v = askH ? C.gcd(a, b) : C.lcm(a, b);
          return { prompt: `${M(`${a} = ${fstr(fa)}`)} and ${M(`${b} = ${fstr(fb)}`)}. Use the prime factors to find the <b>${askH ? 'highest common factor (HCF)' : 'lowest common multiple (LCM)'}</b> of ${a} and ${b}.`,
            mode: 'num', value: v, why: askH ? `Take each prime they share, with the smaller index: HCF = ${v}.` : `Take every prime that appears, with the larger index: LCM = ${v}.` };
        } }
    ]
  });
})();
