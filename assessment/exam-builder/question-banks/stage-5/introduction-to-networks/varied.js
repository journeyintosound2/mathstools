/*
  Mills Maths Tools — Introduction to Networks: the nine core types
  ------------------------------------------------------------------
  question-banks/stage-5/introduction-to-networks/varied.js

  The first version of this bank had three or four fixed questions for each
  type. Here every one is made from a random graph (graphs.js), so a paper
  can ask for ten and get ten different ones (25 December 2026).

  Conventions, the same as the networks tools and quizzes:
  - graph and network mean the same thing
  - the degree of a vertex counts edge ends, so a loop counts twice
  - a path never visits a vertex twice
  - the outside region is a face
  - never "trail, circuit or neither?": an Eulerian circuit IS an Eulerian
    trail. Ask whether every edge can be used exactly once, and then
    whether you finish where you started.
*/
import { SPACE_SIZES, randInt, choice, shuffle, makeQuestion } from "../../_shared/bank-helpers.js";
import { QUESTION_KINDS } from "../../../schemas/question.schema.js";
import { L, LEFT, RIGHT, range, degreesOf, oddOf, joinedIn, plusEdge, minusEdge, edgeName, listOf, lettersOf, degreeText, piecesOf, crossingsOf, ringPlaces, placesFor, connectedGraph, drawnGraph, eulerRoute, walkNamed, walkText, pictureOf } from "./graphs.js";

const TOPIC = "Introduction to Networks";
const q = ({ answerDiagram, diagramSpace, ...spec }) => {
  if (spec.subparts) spec.subparts = spec.subparts.map(p => ({ space: SPACE_SIZES.SMALL, ...p }));
  const out = makeQuestion(TOPIC, { ...spec, tags: ["stage-5", "networks", "introduction-to-networks", spec.type] });
  if (answerDiagram) out.answerDiagram = answerDiagram;
  if (diagramSpace) out.diagramSpace = diagramSpace;
  return out;
};
const net = (diagramType, config = {}) => ({ engine: "network-engine", config: { diagramType, ...config } });
const one = (G, P, o) => net("graph", { graph: pictureOf(G, P, o) });
const two = (A, B, titles) => net("graph-pair", { graphs: [{ title: titles[0], graph: A }, { title: titles[1], graph: B }] });
const facesIn = (v, e) => 2 - v + e;
const edgeList = G => G.E.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(edgeName).join(", ");
const count = (n, w, ws) => `${n} ${n === 1 ? w : ws || w + "s"}`;
/* the pool in turn, so that a paper with three of a type gets three different ones */
const deal = {};
const next = (key, list) => { if (!deal[key] || !deal[key].length) deal[key] = shuffle(range(list.length)); return list[deal[key].pop()]; };
const mc = (type, [prompt, answer, wrong, why]) => q({ type, kind: QUESTION_KINDS.MULTIPLE_CHOICE, marks: 1, prompt, choices: shuffle([answer, ...wrong]), answer, working: [why], space: SPACE_SIZES.NONE });

/* ---------- the words ----------
   A right answer never starts with “A …”: the whole-topic worksheet would read it as “option A”. */
const WORDS = [
  ["Which statement best describes a graph, or network, in mathematics?", "Vertices joined by edges", ["A list of numbers in order", "A scale drawing of a real object", "A table of inputs and outputs"], "The things are the vertices, and the edges show which of them are joined."],
  ["In a network, what is another name for a vertex?", "Node", ["Face", "Cycle", "Degree"], "Vertex and node mean the same thing."],
  ["What does an edge of a network show?", "That two vertices are joined", ["How far apart two vertices are", "How many vertices there are", "Which vertex is the biggest"], "An edge says only that two things are joined. Its length means nothing."],
  ["What is the degree of a vertex?", "The number of edge ends at the vertex", ["The number of vertices in the network", "The angle between two edges at the vertex", "The length of its longest edge"], "Count the ends of edges at the vertex. A loop has two ends there."],
  ["Which of these changes a network?", "Taking out one of its edges", ["Moving one of its vertices on the page", "Drawing one of its edges as a curve", "Drawing it upside down"], "A network is only what is joined to what. Moving things on the page doesn’t change that."],
  ["What is the difference between a graph and a network?", "None: they are two words for the same thing", ["A graph has axes, and a network doesn’t", "A network is always about computers", "A graph has no edges"], "In this topic, graph and network mean the same: vertices joined by edges."],
  ["An edge joins a vertex to itself. What is it called?", "Loop", ["Path", "Bridge", "Face"], "A loop starts and ends at the same vertex, so it adds 2 to that vertex’s degree."],
  ["What does it mean for a network to be connected?", "You can get from any vertex to any other along the edges", ["Every vertex is joined to every other vertex", "None of its edges cross", "Every vertex has the same degree"], "Connected means in one piece."],
  ["In a drawing of a network, two edges cross and there is no dot where they cross. What does that show?", "Nothing: a crossing isn’t a vertex", ["There is an extra vertex there", "The two edges are really one edge", "The network isn’t connected"], "Only the dots are vertices."]
];
const networkDefinition = () => mc("network-definition", next("words", WORDS));

