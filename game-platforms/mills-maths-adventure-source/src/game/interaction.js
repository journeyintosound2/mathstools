import { useSession, playerState } from "./sessionStore.js";
import { useProgress } from "../progress/store.js";
import { useUI } from "../ui/effects/uiStore.js";
import { getChain } from "../data/npcQuestChains.js";
import {
  mainQuestSnapshot,
  sageDialogue,
  npcDialogue,
  assignedMissionDialogue,
} from "../data/mainQuest.js";
import { routeForMission } from "../data/topicWorldRoutes.js";
import { isSchoolyardNpc, rollSchoolyardTopic } from "../data/schoolyard/schoolyardTopics.js";
import { isPlaygroundNpc, openPlaygroundForNpc, openBossExam } from "./schoolyard/playground/playgroundSession.js";
import { PLAYGROUND_CHALLENGES } from "../data/schoolyard/challenges/challengeList.js";
import { setSchoolyardMissionTopic } from "../data/missions.js";
import { useFarmChallenge } from "./farmChallengeStore.js";
import { useRoundUp } from "./roundUpStore.js";
import { useOrderParts } from "./orderPartsStore.js";
import { useCratePacking } from "./cratePackingStore.js";
import { useMilkSplitter } from "./milkSplitterStore.js";
import { useWeighStation } from "./weighStationStore.js";
import { useTradingPost } from "./tradingPostStore.js";
import { useVeggiePlot } from "./veggiePlotStore.js";
import { usePlankGap } from "./plankGapStore.js";
import { useFarmShop } from "./farmShopStore.js";
import { useSnowballRange } from "./snowballRangeStore.js";
import { useRinkGlide } from "./rinkGlideStore.js";
import { useGroveLights } from "./groveLightsStore.js";
import { useMeadowLevel } from "./meadowLevelStore.js";
import { useSledSlope } from "./sledSlopeStore.js";
import { useVillageSplit } from "./villageSplitStore.js";
import { useColonyPairs } from "./colonyPairsStore.js";
import { useCaveCrystals } from "./caveCrystalsStore.js";
import { useLodgeYard } from "./lodgeYardStore.js";
import { useAuroraLookout } from "./auroraLookoutStore.js";
import { farmRecordLines } from "../data/farm/farmRecords.js";
import { exitMagmaExcept, magmaStore } from "./magma/magmaActive.js";
import { exitJungleExcept, jungleStore } from "./jungle/jungleActive.js";
import { useTempleTables, useTempleUI } from "./temple/templeStore.js";
import { useQuotient, useQuotientUI, useQuotientLesson } from "./quotient/quotientStore.js";
import { familyNextStation, quotientSanctumLines } from "./quotient/quotientNav.js";
import { journeyTrack, useJourney } from "./journeyStore.js";
import { millsJourneyLines } from "../data/journey.js";
import { useChests } from "./chestStore.js";
import { quotientDoorProgress, quotientDoorOpen } from "../data/temple/templeTables.js";
import { isAdminMode as qtAdmin } from "../data/adminMode.js";

// Only one in-world challenge (farm OR snow) runs at a time — starting one
// exits the others.
function exitFarmChallengesExcept(keep) {
  if (keep !== "fence") useFarmChallenge.getState().exit();
  if (keep !== "roundup") useRoundUp.getState().exit();
  if (keep !== "order") useOrderParts.getState().exit();
  if (keep !== "crate") useCratePacking.getState().exit();
  if (keep !== "milk") useMilkSplitter.getState().exit();
  if (keep !== "weigh") useWeighStation.getState().exit();
  if (keep !== "trade") useTradingPost.getState().exit();
  if (keep !== "veggie") useVeggiePlot.getState().exit();
  if (keep !== "plank") usePlankGap.getState().exit();
  if (keep !== "shop") useFarmShop.getState().exit();
  if (keep !== "snowrange") useSnowballRange.getState().exit();
  if (keep !== "snowrink") useRinkGlide.getState().exit();
  if (keep !== "snowpines") useGroveLights.getState().exit();
  if (keep !== "snowmeadow") useMeadowLevel.getState().exit();
  if (keep !== "snowsled") useSledSlope.getState().exit();
  if (keep !== "snowvillage") useVillageSplit.getState().exit();
  if (keep !== "snowcolony") useColonyPairs.getState().exit();
  if (keep !== "snowcave") useCaveCrystals.getState().exit();
  if (keep !== "snowyard") useLodgeYard.getState().exit();
  if (keep !== "snowlights") useAuroraLookout.getState().exit();
  if (keep !== "tables") useTempleTables.getState().exit();
  if (keep !== "quotient") useQuotient.getState().exit();
  // Magma Multiples keys are the challenge keys themselves ("columns" …).
  exitMagmaExcept(keep);
  // Emerald Jungle keys too ("swap", "market" …).
  exitJungleExcept(keep);
}

