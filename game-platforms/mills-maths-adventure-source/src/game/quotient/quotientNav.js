import {
  STATIONS, stationOf, activeStations, medalFor, medalRank, stationPlayable, readSettings, allBestsQ, sanctumOpenQ,
  sanctumProgress,
} from "../../data/quotient/quotientTables.js";
import { isAdminMode } from "../../data/adminMode.js";

/**
 * Small helpers the world uses (interaction.js): which station a host opens,
 * and what the Sealed Sanctum's door says.
 */

/** A host's id suffix ("anchors" | "halving" | … | a trial key) → the station to open. */
export function familyNextStation(id) {
  if (stationOf(id) && stationOf(id).kind === "trial") return id;
  const settings = readSettings();
  const bests = allBestsQ();
  const admin = isAdminMode();
  const fam = activeStations(settings).filter((s) => s.family === id);
  if (!fam.length) return STATIONS[0].key;
  const m = (s) => medalRank(medalFor(s, bests[s.key] || 0, settings));
  const playable = fam.filter((s) => stationPlayable(s.key, { bests, admin, settings }));
  return (playable.find((s) => m(s) < 1) || playable.find((s) => m(s) < 3) || playable[0] || fam[0]).key;
}

/** The Sealed Sanctum's door: open, or the sockets + what opens it. */
export function quotientSanctumLines() {
  const settings = readSettings();
  if (sanctumOpenQ({ settings, admin: isAdminMode() })) {
    return [
      "The great ÷ door stands open! 🔓 Every socket glows with a medal.",
      "Four Sanctum Trials wait inside: Missing Pieces, Remainder Run, Big Facts and the Fact Family Finale.",
    ];
  }
  const p = sanctumProgress({ settings });
  return [
    "A great bronze door, sealed with a golden ÷. Its sockets light up as you win medals at the Quotient stations.",
    "Win at least a 🥉 bronze on every Quotient station and the Sanctum will open.",
    `🥉 ${p.have} / ${p.need}`,
  ];
}