/* ---------- around us ---------- */
const AROUND = [
  ["In a network of friendships, what does each edge show?", "Two people who are friends", ["One person", "How many messages were sent", "How long they have been friends"], "The people are the vertices. An edge joins two of them if they are friends."],
  ["In a network of friendships, what does the degree of a vertex show?", "How many friends that person has", ["How old that person is", "How many people are in the network", "Who that person likes the most"], "Each edge at the vertex goes to one friend."],
  ["A network shows which towns have a train line between them. What do the vertices stand for?", "The towns", ["The train lines", "The trains", "The tickets"], "The things that are joined are the vertices. The lines that join them are the edges."],
  ["A network shows which computers in an office are joined by a cable. What do the edges stand for?", "The cables", ["The computers", "The people", "The offices"], "The computers are the vertices, and the cables join them."],
  ["A supply chain has a farm, a factory, a warehouse and three shops. In its network, what would the edges stand for?", "Delivery runs between two places", ["The places", "The number of trucks", "The price of the food"], "The places are the vertices. An edge joins two places if there is a delivery run between them."],
  ["A network shows which islands have a ferry between them. Which of these can’t it tell you?", "How long each ferry trip takes", ["How many islands there are", "Which islands you can reach without changing ferries", "Which island has the most ferries"], "A network says only what is joined to what."],
  ["A website is drawn as a network, with an edge between two pages if there is a link between them. One page has degree 5. What does that mean?", "It has links with five other pages", ["Five people have read it", "It has five pictures", "It is the fifth page of the website"], "Each edge at the vertex is a link with one other page."],
  ["In a chess club, an edge joins two players if they have played each other. Ben’s vertex has degree 0. What does that mean?", "Ben hasn’t played anyone yet", ["Ben has lost every game", "Ben has won every game", "Ben isn’t in the club"], "No edges at his vertex means that he has played nobody."],
  ["An electricity network has a vertex for each place and an edge for each power line. One line breaks, and the network is in two pieces. What does that mean?", "Some places can’t get power from the other piece", ["Every place loses its power", "Two of the lines cross", "The lines are too long"], "If there is no way along the edges from the power station to a place, no power can get there."],
  ["Which of these would a network show best?", "Which roads join the towns in a region", ["The heights of the students in a class", "The temperature each hour for a day", "How much rain fell each month"], "A network is for things that are joined in pairs."]
];
const applications = () => mc("real-world-applications", next("around", AROUND));

/* ---------- vertices, edges and degree ---------- */
function verticesEdgesDegree() {
  const kind = next("ved", ["count", "one", "all", "odd", "loop", "double"]);
  if (kind === "count") { const { G, P } = drawnGraph([[5, 7], [6, 8], [6, 9], [7, 9]], { lo: 0, hi: 2 }), v = G.n, e = G.E.length; return q({ type: "vertices-edges-degree", marks: 2, prompt: "For the network shown, write down the number of vertices and the number of edges.", diagram: one(G, P), answer: `${v} vertices and ${e} edges`, working: [`There are ${v} vertices, one for each letter.`, `There are ${e} edges.${crossingsOf(G, P) ? " Where two edges cross there is no vertex." : ""}`], space: SPACE_SIZES.SMALL }); }
  if (kind === "all" || kind === "odd") {
    const { G, P } = drawnGraph([[5, 6], [5, 7], [6, 8]], { ok: g => { const o = oddOf(g).length; return o > 0 && o < g.n; } }), odd = oddOf(G), e = G.E.length;
    return kind === "all" ? q({ type: "vertices-edges-degree", marks: 3, prompt: "Find the degree of every vertex of the network shown. Then use your answers to work out the number of edges.", diagram: one(G, P), answer: `${degreeText(G)}; ${e} edges`, working: [`The degrees add to ${2 * e}. Every edge has two ends, so there are ${2 * e} ÷ 2 = ${e} edges.`], space: SPACE_SIZES.MEDIUM, mcEligible: false })
      : q({ type: "vertices-edges-degree", marks: 2, prompt: "Which vertices of the network shown have an odd degree?", diagram: one(G, P), answer: lettersOf(odd), working: [`The degrees are ${degreeText(G)}.`], space: SPACE_SIZES.SMALL, mcEligible: false });
  }
  for (let t = 0; t < 200; t++) {
    const { G: G0, P } = drawnGraph([[4, 4], [4, 5], [5, 5], [5, 6]], {}), v = randInt(0, G0.n - 1); let G = G0;
    if (kind === "loop") G = plusEdge(G0, [v, v]);
    if (kind === "double") { const e = G0.E.find(x => x.includes(v)); G = plusEdge(G0, e); }
    const d = degreesOf(G)[v]; if (d < 2) continue;
    return q({ type: "vertices-edges-degree", marks: 1, prompt: `For the network shown, find the degree of vertex ${L[v]}.`, diagram: net("degree-graph", { graph: pictureOf(G, P), vertex: L[v] }), answer: String(d), working: [`Count the edge ends at ${L[v]}: there are ${d}.${kind === "loop" ? " The loop has two ends, and both are there." : kind === "double" ? " Count both of the edges that go to the same place." : ""}`], space: SPACE_SIZES.SMALL, mcDistractors: [d - 1, d + 1, G.n, G.E.length].filter(x => x !== d && x >= 0).map(String) });
  }
  return null;
}

