// With schema.ts, the only code that touches browser storage (research.md R4). The store
// is passed in so tests can use a fake. Neither function ever throws.
import type { PlannerData, Result } from "../logic/types";
import { SCHEMA_VERSION, parseSavedData } from "./schema";

export const STORAGE_KEY = "mealPlanner";
const BACKUP_PREFIX = `${STORAGE_KEY}.corrupt-`;

export interface LoadResult {
  data: PlannerData;
  problem: null | "corrupt" | "unavailable";
}

function empty(): PlannerData {
  return { recipes: [], dinners: {} };
}

function hasBackup(store: Storage, raw: string): boolean {
  for (let i = 0; i < store.length; i++) {
    const key = store.key(i);
    if (key?.startsWith(BACKUP_PREFIX) && store.getItem(key) === raw) return true;
  }
  return false;
}

export function load(store: Storage, now: () => number): LoadResult {
  let raw: string | null;
  try {
    raw = store.getItem(STORAGE_KEY);
  } catch {
    return { data: empty(), problem: "unavailable" };
  }
  if (raw === null) return { data: empty(), problem: null };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    parsed = undefined;
  }
  const result = parseSavedData(parsed);
  if (result.ok) return { data: result.value, problem: null };

  // Keep a copy of the damaged value so it is not lost on the next save (FR-017), once:
  // reloading before the first save must not pile up identical copies.
  let alreadyBackedUp = false;
  try {
    alreadyBackedUp = hasBackup(store, raw);
  } catch {
    // Could not look; write the copy anyway rather than risk losing it.
  }
  try {
    if (!alreadyBackedUp) store.setItem(`${BACKUP_PREFIX}${now()}`, raw);
  } catch {
    // Nothing more can be done; the user is still told the data could not be loaded.
  }
  return { data: empty(), problem: "corrupt" };
}

export function save(store: Storage, data: PlannerData): Result<void, "failed"> {
  try {
    const doc = { schemaVersion: SCHEMA_VERSION, recipes: data.recipes, dinners: data.dinners };
    store.setItem(STORAGE_KEY, JSON.stringify(doc));
    return { ok: true, value: undefined };
  } catch {
    return { ok: false, error: "failed" };
  }
}
