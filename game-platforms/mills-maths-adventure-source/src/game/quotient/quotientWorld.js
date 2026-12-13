import { QT_REGION_ID, setSanctumOpen } from "../../data/qtemple/qtempleWorld.js";
import { sanctumOpenQ } from "../../data/quotient/quotientTables.js";
import { sanctumLockCollider } from "../../data/quotient/quotientLayout.js";
import { isAdminMode } from "../../data/adminMode.js";
import { useQuotientUI } from "./quotientStore.js";

/**
 * THE SANCTUM'S LOCK (2026-12-13) — the great ÷ door at the top of the Great
 * Hall's dais is a gate until every station in the student's range holds at
 * least a 🥉 (admin: always open). Player.jsx adds this collider (its memo
 * re-runs when useQuotientUI.sanctumSig changes), and the temple plan is told
 * so the camera stays out of the sealed passage.
 */
export const SANCTUM_HINT = "The great ÷ door is sealed. Win at least a 🥉 bronze on every Quotient station to open it.";

export function sanctumUnlocked() {
  return sanctumOpenQ({ admin: isAdminMode() });
}
export function syncSanctum() {
  setSanctumOpen(sanctumUnlocked());
}
syncSanctum();
useQuotientUI.subscribe(syncSanctum);

export function qtLockColliders(regionId) {
  if (regionId !== QT_REGION_ID) return [];
  syncSanctum();
  return sanctumUnlocked() ? [] : [sanctumLockCollider(SANCTUM_HINT)];
}