/* ---------- the same graph, drawn differently ---------- */
/* a second drawing that looks different */
function redrawn(G, P) { for (let t = 0; t < 60; t++) { const Q = placesFor(G, 0, 2, 60); if (Q && range(G.n).filter(v => Math.hypot(Q[v][0] - P[v][0], Q[v][1] - P[v][1]) > 0.3).length >= G.n - 1) return Q; } return null; }
function sameGraph() {
  const kind = next("same", ["why", "list", "not", "degree", "why"]);
  for (let t = 0; t < 80; t++) {
    const { G, P } = drawnGraph([[4, 5], [5, 6], [5, 7]], { hi: 1 }), same = kind === "why" || kind === "list"; let H = G;
    if (kind === "not") { const gaps = []; for (let a = 0; a < G.n; a++) for (let b = a + 1; b < G.n; b++) if (!joinedIn(G, a, b)) gaps.push([a, b]); if (!gaps.length) continue; const i = randInt(0, G.E.length - 1); H = plusEdge(minusEdge(G, i), choice(gaps)); }
    if (kind === "degree") { H = connectedGraph(G.n, G.E.length); if (!H || [...degreesOf(H)].sort().join() === [...degreesOf(G)].sort().join()) continue; }
    const Q = redrawn(H, P); if (!Q) continue;
    const blank = kind === "degree", dia = two(pictureOf(G, P, { box: LEFT, blank }), pictureOf(H, Q, { box: RIGHT, blank }), ["Drawing 1", "Drawing 2"]);
    if (kind === "why") return q({ type: "same-graph-different-drawings", marks: 2, prompt: "The two diagrams show the same graph, drawn in different ways. Explain how you know that it is the same graph.", diagram: dia, answer: `The same pairs of vertices are joined in both: ${edgeList(G)}. Only the places of the vertices have changed.`, working: ["A graph is only which vertices are joined. Where they are on the page makes no difference."], space: SPACE_SIZES.MEDIUM, mcEligible: false });
    if (kind === "list") return q({ type: "same-graph-different-drawings", marks: 2, prompt: "List the edges of each drawing. Are they the same graph?", diagram: dia, answer: `Yes. In both, the edges are ${edgeList(G)}.`, working: ["The lists are the same, so the same vertices are joined."], space: SPACE_SIZES.MEDIUM, mcEligible: false });
    if (kind === "not") { const x = G.E.find(e => !joinedIn(H, ...e)), y = H.E.find(e => !joinedIn(G, ...e)); return q({ type: "same-graph-different-drawings", marks: 2, prompt: "Are these two drawings of the same graph? Give a reason.", diagram: dia, answer: `No. ${edgeName(x)} is an edge in Drawing 1 but not in Drawing 2, and ${edgeName(y)} is an edge only in Drawing 2.`, working: ["Check the edges one at a time. Moving a vertex never changes what it is joined to."], space: SPACE_SIZES.MEDIUM, mcEligible: false }); }
    const ds = g => [...degreesOf(g)].sort((a, b) => b - a).join(", ");
    return q({ type: "same-graph-different-drawings", marks: 2, prompt: "Could these be two drawings of the same graph? Use the degrees of the vertices to give a reason.", diagram: dia, answer: `No. The degrees are ${ds(G)} in Drawing 1, and ${ds(H)} in Drawing 2.`, working: ["Moving a vertex never changes its degree, so the same graph always has the same degrees."], space: SPACE_SIZES.MEDIUM, mcEligible: false });
  }
  return null;
}

