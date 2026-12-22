import { describe, expect, it } from "vitest";
import { clearDinner, setDinner, weekView } from "../../src/logic/plan";
import type { PlannerData } from "../../src/logic/types";

const data: PlannerData = {
  recipes: [
    { id: "r1", name: "Chilli", removed: false },
    { id: "r2", name: "Fish pie", removed: false },
    { id: "old", name: "Lasagne", removed: true },
  ],
  dinners: { "2026-12-21": "r2" },
};

describe("setDinner", () => {
  it("plans a dinner on one day and leaves other days unchanged", () => {
    const next = setDinner(data, "2026-12-23", "r1");
    expect(next.dinners).toEqual({ "2026-12-21": "r2", "2026-12-23": "r1" });
    expect(next.recipes).toEqual(data.recipes);
  });

  it("does not change the data it is given", () => {
    setDinner(data, "2026-12-23", "r1");
    expect(data.dinners).toEqual({ "2026-12-21": "r2" });
  });

  it("allows the same recipe on several days", () => {
    const next = setDinner(setDinner(data, "2026-12-22", "r1"), "2026-12-23", "r1");
    expect(next.dinners["2026-12-22"]).toBe("r1");
    expect(next.dinners["2026-12-23"]).toBe("r1");
  });

  it("returns the data unchanged for a removed or unknown recipe", () => {
    expect(setDinner(data, "2026-12-23", "old")).toBe(data);
    expect(setDinner(data, "2026-12-23", "nope")).toBe(data);
  });
});

describe("weekView", () => {
  it("describes the week and its seven days", () => {
    const planned = setDinner(data, "2026-12-23", "r1");
    const view = weekView(planned, "2026-12-21", "2026-12-22");
    expect(view.start).toBe("2026-12-21");
    expect(view.label).toBe("Mon 21 – Sun 27 Dec 2026");
    expect(view.isCurrent).toBe(true);
    expect(view.days).toHaveLength(7);
    expect(view.days[0]).toEqual({
      date: "2026-12-21",
      label: "Monday 21 December",
      isToday: false,
      recipe: { id: "r2", name: "Fish pie" },
    });
    expect(view.days[1]).toEqual({
      date: "2026-12-22",
      label: "Tuesday 22 December",
      isToday: true,
      recipe: null,
    });
    expect(view.days[2]?.recipe).toEqual({ id: "r1", name: "Chilli" });
    expect(view.days.map((d) => d.date)).toEqual([
      "2026-12-21",
      "2026-12-22",
      "2026-12-23",
      "2026-12-24",
      "2026-12-25",
      "2026-12-26",
      "2026-12-27",
    ]);
  });

  it("still shows the name of a recipe removed later", () => {
    const past: PlannerData = { ...data, dinners: { "2026-12-14": "old" } };
    const view = weekView(past, "2026-12-14", "2026-12-22");
    expect(view.days[0]?.recipe).toEqual({ id: "old", name: "Lasagne" });
  });
});

describe("setDinner on a planned day", () => {
  it("replaces the recipe", () => {
    const next = setDinner(data, "2026-12-21", "r1");
    expect(next.dinners).toEqual({ "2026-12-21": "r1" });
  });
});

describe("clearDinner", () => {
  const planned: PlannerData = { ...data, dinners: { "2026-12-21": "r2", "2026-12-22": "r1" } };

  it("removes that day's dinner and leaves other days unchanged", () => {
    const next = clearDinner(planned, "2026-12-21");
    expect(next.dinners).toEqual({ "2026-12-22": "r1" });
    expect("2026-12-21" in next.dinners).toBe(false);
    expect(next.recipes).toEqual(planned.recipes);
  });

  it("does not change the data it is given", () => {
    clearDinner(planned, "2026-12-21");
    expect(planned.dinners).toEqual({ "2026-12-21": "r2", "2026-12-22": "r1" });
  });

  it("returns equal data for an unplanned day", () => {
    expect(clearDinner(planned, "2026-12-25")).toEqual(planned);
  });
});

describe("weekView for other weeks", () => {
  const twoWeeks: PlannerData = {
    ...data,
    dinners: { "2026-12-23": "r1", "2026-12-30": "r2", "2026-12-16": "r2" },
  };

  it("shows only that week's dinners and is not the current week", () => {
    const next = weekView(twoWeeks, "2026-12-28", "2026-12-22");
    expect(next.isCurrent).toBe(false);
    expect(next.label).toBe("Mon 28 Dec 2026 – Sun 3 Jan 2027");
    expect(next.days.filter((d) => d.recipe !== null).map((d) => [d.date, d.recipe?.name])).toEqual([
      ["2026-12-30", "Fish pie"],
    ]);
    expect(next.days.some((d) => d.isToday)).toBe(false);
  });

  it("keeps dinners in different weeks out of each other's views", () => {
    const current = weekView(twoWeeks, "2026-12-21", "2026-12-22");
    const previous = weekView(twoWeeks, "2026-12-14", "2026-12-22");
    expect(current.days.filter((d) => d.recipe).map((d) => d.date)).toEqual(["2026-12-23"]);
    expect(previous.days.filter((d) => d.recipe).map((d) => d.date)).toEqual(["2026-12-16"]);
    expect(previous.isCurrent).toBe(false);
  });
});
