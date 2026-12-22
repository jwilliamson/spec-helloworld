import { useEffect, useRef, useState } from "react";
import { ConfirmDialog } from "./components/ConfirmDialog";
import { DinnerDialog } from "./components/DinnerDialog";
import { RecipeSection, nameErrorMessage } from "./components/RecipeSection";
import { StatusMessage } from "./components/StatusMessage";
import { WeekNav } from "./components/WeekNav";
import { WeekView } from "./components/WeekView";
import { addWeeks, toIsoDate, weekStart } from "./logic/dates";
import { clearDinner, setDinner, weekView, type DayView } from "./logic/plan";
import { activeRecipes, addRecipe, removeRecipe, renameRecipe, upcomingUses } from "./logic/recipes";
import type { IsoDate, PlannerData, Recipe, RecipeId } from "./logic/types";
import { STORAGE_KEY, load, save, type LoadResult } from "./storage/storage";

const MESSAGES = {
  corrupt: "Your earlier plans could not be loaded, so the planner has started empty.",
  unavailable: "This browser is not letting the planner save. Changes will be lost when you close it.",
  saveFailed: "That change could not be saved. It is still shown, but may be lost when you close the planner.",
} as const;

/** Reading window.localStorage itself can throw when storage is blocked. */
function browserStorage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function loadFromBrowser(): LoadResult {
  const store = browserStorage();
  if (!store) return { data: { recipes: [], dinners: {} }, problem: "unavailable" };
  return load(store, Date.now);
}

// Loaded once per page, so React's development double-render cannot write two backups.
let firstLoad: LoadResult | null = null;
function initialLoad(): LoadResult {
  firstLoad ??= loadFromBrowser();
  return firstLoad;
}

interface OpenDialog {
  day: DayView;
  returnFocus: HTMLButtonElement;
}

interface PendingRemoval {
  recipe: Recipe;
  upcoming: number;
  returnFocus: HTMLButtonElement;
}

export function App() {
  // Worked out once, so the week shown does not change past midnight (spec.md Edge Cases).
  const [today] = useState<IsoDate>(() => toIsoDate(new Date()));
  const [start, setStart] = useState<IsoDate>(() => weekStart(today));
  const [data, setData] = useState<PlannerData>(() => initialLoad().data);
  const [status, setStatus] = useState<string | null>(() => {
    const { problem } = initialLoad();
    return problem ? MESSAGES[problem] : null;
  });
  const [dialog, setDialog] = useState<OpenDialog | null>(null);
  const [removal, setRemoval] = useState<PendingRemoval | null>(null);
  const recipesHeading = useRef<HTMLHeadingElement>(null);
  // Set by "Remove" just before the dialog closes; a ref, so the close handler sees it at once.
  const removalConfirmed = useRef(false);

  // Another tab saved: show its data, so the most recent change wins (research.md R5).
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      setData(loadFromBrowser().data);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  /** Every change is saved straight away (FR-013); a failed save keeps the plan on screen. */
  function change(next: PlannerData) {
    setData(next);
    const store = browserStorage();
    const saved = store ? save(store, next) : { ok: false };
    if (!saved.ok) setStatus(MESSAGES.saveFailed);
  }

  function handleAdd(name: string): string | null {
    const result = addRecipe(data, name, crypto.randomUUID());
    if (!result.ok) {
      const message = nameErrorMessage(result.error, name);
      setStatus(message);
      return message;
    }
    setStatus(null);
    change(result.value);
    return null;
  }

  function handleRename(id: RecipeId, name: string): string | null {
    const result = renameRecipe(data, id, name);
    if (!result.ok) {
      // "not-found" only happens if another tab removed it meanwhile; the row then goes away.
      const message = result.error === "not-found" ? null : nameErrorMessage(result.error, name);
      if (message) setStatus(message);
      return message;
    }
    setStatus(null);
    change(result.value);
    return null;
  }

  function handleRenameCancel(error: string | null) {
    if (error !== null && status === error) setStatus(null);
  }

  function removeNow(recipe: Recipe) {
    change(removeRecipe(data, recipe.id, today));
    // The row is gone, so focus moves to the Recipes heading (spec.md Clarifications).
    recipesHeading.current?.focus();
  }

  function handleRemove(recipe: Recipe, button: HTMLButtonElement) {
    const upcoming = upcomingUses(data, recipe.id, today);
    if (upcoming === 0) {
      setStatus(`Removed ${recipe.name}.`);
      removeNow(recipe);
      return;
    }
    removalConfirmed.current = false;
    setRemoval({ recipe, upcoming, returnFocus: button });
  }

  /** Called from the confirmation's "close" event, after "Remove", "Keep" or Escape. */
  function closeRemoval() {
    if (!removal) return;
    setRemoval(null);
    if (removalConfirmed.current) removeNow(removal.recipe);
    else removal.returnFocus.focus();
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

  function handleClear() {
    if (!dialog) return;
    change(clearDinner(data, dialog.day.date));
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
        <WeekView
          week={week}
          onChoose={(day, button) => setDialog({ day, returnFocus: button })}
          heading={
            <WeekNav
              week={week}
              onPrevious={() => setStart(addWeeks(start, -1))}
              onNext={() => setStart(addWeeks(start, 1))}
              onThisWeek={() => setStart(weekStart(today))}
            />
          }
        />
        <RecipeSection
          recipes={recipes}
          headingRef={recipesHeading}
          onAdd={handleAdd}
          onRename={handleRename}
          onRenameCancel={handleRenameCancel}
          onRemove={handleRemove}
        />
      </main>
      {dialog && (
        <DinnerDialog
          dayLabel={dialog.day.label}
          recipes={recipes}
          isPlanned={data.dinners[dialog.day.date] !== undefined}
          onPick={handlePick}
          onClear={handleClear}
          onClose={closeDialog}
        />
      )}
      {removal && (
        <ConfirmDialog
          name={removal.recipe.name}
          upcoming={removal.upcoming}
          onRemove={() => {
            removalConfirmed.current = true;
          }}
          onClose={closeRemoval}
        />
      )}
    </>
  );
}
