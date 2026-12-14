/**
 * THE QUOTIENT TEMPLE — where everything stands (2026-12-13). PURE (the
 * checks walk to every stone + host).
 *
 *   the Great Hall      Alby + the QUOTIENT WALL (the division square) at the
 *                       foot of the Grand Descent; the Seal lesson on the
 *                       Quotient Seal; the Anchors (÷10 ÷5 ÷11 + mix) round it;
 *                       Ms. Ewings
 *   the Hall of Heads   the Halving Family (÷2 ÷4 ÷8 + mix); Mr. Heywood
 *   the Scribes' Library  Ms. Mahoney + the Strategy Scrolls
 *   the Sunken Pit      the Threes Family down the levels — ÷3 on the south
 *                       ledge, ÷6 on the platform, ÷9 + ÷12 on the floor, the
 *                       mix on the far north ledge; Mr. Dawson
 *   the Cobra Throne    ÷7 before the dais; Mr. Pearce
 *   the Guardians' Court  the Grand Mix on the high terrace; Ms. Bacon
 *   the Sanctum (new north wing, behind the great ÷ door) — the four trials
 *                       and their hosts (Robot, Mr. Ferguson, Miss Orton, Mr. Morgan)
 * Every stone: [x, z], its yaw (0 = its face looks +z / south) and the level
 * it stands on (the pit has three).
 */
import { QT_HALL, QT_PIT_FLOOR, QT_REGION_ID, qtGroundHeight, SANCTUM, COURT, PIT } from "../qtemple/qtempleWorld.js";
import { stationOf, FAMILY } from "./quotientTables.js";

const Y = (x, z, hint) => qtGroundHeight(x, z, hint);
const faceTo = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);
const SEAL = [0, 4];

export const Q_STONES = [
  // The Anchors round the Quotient Seal (each faces the seal).
  { key: "d10", position: [-8.5, 12.5], rotationY: faceTo(-8.5, 12.5, ...SEAL), level: QT_HALL },
  { key: "d5", position: [8.5, 12.5], rotationY: faceTo(8.5, 12.5, ...SEAL), level: QT_HALL },
  { key: "d11", position: [8.5, -4.5], rotationY: faceTo(8.5, -4.5, ...SEAL), level: QT_HALL },
  { key: "dmix1", position: [-8.5, -4.5], rotationY: faceTo(-8.5, -4.5, ...SEAL), level: QT_HALL, tall: true },
  // The Halving Family between the Hall of Heads' pillars.
  { key: "d2", position: [-40, 13.9], rotationY: 0, level: QT_HALL },
  { key: "d4", position: [-50, 13.9], rotationY: 0, level: QT_HALL },
  { key: "d8", position: [-85, 13.9], rotationY: 0, level: QT_HALL },
  { key: "dmix2", position: [-95, 20.2], rotationY: Math.PI, level: QT_HALL, tall: true },
  // The Threes Family down the Sunken Pit's levels.
  { key: "d3", position: [-80, -6.7], rotationY: Math.PI, level: QT_HALL },
  { key: "d6", position: [-68, -45], rotationY: -Math.PI / 2, level: PIT.platform.top },
  { key: "d9", position: [-100, -44], rotationY: Math.PI / 2, level: QT_PIT_FLOOR },
  { key: "d12", position: [-100, -18], rotationY: Math.PI / 2, level: QT_PIT_FLOOR },
  { key: "dmix3", position: [-87, -59.3], rotationY: 0, level: QT_HALL, tall: true },
  // The 7s before the cobra's dais.
  { key: "d7", position: [76, 16], rotationY: -Math.PI / 2, level: QT_HALL },
  // The Grand Mix on the Guardians' Court's high terrace.
  { key: "dgrand", position: [64, -68.5], rotationY: 0, level: COURT.tier3.top, tall: true },
  // The Sanctum's four trials, either side of its aisle.
  { key: "tmissing", position: [-14, SANCTUM.z1 - 15], rotationY: Math.PI / 2, level: SANCTUM.floor, tall: true },
  { key: "tremainder", position: [14, SANCTUM.z1 - 15], rotationY: -Math.PI / 2, level: SANCTUM.floor, tall: true },
  { key: "tbig", position: [-14, SANCTUM.z1 - 31], rotationY: Math.PI / 2, level: SANCTUM.floor, tall: true },
  { key: "tfinale", position: [14, SANCTUM.z1 - 31], rotationY: -Math.PI / 2, level: SANCTUM.floor, tall: true },
].map((s) => ({ ...s, y: Y(s.position[0], s.position[1], s.level + 0.2) }));
export const Q_STONE = Object.fromEntries(Q_STONES.map((s) => [s.key, s]));
/** Where you stand to use a stone (in front of its face). */
export function stoneSpot(key) {
  const s = Q_STONE[key];
  if (!s) return null;
  const d = s.tall ? 1.9 : 1.6;
  return [s.position[0] + Math.sin(s.rotationY) * d, s.position[1] + Math.cos(s.rotationY) * d];
}

/** A waypoint to a station's stone (the map, "Show me the way"). */
export function stationWaypoint(key) {
  const st = stationOf(key);
  const sp = stoneSpot(key);
  if (!st || !sp) return null;
  return { regionId: QT_REGION_ID, x: sp[0], z: sp[1], label: `${st.name} — ${FAMILY[st.family].where}`, icon: "➗", arrive: 2.8 };
}

