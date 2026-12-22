import { useId, useRef, useState, type FormEvent } from "react";
import type { NameError } from "../logic/recipes";
import type { Recipe } from "../logic/types";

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
  /** Returns an error message, or null when the recipe was added. */
  onAdd: (name: string) => string | null;
}

/** The "Add a recipe" form and the list of active recipes (ui.md "Recipes section"). */
export function RecipeSection({ recipes, onAdd }: Props) {
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const errorId = useId();

  function submit(event: FormEvent) {
    event.preventDefault();
    const message = onAdd(name);
    setError(message);
    if (message === null) setName("");
    inputRef.current?.focus();
  }

  return (
    <section className="recipes" aria-labelledby="recipes-heading">
      <h2 id="recipes-heading">Recipes</h2>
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
          {recipes.map((recipe) => (
            <li key={recipe.id} className="recipes__row">
              <span className="recipes__name">{recipe.name}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