/* ---------- planar? ---------- */
const all5 = () => { const E = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) E.push([a, b]); return { n: 5, E }; }, houses = () => ({ n: 6, E: [0, 1, 2].flatMap(a => [3, 4, 5].map(b => [a, b])) });
const rows = [[0, 0.04], [0.5, 0.04], [1, 0.04], [0, 0.96], [0.5, 0.96], [1, 0.96]];
/* a graph that is planar, first drawn with nothing crossing, then with some of it crossing */
function tangled() { for (let t = 0; t < 80; t++) { const { G, P } = drawnGraph([[5, 7], [5, 8], [6, 8]], {}), Q = placesFor(G, 1, 3, 200); if (Q) return { G, flat: P, P: Q, c: crossingsOf(G, Q) }; } return null; }
const PLANAR = [
  ["What does it mean for a graph to be planar?", "It can be drawn in the plane so that no two edges cross.", ["It has been drawn with no curved edges.", "Every one of its vertices has the same degree.", "It has more vertices than edges."], "Planar is about whether it can be drawn like that, not about one drawing."],
  ["What does it mean for a graph to be non-planar?", "It can never be drawn in the plane without some edges crossing.", ["Some of its edges cross in one drawing of it.", "It has more edges than vertices.", "It is in more than one piece."], "One drawing with crossings isn’t enough. Every drawing has to have them."]
];
function planar() {
  const kind = next("planar", ["redraw", "never", "words", "redraw", "less", "tried"]), type = "planar-and-non-planar";
  if (kind === "words") { const [prompt, answer, wrong, why] = next("planarw", PLANAR); return q({ type, marks: 1, prompt, answer, working: [why], space: SPACE_SIZES.SMALL, mcDistractors: wrong }); }
  if (kind === "never") {
    const k5 = Math.random() < 0.5, G = k5 ? all5() : houses(), P = k5 ? shuffle(ringPlaces(5)) : rows;
    return q({ type, marks: 2, prompt: k5 ? "In the graph shown, all five vertices are joined to each other. Is it planar? What does that mean?" : "In the graph shown, each of A, B and C is joined to each of D, E and F. Is it planar? What does that mean?", diagram: one(G, P), answer: "No, it is non-planar: however it is drawn, at least two edges cross.", working: ["Moving the vertices gets rid of some of the crossings, but never all of them."], space: SPACE_SIZES.MEDIUM, mcEligible: false });
  }
  if (kind === "less") {
    const G = all5(), i = randInt(0, 9), H = minusEdge(G, i), P = shuffle(ringPlaces(5)), Q = placesFor(H, 0, 0, 4000); if (!Q) return null;
    return q({ type, marks: 2, prompt: `The graph shown is non-planar. Take out the edge ${edgeName(G.E[i])}. Is the graph planar now? Draw it to show how you know.`, diagram: one(G, P), diagramSpace: { size: "medium", label: "Your drawing" }, answer: `Yes. Without ${edgeName(G.E[i])} it can be drawn with no edges crossing.`, answerDiagram: one(H, Q), working: ["One drawing with no crossings is enough to show that a graph is planar."], space: SPACE_SIZES.SMALL, mcEligible: false });
  }
  const z = tangled(); if (!z) return null;
  if (kind === "tried") return q({ type, marks: 2, prompt: `${choice(["Sam", "Mia", "Leo", "Ava", "Kai", "Zara"])} says, “This graph isn’t planar, because some of its edges cross.” Is that right? Give a reason.`, diagram: one(z.G, z.P), answer: "No. They cross in this drawing, but the graph can be drawn again so that no edges cross, so it is planar.", answerDiagram: one(z.G, z.flat), working: ["A graph is planar if it can be drawn with no edges crossing."], space: SPACE_SIZES.MEDIUM, mcEligible: false });
  return q({ type, marks: 3, prompt: `The drawing of this graph has ${count(z.c, "crossing")}. Draw the graph again with no edges crossing. What does your drawing show about the graph?`, diagram: one(z.G, z.P), diagramSpace: { size: "medium", label: "Your drawing" }, answer: "The graph is planar.", answerDiagram: one(z.G, z.flat), working: ["Keep the same joins, and move the vertices.", `The edges are ${edgeList(z.G)}.`], space: SPACE_SIZES.SMALL, mcEligible: false });
}

