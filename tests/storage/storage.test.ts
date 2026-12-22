import { describe, expect, it } from "vitest";
import { STORAGE_KEY, load, save } from "../../src/storage/storage";
import type { PlannerData } from "../../src/logic/types";

/** An in-memory Storage. `fail` makes the chosen methods throw. */
class FakeStorage implements Storage {
  items = new Map<string, string>();
  constructor(private fail: { get?: boolean; set?: boolean } = {}) {}
  get length() {
    return this.items.size;
  }
  clear() {
    this.items.clear();
  }
  getItem(key: string) {
    if (this.fail.get) throw new Error("blocked");
    return this.items.get(key) ?? null;
  }
  key(index: number) {
    return [...this.items.keys()][index] ?? null;
  }
  removeItem(key: string) {
    this.items.delete(key);
  }
  setItem(key: string, value: string) {
    if (this.fail.set) throw new Error("QuotaExceededError");
    this.items.set(key, value);
  }
}

const now = () => 1766400000000;
const empty: PlannerData = { recipes: [], dinners: {} };
const data: PlannerData = {
  recipes: [{ id: "a", name: "Chilli", removed: false }],
  dinners: { "2026-12-21": "a" },
};

describe("load", () => {
  it("uses the mealPlanner key", () => {
    expect(STORAGE_KEY).toBe("mealPlanner");
  });

  it("returns empty data and no problem when nothing is saved", () => {
    expect(load(new FakeStorage(), now)).toEqual({ data: empty, problem: null });
  });

  it("loads a valid document", () => {
    const store = new FakeStorage();
    store.items.set("mealPlanner", JSON.stringify({ schemaVersion: 1, ...data }));
    expect(load(store, now)).toEqual({ data, problem: null });
  });

  it("backs up a value that is not JSON and starts empty", () => {
    const store = new FakeStorage();
    store.items.set("mealPlanner", "not json");
    expect(load(store, now)).toEqual({ data: empty, problem: "corrupt" });
    expect(store.items.get("mealPlanner.corrupt-1766400000000")).toBe("not json");
  });

  it("backs up a document that breaks the rules and starts empty", () => {
    const store = new FakeStorage();
    const raw = JSON.stringify({ schemaVersion: 2, ...data });
    store.items.set("mealPlanner", raw);
    expect(load(store, now)).toEqual({ data: empty, problem: "corrupt" });
    expect(store.items.get("mealPlanner.corrupt-1766400000000")).toBe(raw);
  });

  it("writes the backup only once for the same damaged value", () => {
    const store = new FakeStorage();
    store.items.set("mealPlanner", "not json");
    load(store, () => 1);
    load(store, () => 2);
    expect([...store.items.keys()].sort()).toEqual(["mealPlanner", "mealPlanner.corrupt-1"]);
  });

  it("backs up a different damaged value again", () => {
    const store = new FakeStorage();
    store.items.set("mealPlanner", "not json");
    load(store, () => 1);
    store.items.set("mealPlanner", "{broken");
    load(store, () => 2);
    expect(store.items.get("mealPlanner.corrupt-2")).toBe("{broken");
  });

  it("does not throw when the backup cannot be written", () => {
    const store = new FakeStorage({ set: true });
    store.items.set("mealPlanner", "not json");
    expect(load(store, now)).toEqual({ data: empty, problem: "corrupt" });
  });

  it("reports unavailable storage when reading throws", () => {
    expect(load(new FakeStorage({ get: true }), now)).toEqual({ data: empty, problem: "unavailable" });
  });
});

describe("save", () => {
  it("writes the whole document with schemaVersion 1", () => {
    const store = new FakeStorage();
    expect(save(store, data)).toEqual({ ok: true, value: undefined });
    expect(JSON.parse(store.items.get("mealPlanner") ?? "")).toEqual({
      schemaVersion: 1,
      recipes: data.recipes,
      dinners: data.dinners,
    });
  });

  it("saves data that load reads back unchanged", () => {
    const store = new FakeStorage();
    save(store, data);
    expect(load(store, now)).toEqual({ data, problem: null });
  });

  it("reports a failed write without throwing", () => {
    expect(save(new FakeStorage({ set: true }), data)).toEqual({ ok: false, error: "failed" });
  });
});
