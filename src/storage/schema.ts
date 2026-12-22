// Turns parsed saved data (unknown) into typed PlannerData, checking every rule in
// contracts/storage-format.md (Constitution Principle I).
import { isIsoDate } from "../logic/dates";
import { MAX_NAME_LENGTH } from "../logic/recipes";
import type { IsoDate, PlannerData, Recipe, RecipeId, Result } from "../logic/types";

export const SCHEMA_VERSION = 1;

type Invalid = { ok: false; error: "invalid" };
const INVALID: Invalid = { ok: false, error: "invalid" };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function hasExactKeys(value: Record<string, unknown>, keys: string[]): boolean {
  const own = Object.keys(value);
  return own.length === keys.length && keys.every((k) => Object.hasOwn(value, k));
}

function parseRecipe(raw: unknown): Recipe | null {
  if (!isPlainObject(raw) || !hasExactKeys(raw, ["id", "name", "removed"])) return null;
  const { id, name, removed } = raw;
  if (typeof id !== "string" || id === "") return null;
  if (typeof name !== "string" || name === "" || name !== name.trim() || name.length > MAX_NAME_LENGTH) {
    return null;
  }
  if (typeof removed !== "boolean") return null;
  return { id, name, removed };
}

export function parseSavedData(raw: unknown): Result<PlannerData, "invalid"> {
  // Rule 1: exactly the three keys.
  if (!isPlainObject(raw) || !hasExactKeys(raw, ["schemaVersion", "recipes", "dinners"])) return INVALID;
  // Rule 2.
  if (raw.schemaVersion !== SCHEMA_VERSION) return INVALID;

  // Rule 3.
  if (!Array.isArray(raw.recipes)) return INVALID;
  const recipes: Recipe[] = [];
  const ids = new Set<RecipeId>();
  const activeNames = new Set<string>();
  for (const item of raw.recipes) {
    const recipe = parseRecipe(item);
    if (!recipe || ids.has(recipe.id)) return INVALID;
    ids.add(recipe.id);
    // Rule 4.
    if (!recipe.removed) {
      const key = recipe.name.toLowerCase();
      if (activeNames.has(key)) return INVALID;
      activeNames.add(key);
    }
    recipes.push(recipe);
  }

  // Rule 5.
  if (!isPlainObject(raw.dinners)) return INVALID;
  const dinners: Record<IsoDate, RecipeId> = {};
  for (const [day, id] of Object.entries(raw.dinners)) {
    if (!isIsoDate(day) || typeof id !== "string" || !ids.has(id)) return INVALID;
    dinners[day] = id;
  }

  return { ok: true, value: { recipes, dinners } };
}
