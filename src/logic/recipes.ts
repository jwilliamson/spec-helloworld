import type { PlannerData, Recipe, RecipeId, Result } from "./types";

export const MAX_NAME_LENGTH = 100;

export type NameError = "empty" | "too-long" | "duplicate";

function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/** Checks a new name against data-model.md; `ignoreId` is the recipe being renamed. */
function checkName(data: PlannerData, name: string, ignoreId?: RecipeId): Result<string, NameError> {
  const trimmed = name.trim();
  if (trimmed === "") return { ok: false, error: "empty" };
  if (trimmed.length > MAX_NAME_LENGTH) return { ok: false, error: "too-long" };
  const clash = data.recipes.some((r) => !r.removed && r.id !== ignoreId && sameName(r.name, trimmed));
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
