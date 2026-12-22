import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import type { NameError } from "../logic/recipes";
import type { Recipe, RecipeId } from "../logic/types";

export function nameErrorMessage(error: NameError, name: string): string {
  switch (error) {
    case "empty":
      return "Enter a recipe name.";
    case "too-long":
      return "Recipe names can be up to 100 characters.";
    case "duplicate":
      return `You already have a recipe called "${name.trim()}".`;
  }
}

interface Props {
  recipes: Recipe[];
  /** Focused from script after a recipe is removed and its row disappears. */
  headingRef: RefObject<HTMLHeadingElement | null>;
  /** Each returns an error message, or null on success. */
  onAdd: (name: string) => string | null;
  onRename: (id: RecipeId, name: string) => string | null;
  /** A rename form closed without saving; `error` is the message it was showing, if any. */
  onRenameCancel: (error: string | null) => void;
  onRemove: (recipe: Recipe, button: HTMLButtonElement) => void;
}

interface Editing {
  id: RecipeId;
  text: string;
  error: string | null;
}

/** The "Add a recipe" form and the list of active recipes (ui.md "Recipes section"). */
export function RecipeSection({ recipes, headingRef, onAdd, onRename, onRenameCancel, onRemove }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Editing | null>(null);
  // After a rename form opens or closes, focus moves once the row has re-rendered.
  const [focusTarget, setFocusTarget] = useState<{ id: RecipeId; on: "input" | "rename" } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const renameButtons = useRef(new Map<RecipeId, HTMLButtonElement>());
  const inputId = useId();
  const errorId = useId();
  const renameErrorId = useId();

  useLayoutEffect(() => {
    if (!focusTarget) return;
    if (focusTarget.on === "input") renameInputRef.current?.focus();
    else renameButtons.current.get(focusTarget.id)?.focus();
    setFocusTarget(null);
  }, [focusTarget]);

  function submit(event: FormEvent) {
    event.preventDefault();
    const message = onAdd(name);
    setError(message);
    if (message === null) setName("");
    inputRef.current?.focus();
  }

  function startRename(recipe: Recipe) {
    // Starting another rename cancels the open one, the same way as Cancel.
    if (editing) onRenameCancel(editing.error);
    setEditing({ id: recipe.id, text: recipe.name, error: null });
    setFocusTarget({ id: recipe.id, on: "input" });
  }

  function cancelRename() {
    if (!editing) return;
    onRenameCancel(editing.error);
    setFocusTarget({ id: editing.id, on: "rename" });
    setEditing(null);
  }

  function saveRename(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    const message = onRename(editing.id, editing.text);
    if (message !== null) {
      setEditing({ ...editing, error: message });
      renameInputRef.current?.focus();
      return;
    }
    setFocusTarget({ id: editing.id, on: "rename" });
    setEditing(null);
  }

  function renameKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      event.preventDefault();
      cancelRename();
    }
  }

  return (
    <section className="recipes" aria-labelledby="recipes-heading">
      <h2 id="recipes-heading" ref={headingRef} tabIndex={-1}>
        Recipes
      </h2>
      <form className="recipes__add" onSubmit={submit} noValidate>
        <h3>Add a recipe</h3>
        <label htmlFor={inputId}>Recipe name</label>
        <div className="field">
          <input
            id={inputId}
            ref={inputRef}
            type="text"
            autoComplete="off"
            value={name}
            aria-invalid={error !== null}
            aria-describedby={error !== null ? errorId : undefined}
            onChange={(event) => setName(event.target.value)}
          />
          <button type="submit">Add recipe</button>
        </div>
        {error !== null && (
          <p id={errorId} className="error">
            {error}
          </p>
        )}
      </form>
      {recipes.length === 0 ? (
        <p>No recipes yet.</p>
      ) : (
        <ul className="recipes__list">
          {recipes.map((recipe) =>
            editing?.id === recipe.id ? (
              <li key={recipe.id} className="recipes__row">
                <form className="recipes__rename" onSubmit={saveRename} onKeyDown={renameKeyDown} noValidate>
                  <label htmlFor={`${renameErrorId}-input`}>New name for {recipe.name}</label>
                  <div className="field">
                    <input
                      id={`${renameErrorId}-input`}
                      ref={renameInputRef}
                      type="text"
                      autoComplete="off"
                      value={editing.text}
                      aria-invalid={editing.error !== null}
                      aria-describedby={editing.error !== null ? renameErrorId : undefined}
                      onChange={(event) => setEditing({ ...editing, text: event.target.value })}
                    />
                    <button type="submit">Save</button>
                    <button type="button" onClick={cancelRename}>
                      Cancel
                    </button>
                  </div>
                  {editing.error !== null && (
                    <p id={renameErrorId} className="error">
                      {editing.error}
                    </p>
                  )}
                </form>
              </li>
            ) : (
              <li key={recipe.id} className="recipes__row">
                <span className="recipes__name">{recipe.name}</span>
                <button
                  type="button"
                  aria-label={`Rename ${recipe.name}`}
                  ref={(button) => {
                    if (button) renameButtons.current.set(recipe.id, button);
                    else renameButtons.current.delete(recipe.id);
                  }}
                  onClick={() => startRename(recipe)}
                >
                  Rename
                </button>
                <button
                  type="button"
                  aria-label={`Remove ${recipe.name}`}
                  onClick={(event) => onRemove(recipe, event.currentTarget)}
                >
                  Remove
                </button>
              </li>
            ),
          )}
        </ul>
      )}
    </section>
  );
}
