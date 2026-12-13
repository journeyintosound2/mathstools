import { stationOf as qStationOf, stationPlayable as qPlayable, fastTrackOpen as qFast, medalFor as qMedalFor, readBest as qReadBest, sealDone as qSealDone, FAMILY as Q_FAMILY } from "../data/quotient/quotientTables.js";
import { getEncounter } from "../data/encounters.js";
import { stationOpen, medalFor, readTablesBest } from "../data/temple/templeTables.js";
import { isAdminMode } from "../data/adminMode.js";

/**
 * Decide which floating status badge an interactable should show, based on the
 * type of encounter it triggers and whether it has been completed.
 *
 * Returns: { icon, tone, label }
 *   icon   short text/emoji shown in the badge
 *   tone   drives the badge colour + whether it pulses (see CSS .tone-*)
 *   label  small caption under the name (optional)
 *
 * Pure and data-driven: add a new encounter type here (and a matching .tone-*
 * style) and every interactable using it picks up the indicator automatically.
 */
export function getInteractableStatus(data, completed) {
  const encounter = getEncounter(data.encounterId);
  const type = encounter?.type;
  // World map boards (2026-10-10) — a map, not a person.
  if (data.mapBoard) return { icon: "🗺️", tone: "reward", label: "Open the map" };
  // Every treasure chest (island, farm, snow, school): shut = treasure, open = opened.
  if (data.model === "chest") {
    return completed
      ? { icon: "🪙", tone: "claimed", label: "Opened" }
      : { icon: "✨", tone: "reward", label: "Treasure!" };
  }
  // The island friends' warm-ups (the journey, 2026-10-13).
  if (data.id === "pip" || data.id === "fern" || data.id === "alby") {
    return completed
      ? { icon: "✓", tone: "done", label: "Warm-up passed" }
      : { icon: "?", tone: "available", label: "Warm-up" };
  }

  // The Quotient Temple (2026-12-13): each stone shows its lock / fast track / medal.
  const qstone = /^qt-stone-([a-z0-9]+)$/.exec(data.id || "");
  if (qstone) {
    const key = qstone[1];
    const st = qStationOf(key);
    const admin = isAdminMode();
    if (!qPlayable(key, { admin })) return key === "d10" && !qSealDone() ? { icon: "➗", tone: "locked", label: "Learn the Seal first" } : { icon: "🔒", tone: "locked", label: "Locked" };
    const best = qReadBest(key);
    const m = qMedalFor(key, best);
    if (m) return { icon: { bronze: "🥉", silver: "🥈", gold: "🥇" }[m.id], tone: "done", label: `Best: ${best}` };
    if (qFast(key, { admin })) return { icon: "⚡", tone: "available", label: "Fast track" };
    return { icon: "⏱", tone: "available", label: best ? `Best: ${best}` : st && st.kind === "trial" ? "Sanctum trial" : "Division station" };
  }
  if (data.id === "qt-wall") return { icon: "🔢", tone: "reward", label: "Your square" };
  if (data.id === "qt-alby") return { icon: "🦉", tone: "info", label: "Next station" };
  if (data.id === "qt-scrolls") return { icon: "📜", tone: "info", label: "Strategy scrolls" };
  if (data.id === "qt-seal") return qSealDone() ? { icon: "✓", tone: "done", label: "Seal learnt" } : { icon: "➗", tone: "available", label: "Start here!" };
  const qhost = /^qt-host-([a-z0-9]+)$/.exec(data.id || "");
  if (qhost) {
    const trial = qStationOf(qhost[1]);
    if (trial) return { icon: "🔮", tone: "info", label: trial.name };
    const fam = Q_FAMILY[qhost[1]];
    return { icon: fam ? fam.icon : "➗", tone: "info", label: fam ? fam.name : "Division" };
  }

  // The Timestable Temple (2026-11-08): each stone shows its lock / medal.
  const stone = /^temple-stone-([a-z0-9]+)$/.exec(data.id || "");
  if (stone) {
    const key = stone[1];
    if (!stationOpen(key, undefined, isAdminMode())) return { icon: "🔒", tone: "locked", label: "Locked" };
    const best = readTablesBest(key);
    const m = medalFor(key, best);
    if (m) return { icon: { bronze: "🥉", silver: "🥈", gold: "🥇" }[m.id], tone: "done", label: `Best: ${best}` };
    return { icon: "⏱", tone: "available", label: best ? `Best: ${best}` : "Times-table station" };
  }
  if (data.id === "temple-wall") return { icon: "🔢", tone: "reward", label: "Your square" };
  if (data.id === "temple-dash") return { icon: "🐫", tone: "info", label: "Next station" };

  switch (type) {
    case "mathsChallenge":
      return completed
        ? { icon: "✓", tone: "done", label: "Completed" }
        : { icon: "?", tone: "available", label: "Maths challenge" };

    case "dialogue":
      return { icon: "💬", tone: "info", label: "Talk to me" };

    case "missionBoard":
      return { icon: "📋", tone: "reward", label: "Missions" };

    case "trophyBoard":
      return { icon: "🏆", tone: "reward", label: "Trophies" };

    case "treasure":
      return completed
        ? { icon: "🪙", tone: "claimed", label: "Opened" }
        : { icon: "✨", tone: "reward", label: "Treasure!" };

    case "gate":
      return { icon: "🔒", tone: "locked", label: "Locked" };

    case "battlePlaceholder":
      return { icon: "⚔", tone: "available", label: "Battle" };

    case "bossPlaceholder":
      return { icon: "♛", tone: "available", label: "Boss" };

    default:
      return { icon: "!", tone: "available", label: "" };
  }
}