/* ---------- faces and Euler's formula ---------- */
function euler() {
  const kind = next("euler", ["count", "f", "count", "v", "e", "faces", "could", "degrees"]), type = "faces-and-euler-formula";
  if (kind === "count" || kind === "faces") {
    const { G, P } = drawnGraph([[4, 5], [5, 6], [5, 7], [6, 7], [6, 8], [7, 9]], { most: 5 }), v = G.n, e = G.E.length, f = facesIn(v, e);
    if (kind === "faces") return q({ type, marks: 1, prompt: "How many faces does this drawing of a planar graph have?", diagram: one(G, P), answer: String(f), working: [`${f - 1} inside, and the outside: ${f} faces.`, `Check: v − e + f = ${v} − ${e} + ${f} = 2.`], space: SPACE_SIZES.SMALL, mcDistractors: [f - 1, f + 1, v, e].map(String) });
    return q({ type, marks: 3, prompt: "For the planar graph shown, write down v, e and f. Then show that Euler’s formula, v − e + f = 2, is true for it.", diagram: one(G, P), answer: `v = ${v}, e = ${e}, f = ${f}, so ${v} − ${e} + ${f} = 2`, working: [`There are ${v} vertices, ${e} edges and ${f} faces, counting the outside.`, `v − e + f = ${v} − ${e} + ${f} = 2`], space: SPACE_SIZES.MEDIUM });
  }
  const v = randInt(5, 14), e = randInt(v + 1, Math.min(3 * v - 6, v + 9)), f = facesIn(v, e);
  if (kind === "could") {
    const yes = Math.random() < 0.4, g = yes ? f : Math.max(2, f + choice([-1, 1, 2])), t = v - e + g;
    return q({ type, marks: 2, prompt: `Could a planar graph in one piece have ${v} vertices, ${e} edges and ${g} faces? Give a reason.`, answer: g === f ? `Yes: ${v} − ${e} + ${g} = 2.` : `No: ${v} − ${e} + ${g} = ${t < 0 ? "−" + -t : t}, and it has to be 2.`, working: ["Euler’s formula: v − e + f = 2 for every planar graph in one piece."], space: SPACE_SIZES.SMALL, mcEligible: false });
  }
  if (kind === "degrees") {
    const [n, d] = choice([[4, 3], [6, 3], [8, 3], [10, 3], [12, 3], [20, 3], [6, 4], [8, 4], [9, 4], [10, 4], [12, 5]]), m = n * d / 2, k = facesIn(n, m);
    return q({ type, marks: 2, prompt: `A planar graph in one piece has ${n} vertices, and every vertex has degree ${d}. How many faces does it have?`, answer: `${k} faces`, working: [`${n} × ${d} = ${n * d} edge ends, so there are ${m} edges.`, `${n} − ${m} + f = 2, so f = ${k}.`], space: SPACE_SIZES.MEDIUM, mcDistractors: [`${m - n} faces`, `${k - 1} faces`, `${m} faces`] });
  }
  const give = { f: `${v} vertices and ${e} edges`, v: `${f} faces and ${e} edges`, e: `${v} vertices and ${f} faces` }[kind], word = { f: "faces", v: "vertices", e: "edges" }[kind], ans = { f, v, e }[kind], sub = { f: `${v} − ${e} + f = 2`, v: `v − ${e} + ${f} = 2`, e: `${v} − e + ${f} = 2` }[kind];
  const wrong = { f: [f - 1, f + 1, Math.abs(e - v), v + e - 2], v: [v - 1, v + 1, Math.abs(e - f), e + f - 2], e: [e - 1, e + 1, v + f, v + f + 2] }[kind];
  return q({ type, marks: 1, prompt: `A planar graph in one piece has ${give}. Use Euler’s formula to find the number of ${word}.`, answer: `${ans} ${word}`, working: ["v − e + f = 2", sub, `${kind} = ${ans}`], space: SPACE_SIZES.SMALL, mcDistractors: wrong.filter(x => x > 0 && x !== ans).map(x => `${x} ${word}`) });
}

