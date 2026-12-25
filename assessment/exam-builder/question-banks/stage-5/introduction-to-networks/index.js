/*
  MMT Exam Builder — Stage 5 Introduction to Networks Question Bank
  ------------------------------------------------------------------
  Save as:

  question-banks/stage-5/introduction-to-networks/index.js

  Requires:
  - engines/networks/network-engine.js
*/

import { generateFromRegistry } from "../../_shared/bank-helpers.js";
import { VARIED_GENERATORS } from "./varied.js";
import { EXTRA_NET_TYPES, EXTRA_NET_GENERATORS } from "./extra-types.js";

const TYPE_LIST = [
  { id: "network-definition", label: "Network, graph, vertex and edge definitions" },
  { id: "real-world-applications", label: "Real-world applications of networks" },
  { id: "vertices-edges-degree", label: "Identify vertices, edges and degree" },
  { id: "same-graph-different-drawings", label: "Same graph drawn in different ways" },
  { id: "planar-and-non-planar", label: "Planar and non-planar graphs" },
  { id: "faces-and-euler-formula", label: "Faces and Euler’s formula" },
  { id: "connected-walk-trail-path-cycle", label: "Connected graphs, walks, trails, paths, circuits and cycles" },
  { id: "eulerian-trails-circuits", label: "Eulerian trails and circuits: every edge exactly once" },
  { id: "konigsberg-bridges", label: "Königsberg bridges problem" }
];
TYPE_LIST.push(...EXTRA_NET_TYPES);

const GENERATORS = { ...VARIED_GENERATORS, ...EXTRA_NET_GENERATORS };

export function getIntroductionToNetworksQuestionTypes() {
  return TYPE_LIST;
}

export function generateIntroductionToNetworksQuestions({ count = 8, allowedTypes = null } = {}) {
  const all = !Array.isArray(allowedTypes) || !allowedTypes.length;   // an empty list has always meant every type in this bank
  return generateFromRegistry({ typeList: TYPE_LIST, generators: GENERATORS, count, allowedTypes: all ? null : allowedTypes });
}
