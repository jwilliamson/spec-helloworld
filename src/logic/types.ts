/** "YYYY-MM-DD", a local calendar date with no time or time zone. */
export type IsoDate = string;
export type RecipeId = string;

export interface Recipe {
  id: RecipeId;
  name: string;
  removed: boolean;
}

export interface PlannerData {
  recipes: Recipe[];
  dinners: Record<IsoDate, RecipeId>;
}

export type Result<T, E extends string> = { ok: true; value: T } | { ok: false; error: E };