/* ---------- connected, and the names of walks ---------- */
const MEANS = { walk: "an edge is used twice", trail: "no edge is used twice, but a vertex is visited twice", path: "no vertex is visited twice", circuit: "no edge is used twice and it ends where it started, but a vertex is visited twice on the way", cycle: "it ends where it started, and no other vertex is visited twice" };
const WALKW = [
  ["What is the difference between a walk and a trail?", "A trail never uses an edge twice. A walk can.", ["A trail visits every vertex. A walk doesn’t have to.", "A trail ends where it started. A walk doesn’t.", "A trail never visits a vertex twice. A walk can."], "Every trail is a walk."],
  ["What is the difference between a trail and a path?", "A path never visits a vertex twice. A trail can.", ["A path never uses an edge twice. A trail can.", "A path ends where it started. A trail doesn’t.", "A path uses every edge. A trail doesn’t have to."], "Every path is a trail."],
  ["What is the difference between a circuit and a cycle?", "A cycle visits no vertex twice on the way round. A circuit can.", ["A cycle ends where it started. A circuit doesn’t.", "A cycle can use an edge twice. A circuit can’t.", "A cycle uses every edge. A circuit doesn’t have to."], "Both end where they started, and neither uses an edge twice."],
  ["What is a walk in a graph?", "A sequence of vertices, each joined to the next one by an edge.", ["A route that uses every edge.", "A route that never visits a vertex twice.", "The shortest way from one vertex to another."], "A walk can use an edge or a vertex as often as you like."]
];
function walks() {
  const kind = next("walks", ["name", "connected", "names", "make", "words", "break"]), type = "connected-walk-trail-path-cycle";
  if (kind === "words") { const [prompt, answer, wrong, why] = next("walkw", WALKW); return q({ type, marks: 1, prompt, answer, working: [why], space: SPACE_SIZES.MEDIUM, mcDistractors: wrong }); }
  if (kind === "connected") {
    for (let t = 0; t < 200; t++) {
      const { G, P } = drawnGraph([[6, 6], [6, 7]], { hi: 2 }), a = connectedGraph(3, choice([2, 3])), b = connectedGraph(3, 3), H = { n: 6, E: a.E.concat(b.E.map(e => e.map(x => x + 3))) }, m = shuffle(range(6)); H.E = H.E.map(e => e.map(x => m[x]).sort());
      const Q = placesFor(H, 0, 3, 200); if (!Q) continue; const p = piecesOf(H).p, A = range(6).filter(x => p[x] === p[0]), B = range(6).filter(x => p[x] !== p[0]), swap = Math.random() < 0.5, g = pictureOf(G, P, { box: swap ? RIGHT : LEFT }), h = pictureOf(H, Q, { box: swap ? LEFT : RIGHT });
      return q({ type, marks: 2, prompt: "Which of these graphs is connected? Give a reason.", diagram: swap ? two(h, g, ["Graph 1", "Graph 2"]) : two(g, h, ["Graph 1", "Graph 2"]), answer: `Graph ${swap ? 2 : 1}: you can get from any vertex to any other. Graph ${swap ? 1 : 2} is in two pieces.`, working: [`In Graph ${swap ? 1 : 2}, ${lettersOf(A)} are one piece, and ${lettersOf(B)} are the other.`], space: SPACE_SIZES.MEDIUM, mcEligible: false });
    }
    return null;
  }
  if (kind === "break") {
    for (let t = 0; t < 200; t++) { const { G, P } = drawnGraph([[6, 6], [6, 7], [7, 8]], {}), cut = range(G.E.length).filter(i => piecesOf(minusEdge(G, i)).c > 1); if (cut.length !== 1) continue; const p = piecesOf(minusEdge(G, cut[0])).p, A = range(G.n).filter(x => p[x] === p[0]), B = range(G.n).filter(x => p[x] !== p[0]); return q({ type, marks: 1, prompt: "This graph is connected. Which one edge breaks it into two pieces if it is taken out?", diagram: one(G, P), answer: edgeName(G.E[cut[0]]), working: [`Without it, there is no way from ${lettersOf(A)} to ${lettersOf(B)}.`], space: SPACE_SIZES.SMALL, mcDistractors: shuffle(G.E.filter((e, i) => i !== cut[0])).slice(0, 3).map(edgeName) }); }
    return null;
  }
  for (let t = 0; t < 200; t++) {
    const { G, P } = drawnGraph([[5, 7], [6, 8], [6, 9]], { hi: 2 });
    if (kind === "make") { const c = walkNamed(G, "cycle", 3, 5), r = walkNamed(G, "trail", 4, 6), a = randInt(0, G.n - 1), b = range(G.n).find(x => x !== a && !joinedIn(G, a, x)); if (!c || !r || b === undefined) continue; let p = null; for (let k = 0; k < 40 && !p; k++) { const w = walkNamed(G, "path", 2, 4); if (w && w[0] === a && w[w.length - 1] === b) p = w; } if (!p) continue;
      return q({ type, marks: 3, prompt: "Use the letters of the graph shown to write down:", diagram: one(G, P), subparts: [{ label: "(a)", prompt: `a path from ${L[a]} to ${L[b]}`, marks: 1, answer: `For example, ${walkText(p)}`, working: ["No vertex is visited twice."] }, { label: "(b)", prompt: "a cycle", marks: 1, answer: `For example, ${walkText(c)}`, working: ["It ends where it started, and no other vertex is visited twice."] }, { label: "(c)", prompt: "a trail that is not a path", marks: 1, answer: `For example, ${walkText(r)}`, working: ["No edge is used twice, but a vertex is visited twice."] }], answer: `(a) ${walkText(p)}; (b) ${walkText(c)}; (c) ${walkText(r)}. There are others.`, working: [], space: SPACE_SIZES.SMALL, mcEligible: false }); }
    const size = { walk: [3, 5], trail: [4, 6], path: [3, 4], circuit: [6, 7], cycle: [3, 5] }, names = kind === "name" ? [choice(Object.keys(size))] : shuffle(Object.keys(size)).slice(0, 3), W = names.map(n => walkNamed(G, n, ...size[n])); if (W.some(w => !w)) continue;
    if (kind === "name") return q({ type, marks: 2, prompt: `On the graph shown, someone goes ${walkText(W[0])}. Which name says the most about this walk: walk, trail, path, circuit or cycle? Give a reason.`, diagram: one(G, P), answer: `${names[0][0].toUpperCase()}${names[0].slice(1)}: ${MEANS[names[0]]}.`, working: ["Is an edge used twice? Is a vertex visited twice? Does it end where it started?"], space: SPACE_SIZES.MEDIUM, mcEligible: false });
    return q({ type, marks: 3, prompt: "Give each of these walks on the graph shown the name that says the most about it: walk, trail, path, circuit or cycle.", diagram: one(G, P), subparts: W.map((w, i) => ({ label: `(${"abc"[i]})`, prompt: walkText(w), marks: 1, answer: names[i], working: [`${MEANS[names[i]][0].toUpperCase()}${MEANS[names[i]].slice(1)}.`] })), answer: names.map((n, i) => `(${"abc"[i]}) ${n}`).join("; "), working: [], space: SPACE_SIZES.SMALL, mcEligible: false });
  }
  return null;
}

