import { useRef } from "react";
import type { WeekView } from "../logic/plan";

interface Props {
  week: WeekView;
  onPrevious: () => void;
  onNext: () => void;
  onThisWeek: () => void;
}

function weekTitle(week: WeekView): string {
  return week.isCurrent ? `${week.label} (this week)` : week.label;
}

/** Week navigation around the week label heading (ui.md "Layout" item 3). */
export function WeekNav({ week, onPrevious, onNext, onThisWeek }: Props) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  function thisWeek() {
    onThisWeek();
    // The "This week" button disappears, so keep focus somewhere sensible.
    headingRef.current?.focus();
  }

  return (
    <div className="week__nav">
      <button type="button" onClick={onPrevious}>
        Previous week
      </button>
      <h2 id="week-heading" ref={headingRef} tabIndex={-1}>
        {weekTitle(week)}
      </h2>
      {/* Kept together so they sit at the right edge when the days are stacked. */}
      <div className="week__nav-end">
        <button type="button" onClick={onNext}>
          Next week
        </button>
        {!week.isCurrent && (
          <button type="button" onClick={thisWeek}>
            This week
          </button>
        )}
      </div>
    </div>
  );
}
