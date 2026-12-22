import { describe, expect, it } from "vitest";
import { parseSavedData } from "../../src/storage/schema";

const example = {
  schemaVersion: 1,
  recipes: [
    { id: "3f0c9a1e-2b7d-4c41-9a55-0d2e8b6f7a10", name: "Chilli", removed: false },
    { id: "9b1d2e44-6a3c-4f0e-8d7b-1c5a9e2f4b33", name: "Fish pie", removed: true },
  ],
  dinners: {
    "2026-12-21": "3f0c9a1e-2b7d-4c41-9a55-0d2e8b6f7a10",
    "2026-12-14": "9b1d2e44-6a3c-4f0e-8d7b-1c5a9e2f4b33",
  },
};

function withRecipes(recipes: unknown[], dinners: Record<string, unknown> = {}) {
  return { schemaVersion: 1, recipes, dinners };
}

const invalid = { ok: false, error: "invalid" };

describe("parseSavedData", () => {
  it("accepts the example document", () => {
    expect(parseSavedData(example)).toEqual({
      ok: true,
      value: { recipes: example.recipes, dinners: example.dinners },
    });
  });

  it("accepts empty data", () => {
    expect(parseSavedData(withRecipes([]))).toEqual({ ok: true, value: { recipes: [], dinners: {} } });
  });

  it("rejects values that are not objects", () => {
    for (const raw of [null, undefined, 1, "text", true, [], [example]]) {
      expect(parseSavedData(raw)).toEqual(invalid);
    }
  });

  it("rejects missing and extra keys (rule 1)", () => {
    expect(parseSavedData({ schemaVersion: 1, recipes: [] })).toEqual(invalid);
    expect(parseSavedData({ schemaVersion: 1, dinners: {} })).toEqual(invalid);
    expect(parseSavedData({ recipes: [], dinners: {} })).toEqual(invalid);
    expect(parseSavedData({ ...example, extra: true })).toEqual(invalid);
  });

  it("rejects a schemaVersion other than 1 (rule 2)", () => {
    for (const v of [0, 2, "1", null, 1.5]) {
      expect(parseSavedData({ ...example, schemaVersion: v })).toEqual(invalid);
    }
  });

  it("rejects recipes that are not an array of objects (rule 3)", () => {
    expect(parseSavedData({ ...example, recipes: {} })).toEqual(invalid);
    expect(parseSavedData(withRecipes(["Chilli"]))).toEqual(invalid);
    expect(parseSavedData(withRecipes([null]))).toEqual(invalid);
  });

  it("rejects a missing, empty, non-string or duplicate id (rule 3)", () => {
    expect(parseSavedData(withRecipes([{ name: "Chilli", removed: false }]))).toEqual(invalid);
    expect(parseSavedData(withRecipes([{ id: "", name: "Chilli", removed: false }]))).toEqual(invalid);
    expect(parseSavedData(withRecipes([{ id: 7, name: "Chilli", removed: false }]))).toEqual(invalid);
    expect(
      parseSavedData(
        withRecipes([
          { id: "a", name: "Chilli", removed: false },
          { id: "a", name: "Fish pie", removed: false },
        ]),
      ),
    ).toEqual(invalid);
  });

  it("rejects a name that is empty, untrimmed, too long or not a string (rule 3)", () => {
    for (const name of ["", " Chilli", "Chilli ", "a".repeat(101), 3, null]) {
      expect(parseSavedData(withRecipes([{ id: "a", name, removed: false }]))).toEqual(invalid);
    }
    expect(parseSavedData(withRecipes([{ id: "a", name: "a".repeat(100), removed: false }])).ok).toBe(true);
  });

  it("rejects a non-boolean removed (rule 3)", () => {
    for (const removed of ["false", 0, null, undefined]) {
      expect(parseSavedData(withRecipes([{ id: "a", name: "Chilli", removed }]))).toEqual(invalid);
    }
  });

  it("rejects extra keys on a recipe (rule 3)", () => {
    expect(parseSavedData(withRecipes([{ id: "a", name: "Chilli", removed: false, notes: "" }]))).toEqual(
      invalid,
    );
  });

  it("rejects two active recipes with names equal ignoring case (rule 4)", () => {
    expect(
      parseSavedData(
        withRecipes([
          { id: "a", name: "Chilli", removed: false },
          { id: "b", name: "CHILLI", removed: false },
        ]),
      ),
    ).toEqual(invalid);
  });

  it("allows a removed and an active recipe with the same name (rule 4)", () => {
    const raw = withRecipes([
      { id: "a", name: "Chilli", removed: true },
      { id: "b", name: "chilli", removed: false },
    ]);
    expect(parseSavedData(raw).ok).toBe(true);
  });

  it("rejects dinners that are not an object (rule 5)", () => {
    expect(parseSavedData({ ...example, dinners: [] })).toEqual(invalid);
    expect(parseSavedData({ ...example, dinners: null })).toEqual(invalid);
  });

  it("rejects a dinners key that is not a real date (rule 5)", () => {
    const recipes = [{ id: "a", name: "Chilli", removed: false }];
    for (const key of ["2026-02-30", "2026-2-3", "2026-12-21T10:00", "today"]) {
      expect(parseSavedData(withRecipes(recipes, { [key]: "a" }))).toEqual(invalid);
    }
  });

  it("rejects a dinners value that is not a recipe id (rule 5)", () => {
    const recipes = [{ id: "a", name: "Chilli", removed: false }];
    expect(parseSavedData(withRecipes(recipes, { "2026-12-21": "b" }))).toEqual(invalid);
    expect(parseSavedData(withRecipes(recipes, { "2026-12-21": 1 }))).toEqual(invalid);
  });
});