/* ---------- every edge exactly once ---------- */
const EUL = [
  ["What is an Eulerian trail?", "A trail that uses every edge of the graph exactly once.", ["A trail that visits every vertex exactly once.", "A trail that ends where it started.", "The shortest trail between two vertices."], "It may visit a vertex more than once."],
  ["What makes an Eulerian trail an Eulerian circuit?", "It ends where it started.", ["It visits every vertex.", "It uses every edge twice.", "It has no crossings."], "An Eulerian circuit is an Eulerian trail that ends at the vertex where it started."],
  ["A connected graph has exactly two vertices of odd degree. Where does an Eulerian trail have to start?", "At one of the two odd vertices.", ["At any vertex.", "At the vertex with the biggest degree.", "At an even vertex."], "It starts at one of them and finishes at the other."]
];
function eulerian() {
  const kind = next("eulerian", ["ask", "ask", "words", "degrees", "ask", "fix"]), type = "eulerian-trails-circuits";
  if (kind === "words") { const [prompt, answer, wrong, why] = next("eulw", EUL); return q({ type, marks: 1, prompt, answer, working: [why], space: SPACE_SIZES.SMALL, mcDistractors: wrong }); }
  const say = odd => odd > 2 ? `No: ${odd} vertices have an odd degree, and only 2 of them could be the start and the finish.` : odd ? "Yes: exactly 2 vertices have an odd degree, one for the start and one for the finish." : "Yes: every vertex has an even degree.";
  const back = odd => odd > 2 ? "It can’t be done, so there is no finish." : odd ? "No: you start at one odd vertex and finish at the other." : "Yes: with no odd vertices, you always come back to the start.";
  const want = next("odd", [0, 2, 4, 2, 0, 4]);
  if (kind === "degrees") { for (let t = 0; t < 400; t++) { const G = connectedGraph(randInt(5, 7), randInt(6, 9), 5); if (!G || oddOf(G).length !== want) continue; const D = degreesOf(G).sort((a, b) => b - a); return q({ type, marks: 2, prompt: `A connected graph has vertices of degree ${listOf(D.map(String))}.`, subparts: [{ label: "(a)", prompt: "Can every edge be used exactly once in one walk? Give a reason.", marks: 1, answer: say(want), working: [] }, { label: "(b)", prompt: "If it can, do you finish where you started?", marks: 1, answer: back(want), working: [] }], answer: `(a) ${say(want)} (b) ${back(want)}`, working: [], space: SPACE_SIZES.SMALL, mcEligible: false }); } return null; }
  if (kind === "fix") { for (let t = 0; t < 200; t++) { const { G, P } = drawnGraph([[6, 7], [6, 8]], { ok: g => oddOf(g).length === 4 }), odd = oddOf(G), pairs = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (!joinedIn(G, odd[i], odd[j])) pairs.push([odd[i], odd[j]]); if (!pairs.length) continue; const r = eulerRoute(plusEdge(G, pairs[0])); return q({ type, marks: 3, prompt: "You can’t walk along every edge of this graph exactly once. Which one edge could you add, so that you can? Give a reason.", diagram: one(G, P), answer: pairs.length === 1 ? edgeName(pairs[0]) : `Any one of ${listOf(pairs.map(edgeName)).replace(/ and (?=[^ ]+$)/, " or ")}`, working: [`The odd vertices are ${lettersOf(odd)}. An edge between two of them makes both even, and that leaves 2.`, `With ${edgeName(pairs[0])}, one way is ${walkText(r)}.`], space: SPACE_SIZES.MEDIUM, mcEligible: false }); } return null; }
  const { G, P } = drawnGraph(want === 0 ? [[5, 6], [6, 7], [6, 8], [5, 8]] : [[5, 6], [5, 7], [6, 8], [6, 9]], { hi: want ? 1 : 3, ok: g => oddOf(g).length === want }), odd = oddOf(G), r = eulerRoute(G);
  return q({ type, marks: 3, prompt: "For the graph shown:", diagram: one(G, P), subparts: [
    { label: "(a)", prompt: "Can every edge be used exactly once in one walk? Give a reason.", marks: 1, answer: say(want), working: [`The degrees are ${degreeText(G)}.`] },
    { label: "(b)", prompt: "If it can, do you finish where you started?", marks: 1, answer: back(want), working: [] },
    { label: "(c)", prompt: "If it can, write down one way to do it.", marks: 1, answer: r ? `For example, ${walkText(r)}` : "It can’t be done.", working: r ? [odd.length ? `Start at ${L[odd[0]]} or ${L[odd[1]]}.` : "Start anywhere."] : [] }],
    answer: `(a) ${say(want)} (b) ${back(want)}${r ? ` (c) For example, ${walkText(r)}.` : ""}`, working: [`The degrees are ${degreeText(G)}.`], space: SPACE_SIZES.SMALL, mcEligible: false });
}

