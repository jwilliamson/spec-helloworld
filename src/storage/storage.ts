// With schema.ts, the only code that touches browser storage (research.md R4). The store
// is passed in so tests can use a fake. Neither function ever throws.
import type { PlannerData, Result } from "../logic/types";
import { SCHEMA_VERSION, parseSavedData } from "./schema";

export const STORAGE_KEY = "mealPlanner";

export interface LoadResult {
  data: PlannerData;
  problem: null | "corrupt" | "unavailable";
}

function empty(): PlannerData {
  return { recipes: [], dinners: {} };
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

  // Keep a copy of the damaged value so it is not lost on the next save (FR-017).
  try {
    store.setItem(`${STORAGE_KEY}.corrupt-${now()}`, raw);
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