// The random treasure chest gives a small coins bonus, once per session.
const CHEST_COINS = 15;
// Which chests are open (reactive — the 3D chest swings its lid open): game/TreasureChest.jsx.
// The Fraction Farm chest — its own once-per-session bonus, tracked separately.
const FARM_CHEST_COINS = 15;

/**
 * THE INTERACTION KEY is ENTER (2026-10-13 — Jeff: "change the interact
 * button from 'e' to 'enter' for all interactions"), the same key that goes
 * on through a conversation and opens the Achievements Wall. E still works
 * quietly for anyone who learnt it. A held key's auto-repeat never counts
 * (it would re-open a conversation the same press just closed).
 */
export const INTERACT_KEY_LABEL = "Enter";
export function isInteractKey(e) {
  if (!e || e.repeat || e.altKey || e.ctrlKey || e.metaKey) return false;
  return e.key === "Enter" || (typeof e.key === "string" && e.key.toLowerCase() === "e");
}
/** Is a key press going into a text box (answer box, MathLive, a form)? */
export function isTypingTarget(t) {
  if (!t) return false;
  const tag = (t.tagName || "").toLowerCase();
  return tag === "input" || tag === "textarea" || tag === "select" || tag === "math-field" || Boolean(t.isContentEditable);
}

/**
 * Run the interaction for an interactable — the single source of truth shared by
 * BOTH the keyboard (Enter) path in App.jsx AND the touch "Interact with X?"
 * confirm (W4-C). Opens the trophy room / the right progress-aware dialogue /
 * the assigned-mission dialogue / the NPC chain, or falls back to the object's
 * encounter. Reads all state via getState() so it works outside React.
 */
