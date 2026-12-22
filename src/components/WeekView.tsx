import type { ReactNode } from "react";
import type { DayView, WeekView as Week } from "../logic/plan";
import { DayCard } from "./DayCard";

interface Props {
  week: Week;
  onChoose: (day: DayView, button: HTMLButtonElement) => void;
  /** The week navigation, which holds the week heading. */
  heading: ReactNode;
}

/** The seven day cards for one week (ui.md "Layout" items 3–4). */
export function WeekView({ week, onChoose, heading }: Props) {
  return (
    <section className="week" aria-labelledby="week-heading">
      {heading}
      <ol className="week__days">
        {week.days.map((day) => (
          <DayCard key={day.date} day={day} onChoose={onChoose} />
        ))}
      </ol>
    </section>
  );
}
