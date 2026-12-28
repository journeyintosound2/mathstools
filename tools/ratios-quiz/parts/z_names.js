/* =====================================================================
   NAMES — what a kind of question is called on the certificate and in
   the teacher's reports, and what each level says.
   ===================================================================== */
const CAT_NAMES = {
  "cs-rat":"Writing a ratio in the order of the words", "cs-cmp":"How many times as much", "cs-same":"Ratios that are the same", "cs-simp":"Simplest form", "cs-unit":"Ratios with different units", "cs-part":"A part of what?", "cs-mix":"Comparing two mixes", "cs-mis":"Ratios: explaining what is true",
  "rp-where":"Which boxes the amount goes with", "rp-share":"Sharing an amount", "rp-part":"One part is known", "rp-gap":"The difference is known", "rp-mix":"Mixing in a ratio", "rp-chg":"When a ratio changes", "rp-scl":"Scales on plans and maps", "rp-mis":"Ratio problems: explaining what is true",
  "ru-rr":"Ratio or rate?", "ru-wr":"What a rate says, and its units", "ru-one":"What goes with 1", "ru-use":"Using a rate", "ru-unit":"The same rate in different units", "ru-kms":"km/h and m/s", "ru-mis":"Rates: explaining what is true",
  "br-buy":"Best buys", "br-spd":"Speed, distance and time", "br-rate":"Rates that people use", "br-is":"Is it a rate at all?", "br-mis":"Rate problems: explaining what is true",
  "dt-read":"Reading a distance–time graph", "dt-spd":"Speed from a graph", "dt-sty":"Graphs and stories", "dt-draw":"Drawing a distance–time graph", "dt-avg":"The whole trip", "dt-mis":"Distance–time graphs: explaining what is true"
};
const SUB = {
  cs:"Ten questions about comparing with ratios: how many times as much, the order of the words, ratios that are the same, simplest form, and a part of what.",
  rp:"Ten questions about ratio problems. Find which boxes the amount goes with, then what one box is worth. Everything else follows.",
  ru:"Ten questions about rates: ratio or rate, what goes with 1, using a rate, and the same rate in different units.",
  br:"Ten questions about using rates. Make one amount the same to compare two packets, find a distance, a time or a speed, and check that it is a rate at all.",
  dt:"Ten questions about distance–time graphs: read them, find speeds, match them with stories, and draw them.",
  mix:"Ten questions from the whole topic: four on ratios, and six on rates and distance–time graphs."
};
const DESC = {
  cs:{ sweet:"Count, colour and join boxes. The model sits beside you.", mild:"How many times as much, simplest form, a part of the whole, and a mistake to find.", medium:"Different units, decimals, three amounts, and fractions turned back into ratios.", spicy:"Fractions, four drinks to put in order, two that grew by the same amount, and make your own." },
  rp:{ sweet:"Put the amount where it goes, then find one box. The model sits beside you.", mild:"Share an amount, or start from one part or the difference. Then mixes, plans and a mistake to find.", medium:"Three people, smaller units, maps, what runs out first, and what happens when more join.", spicy:"The total or the ratio has to be found first. Before and after, find a scale, and make a total that works." },
  ru:{ sweet:"Whole numbers, with the amounts lined up beside you. One unit changes at a time.", mild:"Dollars and cents, tables, and a rate for a longer or shorter time.", medium:"Halves and quarters, both of the 1s, and km/h to m/s.", spicy:"m/s to km/h, speeds in three different units, mend a pair that doesn’t belong, and make your own." },
  br:{ sweet:"A small packet and a big one, trips of whole hours, and rates such as heartbeats.", mild:"Find what 100 g costs, for both. Trips with half hours, and stories where doubling doesn’t work.", medium:"Choose what to make the same: the size or the money. Trips in minutes, and food that goes off.", spicy:"Special offers, there and back at two speeds, something to pay first, and two rates in one story." },
  dt:{ sweet:"Read the graph, find the stop, and match it with a story.", mild:"Read between the numbers, find the speed of one part, and spot a graph that can’t be a trip.", medium:"Draw a trip by dragging its points. Two people, and the average for the whole trip.", spicy:"Draw a trip from its speeds, or make one up that fits. The way home, and when two people meet." },
  mix:{ sweet:"Every idea in the topic, with whole numbers and the model beside you.", mild:"Tables, hundredths and half hours, from the whole topic.", medium:"Say why first, choose your own way, and draw a graph.", spicy:"More than one step, make your own, and explain what is true." }
};
