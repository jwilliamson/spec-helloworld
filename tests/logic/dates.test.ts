import { describe, expect, it } from "vitest";
import {
  addWeeks,
  dayLabel,
  isCurrentWeek,
  isIsoDate,
  toIsoDate,
  weekDays,
  weekLabel,
  weekStart,
} from "../../src/logic/dates";

describe("toIsoDate", () => {
  it("gives the local calendar date", () => {
    expect(toIsoDate(new Date(2026, 11, 21, 23, 59))).toBe("2026-12-21");
    expect(toIsoDate(new Date(2026, 0, 5, 0, 0))).toBe("2026-01-05");
  });
});

describe("isIsoDate", () => {
  it("accepts a real date written as YYYY-MM-DD", () => {
    expect(isIsoDate("2026-12-21")).toBe(true);
    expect(isIsoDate("2028-02-29")).toBe(true);
  });
  it("rejects dates that do not exist", () => {
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("2026-02-29")).toBe(false);
    expect(isIsoDate("2026-13-01")).toBe(false);
  });
  it("rejects other formats", () => {
    expect(isIsoDate("2026-2-3")).toBe(false);
    expect(isIsoDate("2026-12-21T10:00")).toBe(false);
    expect(isIsoDate("")).toBe(false);
    expect(isIsoDate("20261221")).toBe(false);
    expect(isIsoDate(" 2026-12-21")).toBe(false);
  });
});

describe("weekStart", () => {
  it("returns a Monday unchanged", () => {
    expect(weekStart("2026-12-21")).toBe("2026-12-21");
  });
  it("returns the previous Monday for a Sunday", () => {
    expect(weekStart("2026-12-27")).toBe("2026-12-21");
  });
  it("crosses a year end", () => {
    expect(weekStart("2027-01-01")).toBe("2026-12-28");
  });
});

describe("addWeeks", () => {
  it("moves one week either way", () => {
    expect(addWeeks("2026-12-21", 1)).toBe("2026-12-28");
    expect(addWeeks("2026-12-21", -1)).toBe("2026-12-14");
  });
  it("crosses month and year ends", () => {
    expect(addWeeks("2026-11-30", 1)).toBe("2026-12-07");
    expect(addWeeks("2026-12-28", 1)).toBe("2027-01-04");
    expect(addWeeks("2027-01-04", -1)).toBe("2026-12-28");
  });
  it("crosses the UK clock changes", () => {
    expect(addWeeks("2026-03-23", 1)).toBe("2026-03-30");
    expect(addWeeks("2026-03-30", -1)).toBe("2026-03-23");
    expect(addWeeks("2026-10-19", 1)).toBe("2026-10-26");
    expect(addWeeks("2026-10-26", -1)).toBe("2026-10-19");
  });
});

describe("weekDays", () => {
  it("lists seven dates Monday to Sunday", () => {
    expect(weekDays("2026-12-28")).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
  });
  it("is correct across a clock change", () => {
    expect(weekDays("2026-10-19")[6]).toBe("2026-10-25");
    expect(weekDays("2026-03-23")[6]).toBe("2026-03-29");
  });
});

describe("weekLabel", () => {
  it("shows one month when the week stays in it", () => {
    expect(weekLabel("2026-12-21")).toBe("Mon 21 – Sun 27 Dec 2026");
  });
  it("shows both months when the week crosses them", () => {
    expect(weekLabel("2026-11-30")).toBe("Mon 30 Nov – Sun 6 Dec 2026");
  });
  it("shows both years when the week crosses them", () => {
    expect(weekLabel("2026-12-28")).toBe("Mon 28 Dec 2026 – Sun 3 Jan 2027");
  });
});

describe("dayLabel", () => {
  it("gives weekday, day and month", () => {
    expect(dayLabel("2026-12-23")).toBe("Wednesday 23 December");
    expect(dayLabel("2027-01-01")).toBe("Friday 1 January");
  });
});

describe("isCurrentWeek", () => {
  it("is true when today is in the week", () => {
    expect(isCurrentWeek("2026-12-21", "2026-12-21")).toBe(true);
    expect(isCurrentWeek("2026-12-21", "2026-12-27")).toBe(true);
  });
  it("is false otherwise", () => {
    expect(isCurrentWeek("2026-12-21", "2026-12-28")).toBe(false);
    expect(isCurrentWeek("2026-12-21", "2026-12-20")).toBe(false);
  });
});
