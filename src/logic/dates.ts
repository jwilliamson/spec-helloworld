// The only module that imports date-fns (research.md R2). Everything else works with
// IsoDate strings through these functions.
import {
  addDays,
  addWeeks as addWeeksFns,
  format,
  isSameWeek,
  isValid,
  parseISO,
  startOfWeek,
} from "date-fns";
import type { IsoDate } from "./types";

// parseISO reads a date-only IsoDate as local midnight.
const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const WEEK = { weekStartsOn: 1 } as const;

export function toIsoDate(date: Date): IsoDate {
  return format(date, "yyyy-MM-dd");
}

export function isIsoDate(text: string): boolean {
  if (!ISO_PATTERN.test(text)) return false;
  const date = parseISO(text);
  // parseISO rolls nothing over, but check the round trip to reject e.g. 2026-02-30.
  return isValid(date) && toIsoDate(date) === text;
}

export function weekStart(day: IsoDate): IsoDate {
  return toIsoDate(startOfWeek(parseISO(day), WEEK));
}

export function addWeeks(start: IsoDate, n: number): IsoDate {
  return toIsoDate(addWeeksFns(parseISO(start), n));
}

export function weekDays(start: IsoDate): IsoDate[] {
  const monday = parseISO(start);
  return Array.from({ length: 7 }, (_, i) => toIsoDate(addDays(monday, i)));
}

export function weekLabel(start: IsoDate): string {
  const first = parseISO(start);
  const last = addDays(first, 6);
  // The start shows only what differs from the end: day, then month, then year.
  const startFormat =
    first.getFullYear() !== last.getFullYear()
      ? "EEE d MMM yyyy"
      : first.getMonth() !== last.getMonth()
        ? "EEE d MMM"
        : "EEE d";
  return `${format(first, startFormat)} – ${format(last, "EEE d MMM yyyy")}`;
}

export function dayLabel(day: IsoDate): string {
  return format(parseISO(day), "EEEE d MMMM");
}

export function isCurrentWeek(start: IsoDate, today: IsoDate): boolean {
  return isSameWeek(parseISO(start), parseISO(today), WEEK);
}
