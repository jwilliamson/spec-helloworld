# Contract: User Interface

What the single screen shows and how each control behaves, including labels and keyboard
use (Constitution Principle V). Wording here is the wording the app uses.

## Layout

One page, top to bottom:

1. **Header**: app title "Meal Planner".
2. **Status area**: an `aria-live="polite"` region for messages (load problems, save
   failures, validation errors). Empty when there is nothing to say. A validation message
   stays until the next add or rename succeeds, another message replaces it, or the rename
   form it belongs to is cancelled; other actions do not clear it.
3. **Week navigation**, in this order: "Previous week" button, the week label as a heading
   (e.g. "Mon 21 – Sun 27 Dec 2026", with "(this week)" when current), "Next week" button,
   and a "This week" button, shown only when viewing another week. Using "This week" moves
   focus to the week heading, which can take focus from script but is not in the Tab order.
4. **Week view**: seven day cards, Monday to Sunday.
   - ≥ 60em wide (960px at the default text size): one row of seven columns, all visible
     without scrolling (SC-003). Text and buttons always stay inside their day card.
   - < 60em wide: one column; the page scrolls vertically; nothing is wider than the
     screen (FR-020, SC-007).
5. **Recipes section**: "Add a recipe" form and the list of active recipes.

## Day card

- Heading: weekday and date, e.g. "Wednesday 23 December". Today's card is marked
  "Today" in text (not only by colour).
- Body: the recipe name, or "Nothing planned". Long names wrap within the card.
- Button: "Choose dinner" when unplanned, "Change dinner" when planned. Its accessible name
  includes the day, e.g. "Change dinner for Wednesday 23 December".

## Choose-dinner dialog

Opened from a day card's button, as a modal `<dialog>`.

| Element | Label / text | Behaviour |
|---------|--------------|-----------|
| Title | "Dinner for Wednesday 23 December" | — |
| Text input | "Filter recipes" (visible `<label>`) | Focused on open. Narrows the list as you type (FR-004). |
| Recipe list | One button per matching active recipe | Activating a button plans it for the day and closes the dialog (FR-004, FR-005). |
| No matches | "No recipes match "<text>"." | Shown in place of the list; day unchanged. |
| No recipes at all | "You have no recipes yet. Add one in the Recipes section." | Shown in place of the list. |
| "Clear this day" button | Shown only if the day is planned | Clears the dinner and closes (FR-006). |
| "Cancel" button | — | Closes without changes. Escape does the same. |

On close, focus returns to the day card's button.

## Recipes section

**Add a recipe form**

- Text input labelled "Recipe name"; "Add recipe" submit button; Enter submits.
- On success the input is cleared and keeps focus.
- Errors are shown next to the input, linked with `aria-describedby`, and the input keeps
  its text:
  - "Enter a recipe name."
  - "Recipe names can be up to 100 characters."
  - "You already have a recipe called "<name>"." (`<name>` is the text as typed, trimmed,
    e.g. "chilli" even if the saved recipe is "Chilli")

**Recipe list** (active recipes, sorted by name)

- Each row: the name, a "Rename" button and a "Remove" button, each naming the recipe in
  its accessible name (e.g. "Rename Chilli").
- **Rename**: the row becomes a form with an input labelled "New name for Chilli", "Save"
  and "Cancel" buttons. Same error messages as adding. Escape cancels. After Save or
  Cancel, focus returns to that row's "Rename" button (with the new name after a save).
  Starting a rename on another row cancels the open one, as Cancel would; every row keeps
  its buttons throughout.
- **Remove**:
  - Not planned today or later: removed straight away; status says "Removed Chilli."
  - Planned on N days from today: a confirmation `<dialog>`: "Chilli is planned on N
    upcoming days. Remove it? Those days will become unplanned. Past weeks are not
    changed." When N is 1 the message reads "on 1 upcoming day … That day will become
    unplanned." Buttons "Remove" and "Keep". Focus starts on "Keep" (FR-012). "Keep" or
    Escape closes it and returns focus to that row's "Remove" button.
  - After a recipe is removed (either way), its row is gone, so focus moves to the
    "Recipes" section heading, which can take focus from script but is not in the Tab
    order.

## Messages in the status area

| When | Message |
|------|---------|
| Saved data could not be loaded | "Your earlier plans could not be loaded, so the planner has started empty." |
| Storage unavailable at start | "This browser is not letting the planner save. Changes will be lost when you close it." |
| A save fails | "That change could not be saved. It is still shown, but may be lost when you close the planner." |

## Keyboard

- Everything above is reachable with Tab / Shift+Tab in reading order; Enter or Space
  activates buttons; Escape closes dialogs and cancels rename.
- Every focusable element has a visible focus outline (not removed by CSS).
- No action needs a mouse, hover, drag or long press.
