/*
  MMT Exam Builder — Plain Words
  ------------------------------
  The last look at the words of every question (createQuestion calls it), so a
  sentence built from random numbers still reads the way a teacher would write it:

    1x + 4, −1(x − 3), 1√6      →  x + 4, −(x − 3), √6      (a 1 is not written)
    a 8% slope, a octagon       →  an 8% slope, an octagon
    after 1 months, 1 parts     →  after 1 month, 1 part
    $24.5                       →  $24.50
    0.036000000000000004        →  0.036                    (a computer's rounding dust)

  Words only: no value is changed. The whole-topic quizzes' engine
  (online-quizzes/stage-4/topic-quiz/engine.js) has a copy for its own
  questions — keep the two in step.
*/
const ALGEBRA = /algebra|equation|indic|polynom|logar|function|linear|variation|formula/i;
const VOWEL = "octagon|octagonal|office|education|equilateral|isosceles|obtuse|acute|object|angle|arc|ellipse|even|odd|exterior|interior|equal|estimate|expression|equation|eight|eleven|eighteen|eighty|area|average|amount|apple|orange|egg|ice|umbrella|animal|adult|island|electrician|elevation|asymptote|axis|index|integer|improper|outlier|ounce|hour|event|experiment|example|increase|interest|investment|item|onion|oven|avocado|athlete|artist|aeroplane|oval|igloo|insect|open|old|empty|extra|unknown|unequal|initial|annual|overall|upright|elephant|emu|echidna|iPad|email|input|output|answer|arrow|array|addition|enlargement|image|irrational|exponential|inverse|intercept|interval|orchard|engineer|architect";
const MANY = { parts: "part", months: "month", years: "year", weeks: "week", days: "day", hours: "hour", minutes: "minute", seconds: "second", students: "student", cubes: "cube", units: "unit", squares: "square", counters: "counter", people: "person", tens: "ten", ones: "one", hundreds: "hundred", thousands: "thousand", tenths: "tenth", hundredths: "hundredth", thousandths: "thousandth", times: "time", groups: "group", metres: "metre", centimetres: "centimetre", kilometres: "kilometre", litres: "litre", grams: "gram", kilograms: "kilogram", dollars: "dollar", cents: "cent", sides: "side", faces: "face", edges: "edge", vertices: "vertex", books: "book", boxes: "box", marbles: "marble", cards: "card", spins: "spin", outcomes: "outcome", ways: "way", steps: "step", layers: "layer", rows: "row", columns: "column", degrees: "degree", coins: "coin", stickers: "sticker", pencils: "pencil", apples: "apple", children: "child", items: "item", trays: "tray", buses: "bus", minibuses: "minibus", blocks: "block", quarters: "quarter", halves: "half", thirds: "third", fifths: "fifth", sixths: "sixth", eighths: "eighth", twelfths: "twelfth" };
const ONE_THING = new RegExp(`(^|[^\\w.,/:−-]|\\b(?:is|of|for|to|and|than|exactly|after|only|about|by) )1( |\\u00a0)(${Object.keys(MANY).join("|")})(?![\\w-])`, "g");
const NAMED = /(?:Term|Week|Year|Stage|Bus|Day|Class|Group|Bag|Room|Level|Unit|Part|Question|Option|Set|Table|Team|Round|Game|Figure|Step|Row|Column|Box|Player|Spinner|Machine|Shop|Tank) $/;
const ARTICLE = new RegExp(`(^|[^\\w'’])([Aa]) (?=(?:\\$?(?:8|11|18)(?![\\d.]*\\d)|\\$?8[\\d.]|\\$?(?:11|18)(?:\\.\\d| 000)|(?:${VOWEL})\\b))`, "g");
const AN_WRONG = /(^|[^\w'’])([Aa])n (?=(?:\$?[2-79](?![ \u00a0]000)|\$?1\d\d|\$?1[02-79]\b)|(?:regular|triang|square|rect|pentag|hexag|circle|cube|cylind|cone|sphere|prism|pyramid|kite|rhomb|trapez|parallelog|right|straight|reflex|uni|used|eu)\w*)/g;

export function tidyWords(text, algebra = true) {
  if (typeof text !== "string" || !text) return text;
  let s = text;
  if (algebra) {
    s = s.replace(/(^|[^\w.,)\]}²³⁰¹⁴⁵⁶⁷⁸⁹√])1\((\d+(?:\.\d+)?)\)/g, "$1$2")
      .replace(/(^|[=:,;] ?|· )1\((−\d+(?:\.\d+)?)\)/g, "$1$2")
      .replace(/(^|[^\w.,)\]}²³⁰¹⁴⁵⁶⁷⁸⁹√])1(?=\([^)]*[a-zA-Z(])/g, "$1")
      .replace(/(^|[^\w.,)\]}²³⁰¹⁴⁵⁶⁷⁸⁹√])1(?=[√∛π])/g, "$1")
      .replace(/(^|[=+−×÷(:<>≤≥±] ?|\band |\bor |· |, )1(?=[a-zA-Z](?![a-zA-Z]))/g, "$1");
  }
  return s.replace(ONE_THING, (m, a, sp, w, at, all) => (NAMED.test(all.slice(0, at + a.length)) ? m : `${a}1${sp}${MANY[w]}`))
    .replace(ARTICLE, (m, b, a, at, all) => (a === "A" && /\w[ \u00a0]$/.test(all.slice(0, at + b.length)) ? m : `${b}${a}n `)).replace(AN_WRONG, "$1$2 ")
    .replace(/(\$\d[\d ,]*\.\d)(?![\d%])/g, x => `${x}0`)
    .replace(/\d+\.\d*?(?:0{6,}|9{6,})\d{0,4}(?!\d)/g, x => (x.length > 12 ? String(Number(Number(x).toPrecision(12))) : x));
}

/* 3 × −9, 2 + −4  →  3 × (−9), 2 + (−4): a sign never follows a sign (not before a power: −3² is not (−3)²) */
const bracketed = s => (typeof s === "string" ? s.replace(/([+−×÷]) −(\d+(?:\.\d+)?|[a-z](?![a-z]))(?![\d⁰¹²³⁴⁵⁶⁷⁸⁹⁻(/]|\[\[)/g, "$1 (−$2)") : s);

/* a whole question: its prompt, its working and its parts (the answer keeps its form: only "1 parts" and "$24.5" change) */
export function tidyQuestion(q) {
  const alg = ALGEBRA.test(`${q.topic || ""}`);
  const words = v => tidyWords(v, alg), part = p => {
    if (!p || typeof p !== "object") return p;
    if (typeof p.prompt === "string") p.prompt = words(p.prompt);
    if (Array.isArray(p.working)) p.working = p.working.map(w => bracketed(words(w)));
    if (typeof p.answer === "string") p.answer = tidyWords(p.answer, false);
    return p;
  };
  part(q);
  if (Array.isArray(q.subparts)) q.subparts.forEach(part);
  return q;
}
