import { useState } from "react";
import { DinnerDialog } from "./components/DinnerDialog";
import { RecipeSection, nameErrorMessage } from "./components/RecipeSection";
import { StatusMessage } from "./components/StatusMessage";
import { WeekView } from "./components/WeekView";
import { toIsoDate, weekStart } from "./logic/dates";
import { setDinner, weekView, type DayView } from "./logic/plan";
import { activeRecipes, addRecipe } from "./logic/recipes";
import type { IsoDate, PlannerData, RecipeId } from "./logic/types";

const EMPTY: PlannerData = { recipes: [], dinners: {} };

interface OpenDialog {
  day: DayView;
  returnFocus: HTMLButtonElement;
}

export function App() {
  // Worked out once, so the week shown does not change past midnight (spec.md Edge Cases).
  const [today] = useState<IsoDate>(() => toIsoDate(new Date()));
  const [start] = useState<IsoDate>(() => weekStart(today));
  const [data, setData] = useState<PlannerData>(EMPTY);
  const [status, setStatus] = useState<string | null>(null);
  const [dialog, setDialog] = useState<OpenDialog | null>(null);

  function change(next: PlannerData) {
    setData(next);
  }

  function handleAdd(name: string): string | null {
    const result = addRecipe(data, name, crypto.randomUUID());
    if (!result.ok) {
      const message = nameErrorMessage(result.error, name);
      setStatus(message);
      return message;
    }
    change(result.value);
    setStatus(null);
    return null;
  }

  /** Called from the dialog's "close" event, once the page is no longer inert. */
  function closeDialog() {
    if (!dialog) return;
    setDialog(null);
    // Return focus to the day's button (ui.md "Choose-dinner dialog").
    dialog.returnFocus.focus();
  }

  function handlePick(id: RecipeId) {
    if (!dialog) return;
    change(setDinner(data, dialog.day.date, id));
  }

  const week = weekView(data, start, today);
  const recipes = activeRecipes(data);

  return (
    <>
      <header>
        <h1>Meal Planner</h1>
      </header>
      <main>
        <StatusMessage message={status} />
        <WeekView week={week} onChoose={(day, button) => setDialog({ day, returnFocus: button })} />
        <RecipeSection recipes={recipes} onAdd={handleAdd} />
      </main>
      {dialog && (
        <DinnerDialog
          dayLabel={dialog.day.label}
          recipes={recipes}
          onPick={handlePick}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
