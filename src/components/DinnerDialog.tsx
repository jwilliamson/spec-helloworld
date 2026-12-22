import { useEffect, useId, useRef, useState } from "react";
import { filterRecipes } from "../logic/recipes";
import type { Recipe, RecipeId } from "../logic/types";

interface Props {
  dayLabel: string;
  recipes: Recipe[];
  isPlanned: boolean;
  onPick: (id: RecipeId) => void;
  onClear: () => void;
  onClose: () => void;
}

/**
 * The choose-dinner dialog (ui.md "Choose-dinner dialog"). Mounted while open; a native
 * modal <dialog> gives focus trapping and Escape (research.md R3).
 */
export function DinnerDialog({ dayLabel, recipes, isPlanned, onPick, onClear, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const filterRef = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("");
  const titleId = useId();
  const filterId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    filterRef.current?.focus();
  }, []);

  const matches = filterRecipes(recipes, text);
  // Every way out closes the native dialog, whose "close" event calls onClose.
  const close = () => dialogRef.current?.close();

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby={titleId} onClose={onClose}>
      <h2 id={titleId}>Dinner for {dayLabel}</h2>
      <label htmlFor={filterId}>Filter recipes</label>
      <input
        id={filterId}
        ref={filterRef}
        type="text"
        autoComplete="off"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {recipes.length === 0 ? (
        <p>You have no recipes yet. Add one in the Recipes section.</p>
      ) : matches.length === 0 ? (
        <p>No recipes match "{text.trim()}".</p>
      ) : (
        <ul className="dialog__recipes">
          {matches.map((recipe) => (
            <li key={recipe.id}>
              <button type="button" onClick={() => {
                  onPick(recipe.id);
                  close();
                }}>
                {recipe.name}
              </button>
            </li>
          ))}
        </ul>
      )}
      <div className="dialog__actions">
        {isPlanned && (
          <button
            type="button"
            onClick={() => {
              onClear();
              close();
            }}
          >
            Clear this day
          </button>
        )}
        <button type="button" onClick={close}>
          Cancel
        </button>
      </div>
    </dialog>
  );
}