/** The QUOTIENT WALL (the 12 × 12 division square) — faces the Grand Descent. */
export const Q_WALL = { position: [-12, 22], rotationY: 0, width: 6.4, height: 5.4, thick: 0.6 };
/** The hosts. Alby keeps the hub by the wall; each family's teacher stands near its stones. */
export const Q_HOSTS = [
  { id: "qt-alby", name: "Alby", characterId: "alby", role: "hub", position: [-6, 25], level: QT_HALL, color: "#8a5a2b" },
  { id: "qt-host-anchors", name: "Ms. Ewings", characterId: "ewings", family: "anchors", position: [6, 25], level: QT_HALL, color: "#b0473a" },
  { id: "qt-host-halving", name: "Mr. Heywood", characterId: "heywood", family: "halving", position: [-38, 18.6], level: QT_HALL, color: "#22324a" },
  { id: "qt-scrolls", name: "Ms. Mahoney", characterId: "mahoney", role: "scrolls", position: [-51.5, 29.6], level: QT_HALL, color: "#3a2f2a" },
  { id: "qt-host-threes", name: "Mr. Dawson", characterId: "dawson", family: "threes", position: [-94, -14], level: QT_PIT_FLOOR, color: "#1c4fa3" },
  { id: "qt-host-sevens", name: "Mr. Pearce", characterId: "pearce", family: "sevens", position: [73.5, 21.5], level: QT_HALL, color: "#1d3d7a" },
  { id: "qt-host-summit", name: "Ms. Bacon", characterId: "bacon", family: "summit", position: [68.5, -65], level: COURT.tier3.top, color: "#9a3b2c" },
  { id: "qt-host-tmissing", name: "Robot", characterId: "robot", trial: "tmissing", position: [-11.5, SANCTUM.z1 - 11.5], level: SANCTUM.floor, color: "#1b6fb5" },
  { id: "qt-host-tremainder", name: "Mr. Ferguson", characterId: "ferguson", trial: "tremainder", position: [11.5, SANCTUM.z1 - 11.5], level: SANCTUM.floor, color: "#1f5fbf" },
  { id: "qt-host-tbig", name: "Miss Orton", characterId: "orton", trial: "tbig", position: [-11.5, SANCTUM.z1 - 27.5], level: SANCTUM.floor, color: "#3f7d2a" },
  { id: "qt-host-tfinale", name: "Mr. Morgan", characterId: "morgan", trial: "tfinale", position: [11.5, SANCTUM.z1 - 27.5], level: SANCTUM.floor, color: "#1f4e5f" },
].map((h) => ({ ...h, y: Y(h.position[0], h.position[1], h.level + 0.2) }));
export const Q_HOST = Object.fromEntries(Q_HOSTS.map((h) => [h.id, h]));
/** The Seal lesson's spot (on the Quotient Seal, in front of the Descent). */
export const Q_SEAL_SPOT = [0, 10.5];
/** The Sanctum's dressing: pillars [x, z, r] + the floating ÷ on its plinth. */
export const SANCTUM_PILLARS = [8, 20, 32, 42].flatMap((d) => [[-21.5, SANCTUM.z1 - d, 1.1], [21.5, SANCTUM.z1 - d, 1.1]]);
export const SANCTUM_OBELISK = { p: [0, SANCTUM.z1 - 23], r: 2.6 };

/** Colliders: the stones, the wall, the hosts, the Sanctum's pillars + plinth. */
export function quotientColliders() {
  const out = [];
  for (const s of Q_STONES) {
    const W = s.tall ? 1.9 : 1.5, D = s.tall ? 0.6 : 0.45;
    out.push({ id: `q-stone-${s.key}`, box: true, x: s.position[0], z: s.position[1], hx: (W + 0.55) / 2, hz: (D + 0.5) / 2, cos: Math.cos(s.rotationY), sin: Math.sin(s.rotationY), radius: Math.hypot((W + 0.55) / 2, (D + 0.5) / 2), kind: "landmark", yMin: s.y - 0.6, yMax: s.y + 4 });
  }
  out.push({ id: "q-wall", box: true, x: Q_WALL.position[0], z: Q_WALL.position[1], hx: (Q_WALL.width + 0.8) / 2, hz: (Q_WALL.thick + 0.8) / 2, cos: Math.cos(Q_WALL.rotationY), sin: Math.sin(Q_WALL.rotationY), radius: Q_WALL.width / 2 + 0.6, kind: "landmark" });
  for (const h of Q_HOSTS) out.push({ id: `q-host-${h.id}`, x: h.position[0], z: h.position[1], radius: 0.7, kind: "interactable", yMin: h.y - 0.6, yMax: h.y + 3 });
  for (const [x, z, r] of SANCTUM_PILLARS) out.push({ id: `q-spillar-${x}-${z}`, x, z, radius: r, kind: "landmark", yMin: SANCTUM.floor - 0.6 });
  out.push({ id: "q-obelisk", x: SANCTUM_OBELISK.p[0], z: SANCTUM_OBELISK.p[1], radius: SANCTUM_OBELISK.r, kind: "landmark", yMin: SANCTUM.floor - 0.6 });
  return out;
}

/** The great ÷ door's lock (only while the Sanctum is sealed): a gate that says what opens it. */
export function sanctumLockCollider(hint) {
  return { id: "q-sanctum-lock", box: true, x: 0, z: SANCTUM.doorZ - 0.45, hx: SANCTUM.gateHalf + 0.4, hz: 0.45, cos: 1, sin: 0, radius: SANCTUM.gateHalf + 0.5, kind: "gate", hint, name: "The Sealed Sanctum" };
}
