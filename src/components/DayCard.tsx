import type { DayView } from "../logic/plan";

interface Props {
  day: DayView;
  onChoose: (day: DayView, button: HTMLButtonElement) => void;
}

/** One day of the week (ui.md "Day card"). */
export function DayCard({ day, onChoose }: Props) {
  const action = day.recipe ? "Change dinner" : "Choose dinner";
  return (
    <li className={day.isToday ? "day day--today" : "day"}>
      <h3 className="day__heading">
        {day.label}
        {day.isToday && <span className="day__today"> Today</span>}
      </h3>
      <p className={day.recipe ? "day__dinner" : "day__dinner day__dinner--empty"}>
        {day.recipe ? day.recipe.name : "Nothing planned"}
      </p>
      <button
        type="button"
        aria-label={`${action} for ${day.label}`}
        onClick={(event) => onChoose(day, event.currentTarget)}
      >
        {action}
      </button>
    </li>
  );
}
