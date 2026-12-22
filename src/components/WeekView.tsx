import type { ReactNode } from "react";
import type { DayView, WeekView as Week } from "../logic/plan";
import { DayCard } from "./DayCard";

interface Props {
  week: Week;
  onChoose: (day: DayView, button: HTMLButtonElement) => void;
  /** Rendered in place of the plain heading (the week navigation, US4). */
  heading?: ReactNode;
}

export function weekTitle(week: Week): string {
  return week.isCurrent ? `${week.label} (this week)` : week.label;
}

/** The seven day cards for one week (ui.md "Layout" items 3–4). */
export function WeekView({ week, onChoose, heading }: Props) {
  return (
    <section className="week" aria-labelledby="week-heading">
      {heading ?? <h2 id="week-heading">{weekTitle(week)}</h2>}
      <ol className="week__days">
        {week.days.map((day) => (
          <DayCard key={day.date} day={day} onChoose={onChoose} />
        ))}
      </ol>
    </section>
  );
}
