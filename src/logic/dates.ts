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

const ISO_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const WEEK = { weekStartsOn: 1 } as const;

/** Reads an IsoDate as local midnight. */
function parse(day: IsoDate): Date {
  return parseISO(day);
}

export function toIsoDate(date: Date): IsoDate {
  return format(date, "yyyy-MM-dd");
}

export function isIsoDate(text: string): boolean {
  if (!ISO_PATTERN.test(text)) return false;
  const date = parse(text);
  // parseISO rolls nothing over, but check the round trip to reject e.g. 2026-02-30.
  return isValid(date) && toIsoDate(date) === text;
}

export function weekStart(day: IsoDate): IsoDate {
  return toIsoDate(startOfWeek(parse(day), WEEK));
}

export function addWeeks(start: IsoDate, n: number): IsoDate {
  return toIsoDate(addWeeksFns(parse(start), n));
}

export function weekDays(start: IsoDate): IsoDate[] {
  const monday = parse(start);
  return Array.from({ length: 7 }, (_, i) => toIsoDate(addDays(monday, i)));
}

export function weekLabel(start: IsoDate): string {
  const first = parse(start);
  const last = addDays(first, 6);
  if (first.getFullYear() !== last.getFullYear()) {
    return `${format(first, "EEE d MMM yyyy")} – ${format(last, "EEE d MMM yyyy")}`;
  }
  if (first.getMonth() !== last.getMonth()) {
    return `${format(first, "EEE d MMM")} – ${format(last, "EEE d MMM yyyy")}`;
  }
  return `${format(first, "EEE d")} – ${format(last, "EEE d MMM yyyy")}`;
}

export function dayLabel(day: IsoDate): string {
  return format(parse(day), "EEEE d MMMM");
}

export function isCurrentWeek(start: IsoDate, today: IsoDate): boolean {
  return isSameWeek(parse(start), parse(today), WEEK);
}