export function triggerInteraction(interactable) {
  if (!interactable) return;
  // Who you're talking to — the challenge card shows their face (MathsEncounter).
  playerState.lastHost = { id: interactable.id, name: interactable.name, model: interactable.model, at: Date.now() };

  // The random treasure chest (W6-B): a small coins bonus, once per session
  // (re-findable — it moves to a new spot each load).
  if (interactable.id === "chest") {
    const prog = useProgress.getState();
    const openDlg = useSession.getState().openDialogue;
    if (!useChests.getState().isOpen("chest")) {
      useChests.getState().open("chest");
      prog.awardRewards({ coins: CHEST_COINS });
      useUI.getState().pushToast({ type: "reward", icon: "🪙", title: "Treasure!", message: `You found ${CHEST_COINS} coins.` });
      openDlg({ speaker: "Treasure Chest", lines: [`You pry open the old chest… ${CHEST_COINS} shiny coins inside! ✨`] });
    } else {
      openDlg({ speaker: "Treasure Chest", lines: ["Empty now — you already grabbed the coins. Another chest will wash up next time!"] });
    }
    return;
  }

  // The Fraction Farm treasure chest — same idea, its own once-per-session bonus.
  if (interactable.id === "farm-chest") {
    const prog = useProgress.getState();
    const openDlg = useSession.getState().openDialogue;
    if (!useChests.getState().isOpen("farm-chest")) {
      useChests.getState().open("farm-chest");
      prog.awardRewards({ coins: FARM_CHEST_COINS });
      useUI.getState().pushToast({ type: "reward", icon: "🪙", title: "Treasure!", message: `You found ${FARM_CHEST_COINS} coins.` });
      openDlg({ speaker: "Treasure Chest", lines: [`Tucked behind the hay… ${FARM_CHEST_COINS} shiny coins! ✨`] });
    } else {
      openDlg({ speaker: "Treasure Chest", lines: ["Empty now — you already grabbed the coins. Another chest will turn up next visit!"] });
    }
    return;
  }

  // The Snowball Sums treasure chest — its own once-per-session bonus.
  if (interactable.id === "snow-chest") {
    const prog = useProgress.getState();
    const openDlg = useSession.getState().openDialogue;
    if (!useChests.getState().isOpen("snow-chest")) {
      useChests.getState().open("snow-chest");
      prog.awardRewards({ coins: FARM_CHEST_COINS });
      useUI.getState().pushToast({ type: "reward", icon: "🪙", title: "Treasure!", message: `You found ${FARM_CHEST_COINS} coins.` });
      openDlg({ speaker: "Treasure Chest", lines: [`Frozen shut… crack! ${FARM_CHEST_COINS} icy coins! ❄️`] });
    } else {
      openDlg({ speaker: "Treasure Chest", lines: ["Empty now — you already grabbed the coins. Another chest will turn up next visit!"] });
    }
    return;
  }

  // The Sunstone Desert's treasure chest — its own once-per-session bonus.
  if (interactable.id === "desert-chest") {
    const prog = useProgress.getState();
    const openDlg = useSession.getState().openDialogue;
    if (!useChests.getState().isOpen("desert-chest")) {
      useChests.getState().open("desert-chest");
      prog.awardRewards({ coins: FARM_CHEST_COINS });
      useUI.getState().pushToast({ type: "reward", icon: "🪙", title: "Treasure!", message: `You found ${FARM_CHEST_COINS} coins.` });
      openDlg({ speaker: "Treasure Chest", lines: [`Half-buried in the sand… ${FARM_CHEST_COINS} sun-warmed coins! ☀️`] });
    } else {
      openDlg({ speaker: "Treasure Chest", lines: ["Empty now — you already grabbed the coins. Another chest will turn up next visit!"] });
    }
    return;
  }

  // The Quotient Temple's chest, high on the Guardians' Court terrace.
  if (interactable.id === "qt-chest") {
    const prog = useProgress.getState();
    const openDlg = useSession.getState().openDialogue;
    if (!useChests.getState().isOpen("qt-chest")) {
      useChests.getState().open("qt-chest");
      prog.awardRewards({ coins: FARM_CHEST_COINS });
      useUI.getState().pushToast({ type: "reward", icon: "🪙", title: "Treasure!", message: `You found ${FARM_CHEST_COINS} coins.` });
      openDlg({ speaker: "Treasure Chest", lines: [`High on the guardians' terrace… ${FARM_CHEST_COINS} golden temple coins! ➗`] });
    } else {
      openDlg({ speaker: "Treasure Chest", lines: ["Empty now — you already grabbed the coins. Another chest will turn up next visit!"] });
    }
    return;
  }
  // The Sealed Sanctum's door (in the Great Hall): its sockets + what opens it.
  if (interactable.id === "qt-sanctum") {
    useSession.getState().openDialogue({ speaker: "The Sealed Sanctum", lines: quotientSanctumLines() });
    return;
  }
  // The Quotient Temple's door (in the desert): how close you are to opening it.
  if (interactable.id === "quotient-door") {
    const openDlg = useSession.getState().openDialogue;
    const p = quotientDoorProgress();
    if (quotientDoorOpen(undefined, qtAdmin())) {
      openDlg({ speaker: "Quotient Temple", lines: ["The great door stands open! ➗ Step through to explore the Quotient Temple."] });
    } else {
      openDlg({ speaker: "Quotient Temple", lines: [
        "A great door, sealed with a golden ÷. Fifteen sockets ring the doorway — one for each station.",
        "Win at least a 🥉 bronze on ALL fifteen Timestable Temple stations and the door will open.",
        `🥉 ${p.have} / ${p.need}`,
      ] });
    }
    return;
  }

  // The Playground's treasure chest — its own once-per-session bonus.
  if (interactable.id === "school-chest") {
    const prog = useProgress.getState();
    const openDlg = useSession.getState().openDialogue;
    if (!useChests.getState().isOpen("school-chest")) {
      useChests.getState().open("school-chest");
      prog.awardRewards({ coins: FARM_CHEST_COINS });
      useUI.getState().pushToast({ type: "reward", icon: "🪙", title: "Treasure!", message: `You found ${FARM_CHEST_COINS} coins.` });
      openDlg({ speaker: "Treasure Chest", lines: [`Lost property… ${FARM_CHEST_COINS} shiny coins! Finders keepers ✨`] });
    } else {
      openDlg({ speaker: "Treasure Chest", lines: ["Empty now — you already grabbed the coins. Another chest will turn up next visit!"] });
    }
    return;
  }

  // ---- Fraction Farm (F2–F5) ----
  // The challenge signs start their in-world challenges (the welcome sign
  // runs its normal dialogue encounter). Only ONE challenge runs at a time —
  // starting one quietly ends the others.
  if (interactable.id === "farm-fence-sign") {
    exitFarmChallengesExcept("fence");
    const farm = useFarmChallenge.getState();
    if (farm.status === "idle") farm.start();
    return;
  }
  if (interactable.id === "farm-roundup-sign") {
    exitFarmChallengesExcept("roundup");
    const roundup = useRoundUp.getState();
    if (roundup.status === "idle") roundup.start();
    return;
  }
  if (interactable.id === "farm-order-sign") {
    exitFarmChallengesExcept("order");
    const order = useOrderParts.getState();
    if (order.status === "idle") order.start();
    return;
  }
  if (interactable.id === "farm-crate-sign") {
    exitFarmChallengesExcept("crate");
    const crate = useCratePacking.getState();
    if (crate.status === "idle") crate.start();
    return;
  }
  if (interactable.id === "farm-milk-sign") {
    exitFarmChallengesExcept("milk");
    const milk = useMilkSplitter.getState();
    if (milk.status === "idle") milk.start();
    return;
  }
  if (interactable.id === "farm-weigh-sign") {
    exitFarmChallengesExcept("weigh");
    const weigh = useWeighStation.getState();
    if (weigh.status === "idle") weigh.start();
    return;
  }
  if (interactable.id === "farm-trade-sign") {
    exitFarmChallengesExcept("trade");
    const trade = useTradingPost.getState();
    if (trade.status === "idle") trade.start();
    return;
  }
  if (interactable.id === "farm-veggie-sign") {
    exitFarmChallengesExcept("veggie");
    const veggie = useVeggiePlot.getState();
    if (veggie.status === "idle") veggie.start();
    return;
  }
  if (interactable.id === "farm-plank-sign") {
    exitFarmChallengesExcept("plank");
    const plank = usePlankGap.getState();
    if (plank.status === "idle") plank.start();
    return;
  }
  if (interactable.id === "farm-shop-sign") {
    exitFarmChallengesExcept("shop");
    const shop = useFarmShop.getState();
    if (shop.status === "idle") shop.start();
    return;
  }

  // Farm trophy bench (F5) — gold/silver/bronze per challenge, built live
  // from the local bests (see data/farm/farmRecords.js).
  if (interactable.id === "farm-records") {
    useUI.getState().setFarmTrophy(true);
    return;
  }

  // ---- Snowball Sums (SR) ----
  // Pip's sign starts the Snowball Range (bridging to ten), like the farm
  // challenge signs.
  if (interactable.id === "snow-range-sign") {
    exitFarmChallengesExcept("snowrange");
    const range = useSnowballRange.getState();
    if (range.status === "idle") range.start();
    return;
  }
  // Fern's sign starts the Ice Rink glide (jumping by tens).
  if (interactable.id === "snow-rink-sign") {
    exitFarmChallengesExcept("snowrink");
    const rink = useRinkGlide.getState();
    if (rink.status === "idle") rink.start();
    return;
  }
  // Alby's sign starts the Christmas Tree Grove (compensation).
  if (interactable.id === "snow-pines-sign") {
    exitFarmChallengesExcept("snowpines");
    const grove = useGroveLights.getState();
    if (grove.status === "idle") grove.start();
    return;
  }
  // Frosty's sign starts Snowman Meadow (levelling).
  if (interactable.id === "snow-snowmen-sign") {
    exitFarmChallengesExcept("snowmeadow");
    const meadow = useMeadowLevel.getState();
    if (meadow.status === "idle") meadow.start();
    return;
  }
  // Flake's sign starts the Sledding Slope (constant difference).
  if (interactable.id === "snow-sled-sign") {
    exitFarmChallengesExcept("snowsled");
    const sled = useSledSlope.getState();
    if (sled.status === "idle") sled.start();
    return;
  }
  // Bloc's sign starts the Igloo Village (partitioning).
  if (interactable.id === "snow-village-sign") {
    exitFarmChallengesExcept("snowvillage");
    const village = useVillageSplit.getState();
    if (village.status === "idle") village.start();
    return;
  }
  // Pippin's sign starts the Penguin Colony (doubles + near-doubles).
  if (interactable.id === "snow-colony-sign") {
    exitFarmChallengesExcept("snowcolony");
    const colony = useColonyPairs.getState();
    if (colony.status === "idle") colony.start();
    return;
  }
  // Glim's sign starts the Ice Cave (think-addition).
  if (interactable.id === "snow-cave-sign") {
    exitFarmChallengesExcept("snowcave");
    const cave = useCaveCrystals.getState();
    if (cave.status === "idle") cave.start();
    return;
  }
  // Cocoa's sign starts the Lodge Yard (friends of 100).
  if (interactable.id === "snow-yard-sign") {
    exitFarmChallengesExcept("snowyard");
    const yard = useLodgeYard.getState();
    if (yard.status === "idle") yard.start();
    return;
  }
  // Nova's sign starts the Aurora Lookout (the strategy-picker capstone).
  if (interactable.id === "snow-lights-sign") {
    exitFarmChallengesExcept("snowlights");
    const lights = useAuroraLookout.getState();
    if (lights.status === "idle") lights.start();
    return;
  }

  // ---- Magma Multiples: each host (magma-<key>-host) starts its challenge;
  // the plaza trophy stand opens the magma trophy grid. ----
  const magmaHost = /^magma-([a-z]+)-host$/.exec(interactable.id || "");
  if (magmaHost && magmaStore(magmaHost[1])) {
    exitFarmChallengesExcept(magmaHost[1]);
    const st = magmaStore(magmaHost[1]).getState();
    if (st.status === "idle") st.start();
    return;
  }
  if (interactable.id === "magma-records") {
    useUI.getState().setMagmaTrophy(true);
    return;
  }

  // ---- Emerald Jungle: each host (jungle-<key>-host) starts its vine-ladder
  // challenge; the arrival glade's trophy stand opens the jungle trophy grid. ----
  const jungleHost = /^jungle-([a-z]+)-host$/.exec(interactable.id || "");
  if (jungleHost && jungleStore(jungleHost[1])) {
    exitFarmChallengesExcept(jungleHost[1]);
    const st = jungleStore(jungleHost[1]).getState();
    if (st.status === "idle") st.start();
    return;
  }
  // ---- The Quotient Temple: a stone opens its station's card; Alby the hub,
  // the wall the square, Ms. Mahoney the scrolls, the Seal its lesson, each
  // family's teacher their family's next station (a trial host their trial). ----
  const qStone = /^qt-stone-([a-z0-9]+)$/.exec(interactable.id || "");
  const qHost = /^qt-host-([a-z0-9]+)$/.exec(interactable.id || "");
  if (qStone || qHost || ["qt-wall", "qt-alby", "qt-scrolls", "qt-seal"].includes(interactable.id)) {
    exitFarmChallengesExcept(qStone || qHost ? "quotient" : null);
    useQuotientUI.getState().close();
    useQuotientLesson.getState().close();
    if (qStone) useQuotient.getState().start(qStone[1]);
    else if (qHost) useQuotient.getState().start(familyNextStation(qHost[1]));
    else if (interactable.id === "qt-wall") useQuotientUI.getState().openSquare();
    else if (interactable.id === "qt-alby") useQuotientUI.getState().openHub();
    else if (interactable.id === "qt-scrolls") useQuotientUI.getState().openScrolls();
    else useQuotientLesson.getState().beginSeal();
    return;
  }
  // ---- Timestable Temple: a stone opens its station's card; the wall and
  // Dash open the temple hub (next station, warm-up, the square). ----
  const templeStone = /^temple-stone-([a-z0-9]+)$/.exec(interactable.id || "");
  if (templeStone) {
    exitFarmChallengesExcept("tables");
    useTempleUI.getState().close();
    useTempleTables.getState().start(templeStone[1]);
    return;
  }
  if (interactable.id === "temple-wall" || interactable.id === "temple-dash") {
    exitFarmChallengesExcept(null);
    if (interactable.id === "temple-wall") useTempleUI.getState().openSquare();
    else useTempleUI.getState().openHub();
    return;
  }
  // Any world's map board → the full-screen map (waypoints).
  if (interactable.mapBoard) {
    useUI.getState().openMap();
    return;
  }
  if (interactable.id === "jungle-records") {
    useUI.getState().setJungleTrophy(true);
    return;
  }

  // Snowball Sums trophy stand (S2) — the ten (future-challenge) slots.
  if (interactable.id === "snow-records") {
    useUI.getState().setSnowTrophy(true);
    return;
  }

  const progress = useProgress.getState();
  const snap = mainQuestSnapshot(progress);
  const openDialogue = useSession.getState().openDialogue;
  const openEncounter = useSession.getState().openEncounter;

  // Mills — the guide (id stays "sage"). Progress-aware lines, then marked "met".
  // (The journey, 2026-10-13: Mills now talks the student through the
  // progression — the island warm-ups, which gate is open next and how many
  // trophies opens the one after. The old main-quest lines stay in
  // mainQuest.js as a fallback.)
  if (interactable.id === "sage") {
    const js = useJourney.getState().js;
    const lines = js ? millsJourneyLines(js, progress.profile && progress.profile.name) : sageDialogue(snap);
    progress.setSageMet();
    journeyTrack.millsTalks += 1;
    openDialogue({ speaker: "Mills", lines });
    return;
  }

  // Teacher/free-choice routing: if a non-story mission is active and routed to
  // THIS NPC/marker (and not done), start/resume the ASSIGNED mission.
  const active = progress.getActiveMission();
  if (active && active.kind !== "story") {
    const route = routeForMission(active);
    const missionDone = progress.completedMissions.includes(active.missionId);
    if (route.targetId === interactable.id && route.targetId !== "mission-board" && !missionDone) {
      openDialogue(assignedMissionDialogue(interactable.id, active));
      return;
    }
  }

  // Retrieval Practice Playground: talking to one of the 16 challenger NPCs
  // opens the Playground challenge VEIL rather than the warm-up dialogue (it
  // already greets by name, and offers a Begin button). The veil writes
  // `warmup-<npcId>` on bronze+, so the key/hall logic above and the island
  // trophy grid keep working. The boss (Mrs. Kellahan) opens the 60-Q exam
  // once every key is earned; otherwise the padlocked-hall dialogue runs.
  if (isPlaygroundNpc(interactable.id)) {
    const r = openPlaygroundForNpc(interactable);
    if (r === true) return;
    if (r === "coming-soon") {
      openDialogue({ speaker: interactable.name, lines: [
        `I'm still writing my questions for you — check back soon! For now, please visit ${PLAYGROUND_CHALLENGES.find((c) => c.bankId)?.title || "a nearby teacher"}.`
      ] });
      return;
    }
  }
  if (interactable.id === "kellahan") {
    const r = openBossExam(interactable, { completedMissions: progress.completedMissions });
    if (r && r.ok) return;
    if (r && r.locked) {
      openDialogue({ speaker: interactable.name, lines: [
        `I'll see you when you've earned every key. ${r.keys} of ${r.need} so far — keep going!`,
      ] });
      return;
    }
  }

  // Topic NPCs (chain) → progress-aware conversation; else the object's encounter.
  const chain = getChain(interactable.id);
  if (chain) {
    // Schoolyard staff default to a RANDOM Stage 4 topic, re-rolled on each
    // FRESH (not-yet-completed) encounter and kept distinct across the nine.
    // Once the warm-up is COMPLETE we do NOT re-roll — the NPC stays in its
    // "well done / key unlocked" state (a topic reassigns next reload). Teacher
    // assignments were already handled above, so we only reach here on the
    // default path.
    if (isSchoolyardNpc(interactable.id)) {
      const warmupId = `warmup-${interactable.id}`;
      if (!progress.completedMissions.includes(warmupId)) {
        const topic = rollSchoolyardTopic(interactable.id);
        setSchoolyardMissionTopic(interactable.id, topic.id, topic.name);
      }
    }
    openDialogue(npcDialogue(interactable.id, snap));
  } else {
    openEncounter(interactable.encounterId);
  }
}
