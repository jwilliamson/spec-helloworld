import { dayLabel, isCurrentWeek, weekDays, weekLabel } from "./dates";
import type { IsoDate, PlannerData, RecipeId } from "./types";

export interface DayView {
  date: IsoDate;
  label: string;
  isToday: boolean;
  recipe: { id: RecipeId; name: string } | null;
}

export interface WeekView {
  start: IsoDate;
  label: string;
  isCurrent: boolean;
  days: DayView[];
}

export function setDinner(data: PlannerData, day: IsoDate, recipeId: RecipeId): PlannerData {
  const recipe = data.recipes.find((r) => r.id === recipeId);
  if (!recipe || recipe.removed) return data;
  return { ...data, dinners: { ...data.dinners, [day]: recipeId } };
}

export function clearDinner(data: PlannerData, day: IsoDate): PlannerData {
  if (!(day in data.dinners)) return data;
  const { [day]: _cleared, ...dinners } = data.dinners;
  return { ...data, dinners };
}

export function weekView(data: PlannerData, start: IsoDate, today: IsoDate): WeekView {
  const names = new Map(data.recipes.map((r) => [r.id, r.name]));
  return {
    start,
    label: weekLabel(start),
    isCurrent: isCurrentWeek(start, today),
    days: weekDays(start).map((date) => {
      const id = data.dinners[date];
      const name = id === undefined ? undefined : names.get(id);
      return {
        date,
        label: dayLabel(date),
        isToday: date === today,
        recipe: id !== undefined && name !== undefined ? { id, name } : null,
      };
    }),
  };
}
