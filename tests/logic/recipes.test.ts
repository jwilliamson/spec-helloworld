import { describe, expect, it } from "vitest";
import {
  activeRecipes,
  addRecipe,
  filterRecipes,
  removeRecipe,
  renameRecipe,
  upcomingUses,
} from "../../src/logic/recipes";
import type { PlannerData, Recipe } from "../../src/logic/types";

const empty: PlannerData = { recipes: [], dinners: {} };

function withRecipes(...recipes: Recipe[]): PlannerData {
  return { recipes, dinners: {} };
}

function added(data: PlannerData, name: string, id: string): PlannerData {
  const result = addRecipe(data, name, id);
  if (!result.ok) throw new Error(`unexpected error ${result.error}`);
  return result.value;
}

describe("addRecipe", () => {
  it("adds an active recipe with the given id and a trimmed name", () => {
    const result = addRecipe(empty, "  Chilli  ", "r1");
    expect(result).toEqual({
      ok: true,
      value: { recipes: [{ id: "r1", name: "Chilli", removed: false }], dinners: {} },
    });
  });

  it("does not change the data it is given", () => {
    const data = withRecipes({ id: "r1", name: "Chilli", removed: false });
    addRecipe(data, "Fish pie", "r2");
    expect(data.recipes).toHaveLength(1);
  });

  it("rejects an empty or spaces-only name", () => {
    expect(addRecipe(empty, "", "r1")).toEqual({ ok: false, error: "empty" });
    expect(addRecipe(empty, "   ", "r1")).toEqual({ ok: false, error: "empty" });
  });

  it("allows 100 characters and rejects more", () => {
    expect(addRecipe(empty, "a".repeat(100), "r1").ok).toBe(true);
    expect(addRecipe(empty, "a".repeat(101), "r1")).toEqual({ ok: false, error: "too-long" });
    expect(addRecipe(empty, `  ${"a".repeat(100)}  `, "r1").ok).toBe(true);
  });

  it("rejects a name matching an active recipe ignoring case and spaces", () => {
    const data = added(empty, "Chilli", "r1");
    expect(addRecipe(data, "chilli", "r2")).toEqual({ ok: false, error: "duplicate" });
    expect(addRecipe(data, "  CHILLI ", "r2")).toEqual({ ok: false, error: "duplicate" });
  });

  it("allows the name of a removed recipe to be reused", () => {
    const data = withRecipes({ id: "r1", name: "Chilli", removed: true });
    const result = addRecipe(data, "Chilli", "r2");
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.recipes).toEqual([
        { id: "r1", name: "Chilli", removed: true },
        { id: "r2", name: "Chilli", removed: false },
      ]);
    }
  });

  it("keeps the dinners", () => {
    const data: PlannerData = {
      recipes: [{ id: "r1", name: "Chilli", removed: false }],
      dinners: { "2026-12-21": "r1" },
    };
    const result = addRecipe(data, "Fish pie", "r2");
    expect(result.ok && result.value.dinners).toEqual({ "2026-12-21": "r1" });
  });
});

describe("activeRecipes", () => {
  it("leaves out removed recipes and sorts by name ignoring case", () => {
    const data = withRecipes(
      { id: "r1", name: "risotto", removed: false },
      { id: "r2", name: "Chilli", removed: false },
      { id: "r3", name: "Apple pie", removed: true },
      { id: "r4", name: "Fish pie", removed: false },
    );
    expect(activeRecipes(data).map((r) => r.name)).toEqual(["Chilli", "Fish pie", "risotto"]);
  });
});