/* ---------- the bridges of Königsberg ---------- */
/* A the island, B the north side, C the south side, D the east side */
const KB = { n: 4, E: [[0, 1], [0, 1], [0, 2], [0, 2], [0, 3], [1, 3], [2, 3]] };
const KNAME = ["A", "B", "C", "D"];
function konigsberg() {
  const kind = next("kon", ["draw", "drop", "means", "add", "degrees", "home"]), type = "konigsberg-bridges", map = o => net("konigsberg", { mapOnly: true, ...(o || {}) }), room = { size: "medium", label: "Draw the network" }, S = SPACE_SIZES.MEDIUM;
  if (kind === "means") return q({ type, marks: 2, prompt: "The map shows the seven bridges of Königsberg. In a network of the map, what do the vertices and the edges stand for?", diagram: map(), answer: "Each vertex stands for a piece of land, and each edge stands for a bridge.", working: ["There are 4 pieces of land and 7 bridges."], space: S, mcDistractors: ["Each vertex stands for a bridge, and each edge stands for a piece of land.", "Each vertex stands for a person, and each edge stands for a bridge."] });
  if (kind === "degrees") return q({ type, marks: 2, prompt: "Find the degree of each vertex in a network of the seven bridges of Königsberg. What do you notice about them?", diagram: map(), answer: "A 5, B 3, C 3, D 3. They are all odd.", working: ["Count the bridges that end at each piece of land."], space: S, mcEligible: false });
  if (kind === "home") return q({ type, marks: 3, prompt: "What is the smallest number of new bridges Königsberg would need, so that people could cross every bridge exactly once and finish where they started? Say where they could go.", diagram: map(), answer: "2 bridges. For example, one from A to B, and one from C to D.", working: ["All four pieces of land have an odd number of bridges. One new bridge makes two of them even, so it takes two."], space: S, mcEligible: false });
  if (kind === "draw") return q({ type, marks: 3, prompt: "Draw a network of the seven bridges of Königsberg. Use it to explain why nobody could cross every bridge exactly once.", diagram: map(), diagramSpace: room, answer: "All four vertices have an odd degree (5, 3, 3 and 3), and only two of them could be the start and the finish.", answerDiagram: net("konigsberg", {}), working: ["Each piece of land is a vertex, and each bridge is an edge.", "Every time you go through a vertex you use two edge ends, so an odd vertex has to be the start or the finish."], space: SPACE_SIZES.SMALL, mcEligible: false });
  const drop = kind === "drop", e = drop ? choice(range(7)) : null, x = drop ? KB.E[e] : choice([[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]), G = drop ? minusEdge(KB, e) : plusEdge(KB, x), odd = oddOf(G);
  return q({ type, marks: 3, prompt: drop ? `The map shows Königsberg with one of its seven bridges, between ${KNAME[x[0]]} and ${KNAME[x[1]]}, taken away. Can the other six bridges be crossed exactly once each? If they can, where could you start?` : `Königsberg had the seven bridges on the map. An eighth bridge is built, between ${KNAME[x[0]]} and ${KNAME[x[1]]}. Can all eight be crossed exactly once each? If they can, where could you start?`, diagram: drop ? map({ drop: [e] }) : map(), answer: `Yes. Start at ${KNAME[odd[0]]} or ${KNAME[odd[1]]}, and finish at the other one.`, working: [`The numbers of bridges are now ${degreesOf(G).map((d, v) => `${KNAME[v]} ${d}`).join(", ")}.`, "Exactly two are odd: one is the start, and the other is the finish."], space: S, mcEligible: false });
}

const again = f => () => { for (let t = 0; t < 12; t++) { const z = f(); if (z) return z; } throw new Error("No question turned up"); };
export const VARIED_GENERATORS = Object.fromEntries(Object.entries({
  "network-definition": networkDefinition, "real-world-applications": applications, "vertices-edges-degree": verticesEdgesDegree, "same-graph-different-drawings": sameGraph, "planar-and-non-planar": planar,
  "faces-and-euler-formula": euler, "connected-walk-trail-path-cycle": walks, "eulerian-trails-circuits": eulerian, "konigsberg-bridges": konigsberg
}).map(([k, f]) => [k, again(f)]));
