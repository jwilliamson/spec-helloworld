import type { IsoDate, PlannerData, Recipe, RecipeId, Result } from "./types";

export const MAX_NAME_LENGTH = 100;

export type NameError = "empty" | "too-long" | "duplicate";

/** Checks a new name against data-model.md; `ignoreId` is the recipe being renamed. */
function checkName(data: PlannerData, name: string, ignoreId?: RecipeId): Result<string, NameError> {
  const trimmed = name.trim();
  if (trimmed === "") return { ok: false, error: "empty" };
  if (trimmed.length > MAX_NAME_LENGTH) return { ok: false, error: "too-long" };
  // Saved names are already trimmed (data-model.md), so only case needs ignoring.
  const lower = trimmed.toLowerCase();
  const clash = data.recipes.some((r) => !r.removed && r.id !== ignoreId && r.name.toLowerCase() === lower);
  if (clash) return { ok: false, error: "duplicate" };
  return { ok: true, value: trimmed };
}

export function addRecipe(data: PlannerData, name: string, newId: RecipeId): Result<PlannerData, NameError> {
  const checked = checkName(data, name);
  if (!checked.ok) return checked;
  const recipe: Recipe = { id: newId, name: checked.value, removed: false };
  return { ok: true, value: { ...data, recipes: [...data.recipes, recipe] } };
}

export function activeRecipes(data: PlannerData): Recipe[] {
  return data.recipes
    .filter((r) => !r.removed)
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));
}

export function filterRecipes(recipes: Recipe[], text: string): Recipe[] {
  const needle = text.trim().toLowerCase();
  if (needle === "") return recipes;
  return recipes.filter((r) => r.name.toLowerCase().includes(needle));
}

/** Only active recipes can be renamed (data-model.md lifecycle). */
export function renameRecipe(
  data: PlannerData,
  id: RecipeId,
  name: string,
): Result<PlannerData, NameError | "not-found"> {
  const recipe = data.recipes.find((r) => r.id === id);
  if (!recipe || recipe.removed) return { ok: false, error: "not-found" };
  const checked = checkName(data, name, id);
  if (!checked.ok) return checked;
  const recipes = data.recipes.map((r) => (r.id === id ? { ...r, name: checked.value } : r));
  return { ok: true, value: { ...data, recipes } };
}

export function upcomingUses(data: PlannerData, id: RecipeId, today: IsoDate): number {
  return Object.entries(data.dinners).filter(([day, used]) => used === id && day >= today).length;
}

/** Marks the recipe removed and unplans it from today on; earlier days keep it (FR-012). */
export function removeRecipe(data: PlannerData, id: RecipeId, today: IsoDate): PlannerData {
  const recipes = data.recipes.map((r) => (r.id === id ? { ...r, removed: true } : r));
  const dinners = Object.fromEntries(
    Object.entries(data.dinners).filter(([day, used]) => used !== id || day < today),
  );
  return { recipes, dinners };
}