describe("filterRecipes", () => {
  const recipes: Recipe[] = [
    { id: "r1", name: "Chilli", removed: false },
    { id: "r2", name: "Fish pie", removed: false },
    { id: "r3", name: "Apple Pie", removed: false },
  ];

  it("matches names containing the text ignoring case", () => {
    expect(filterRecipes(recipes, "PIE").map((r) => r.id)).toEqual(["r2", "r3"]);
    expect(filterRecipes(recipes, "ill").map((r) => r.id)).toEqual(["r1"]);
  });

  it("trims the text", () => {
    expect(filterRecipes(recipes, "  fish ").map((r) => r.id)).toEqual(["r2"]);
  });

  it("returns all recipes for empty text", () => {
    expect(filterRecipes(recipes, "")).toEqual(recipes);
    expect(filterRecipes(recipes, "   ")).toEqual(recipes);
  });

  it("returns nothing when nothing matches", () => {
    expect(filterRecipes(recipes, "curry")).toEqual([]);
  });
});

const planned: PlannerData = {
  recipes: [
    { id: "c", name: "Chili", removed: false },
    { id: "f", name: "Fish pie", removed: false },
    { id: "old", name: "Lasagne", removed: true },
  ],
  dinners: {
    "2026-12-14": "c",
    "2026-12-21": "c",
    "2026-12-22": "c",
    "2026-12-23": "f",
    "2026-12-29": "c",
  },
};
const today = "2026-12-22";

describe("renameRecipe", () => {
  it("changes the name, trimmed, everywhere it is used", () => {
    const result = renameRecipe(planned, "c", "  Chilli ");
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.value.recipes[0]).toEqual({ id: "c", name: "Chilli", removed: false });
    expect(result.value.dinners).toEqual(planned.dinners);
    expect(activeRecipes(result.value).map((r) => r.name)).toContain("Chilli");
  });

  it("does not change the data it is given", () => {
    renameRecipe(planned, "c", "Chilli");
    expect(planned.recipes[0]?.name).toBe("Chili");
  });

  it("allows a change of upper/lower case only", () => {
    const result = renameRecipe(planned, "f", "FISH PIE");
    expect(result.ok && result.value.recipes[1]?.name).toBe("FISH PIE");
  });

  it("applies the same errors as adding", () => {
    expect(renameRecipe(planned, "c", "  ")).toEqual({ ok: false, error: "empty" });
    expect(renameRecipe(planned, "c", "a".repeat(101))).toEqual({ ok: false, error: "too-long" });
    expect(renameRecipe(planned, "c", " fish PIE")).toEqual({ ok: false, error: "duplicate" });
  });

  it("allows the name of a removed recipe", () => {
    expect(renameRecipe(planned, "c", "Lasagne").ok).toBe(true);
  });

  it("reports an unknown or removed recipe as not found", () => {
    expect(renameRecipe(planned, "nope", "Curry")).toEqual({ ok: false, error: "not-found" });
    expect(renameRecipe(planned, "old", "Curry")).toEqual({ ok: false, error: "not-found" });
  });
});

describe("upcomingUses", () => {
  it("counts dinners on or after today only", () => {
    expect(upcomingUses(planned, "c", today)).toBe(2);
    expect(upcomingUses(planned, "f", today)).toBe(1);
    expect(upcomingUses(planned, "c", "2026-12-30")).toBe(0);
    expect(upcomingUses(planned, "nope", today)).toBe(0);
  });
});

describe("removeRecipe", () => {
  it("marks the recipe removed", () => {
    const next = removeRecipe(planned, "c", today);
    expect(next.recipes[0]).toEqual({ id: "c", name: "Chili", removed: true });
    expect(activeRecipes(next).map((r) => r.id)).toEqual(["f"]);
  });

  it("deletes its dinners from today on and keeps earlier ones and other recipes", () => {
    const next = removeRecipe(planned, "c", today);
    expect(next.dinners).toEqual({
      "2026-12-14": "c",
      "2026-12-21": "c",
      "2026-12-23": "f",
    });
  });

  it("does not change the data it is given", () => {
    removeRecipe(planned, "c", today);
    expect(planned.recipes[0]?.removed).toBe(false);
    expect(Object.keys(planned.dinners)).toHaveLength(5);
  });

  it("frees the name for a new recipe", () => {
    const result = addRecipe(removeRecipe(planned, "c", today), "Chili", "c2");
    expect(result.ok).toBe(true);
  });
});
