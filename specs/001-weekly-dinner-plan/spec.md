# Feature Specification: Weekly Dinner Plan

**Feature Branch**: `001-weekly-dinner-plan`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "Plan a week of meals: pick a recipe for each day's dinner, see the week at a glance, and keep it saved in the browser between visits."

## Clarifications

### Session 2026-12-21

- Q: Where do recipes come from? → A: Users add recipes by name only, and can rename or
  remove them. Ingredients come later with the shopping-list feature.
- Q: Which week does the plan cover? → A: Real calendar weeks with dates. The planner opens
  on the current week, and the user can move to previous and next weeks.
- Q: When a recipe is removed, what happens to past weeks where it was cooked? → A: Past
  days keep the recipe's name; today and future days that used it become unplanned; the
  recipe no longer appears when picking dinners.
- Q: Which screen sizes must the planner work well on? → A: Laptop and phone. On a laptop
  all seven days fit on one screen; on a phone the days stack and scroll vertically, with
  nothing cut off and no sideways scrolling.
- Q: About how many recipes will the household keep? → A: Up to a few hundred. When picking
  a dinner, the user can type part of a name to narrow the list.

### Session 2026-12-22

- Q: What screen size counts as "a typical laptop" for seeing the whole week without
  scrolling? → A: A 1280 × 720 pixel browser window (SC-003).
- Q: In the duplicate-name error "You already have a recipe called "<name>".", which name
  is shown? → A: The user's typed text, trimmed (e.g. "chilli"), not the stored name
  (decided by stand-in, confirmed by the project owner on 2026-12-22; reason: the logic
  returns only "duplicate" and the input keeps the typed text, so no contract change is
  needed).
- Q: When is a validation message in the status area cleared? → A: When the next add or
  rename succeeds, when another status message replaces it, or when the rename form it
  belongs to is cancelled (decided by stand-in, confirmed by the project owner on
  2026-12-22; reason: smallest change that keeps the status area in step with the inline
  error, and "empty when there is nothing to say").
- Q: After "This week" is used, that button disappears; where does keyboard focus go, and
  where does the button sit? → A: Focus moves to the week label heading (focusable only
  from script, not in the Tab order); the button sits after "Next week" (decided by
  stand-in, confirmed by the project owner on 2026-12-22; reason: keeps ui.md's "shown
  only when" wording, announces the new week to screen readers, and keeps the other
  controls' positions and Tab order stable).
- Q: After a recipe is removed and its row disappears, where does keyboard focus go? → A:
  To the Recipes section heading (focusable only from script, not in the Tab order)
  (decided by stand-in, confirmed by the project owner on 2026-12-22; reason: same rule as
  for "This week", least code, and the status area still announces the removal).
- Q: After "Keep" or Escape in the remove confirmation, where does focus go? → A: Back to
  that recipe's "Remove" button (decided by stand-in, confirmed by the project owner on
  2026-12-22; reason: matches the rule that a dialog returns focus to the control that
  opened it).
- Q: After a rename is saved or cancelled, where does focus go? → A: To that recipe's
  "Rename" button, showing the new name after a save (decided by stand-in, confirmed by
  the project owner on 2026-12-22; reason: the form's controls disappear, and this returns
  focus to the control that opened it).
- Q: Can a second recipe's rename start while one is open? → A: Yes; starting it cancels
  the open rename the same way as Cancel, and all rows' buttons stay visible (decided by
  stand-in, confirmed by the project owner on 2026-12-22; reason: smaller change that
  keeps every control's position and Tab order).
- Q: From what width are the seven days shown side by side? → A: From 60em (960px at the
  default text size); below that they stack in one column. At 700px the cards were
  narrower than "Wednesday" and their button, so text spilled out (decided by the project
  owner).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Pick a dinner for each day and see the week (Priority: P1)

A member of the household opens the planner on the current week and sees its seven days,
with their dates, laid out together. They add the recipes they cook, by name, and choose
one for each day's dinner. As each choice is made, the week view updates so they can see
at a glance what is planned and which days are still empty.

**Why this priority**: This is the core value of the feature: deciding what to cook this
week and seeing the whole week in one place. Without it there is nothing to save.

**Independent Test**: Open the planner, add a few recipes, assign them to several days,
and confirm the week view shows each chosen recipe against the right day and date, with
the other days shown as unplanned.

**Acceptance Scenarios**:

1. **Given** a week with no dinners planned, **When** the user opens the planner, **Then**
   the current Monday–Sunday week is shown with each day's date, and every day is marked
   as having no dinner planned.
2. **Given** there are no recipes yet, **When** the user adds a recipe called "Chilli",
   **Then** "Chilli" is available to pick for any day.
3. **Given** "Chilli" is in the recipe list, **When** the user picks it for Wednesday,
   **Then** Wednesday shows "Chilli" and the other days are unchanged.
4. **Given** every day has a recipe, **When** the user views the week, **Then** all seven
   dinners are visible together without opening each day.
5. **Given** the user only has a keyboard, **When** they add a recipe and plan a dinner for
   every day, **Then** they can do so without a mouse, and every field they use has a
   visible label.

---

### User Story 2 - The plan is still there next time (Priority: P2)

The user plans some dinners, closes the browser, and later comes back on the same device
and browser. Their recipes and plans are shown exactly as they left them, even without an
internet connection.

**Why this priority**: A plan that disappears when the tab is closed is not useful for
a week of cooking, but the planning itself (P1) can be shown and tested first.

**Independent Test**: Add recipes and plan dinners for three days, close and reopen the
browser with the network disconnected, and confirm the same recipes and the same three
dinners are shown.

**Acceptance Scenarios**:

1. **Given** the user has added recipes and planned some dinners, **When** they close and
   reopen the planner in the same browser, **Then** the same recipes are listed and the
   same dinners appear on the same days.
2. **Given** the device has no network connection, **When** the user opens the planner
   and changes a dinner, **Then** the change is made and is still there on the next visit.
3. **Given** saved data cannot be read (for example it is damaged), **When** the user
   opens the planner, **Then** they see an empty current week and a message explaining that
   earlier data could not be loaded, rather than an error screen.

---

### User Story 3 - Change or clear a day's dinner (Priority: P3)

Plans change: the user swaps Thursday's recipe for a different one, or clears Friday
because they are eating out.

**Why this priority**: Useful for keeping the plan accurate through the week, but a
first version that only adds dinners still delivers value.

**Independent Test**: With dinners planned, replace one day's recipe and clear another,
then confirm the week view, and the next visit, show the replacement and the cleared day.

**Acceptance Scenarios**:

1. **Given** Thursday has a recipe, **When** the user picks a different recipe for
   Thursday, **Then** Thursday shows only the new recipe.
2. **Given** Friday has a recipe, **When** the user clears Friday, **Then** Friday is shown
   as having no dinner planned and the other days are unchanged.

---

### User Story 4 - Plan ahead and look back (Priority: P4)

On Sunday the user moves to next week and plans it in advance. Another time they move back
to last week to remember what they cooked.

**Why this priority**: Planning ahead is a common habit, and history helps avoid repeats,
but planning the current week (P1) is useful on its own.

**Independent Test**: Plan a dinner this week, move to next week and plan a different
dinner, move back, and confirm each week keeps its own plan.

**Acceptance Scenarios**:

1. **Given** the planner shows the current week, **When** the user moves to the next week,
   **Then** the following Monday–Sunday is shown with its dates and its own (initially
   empty) plan.
2. **Given** dinners are planned in two different weeks, **When** the user moves between
   those weeks, **Then** each week shows only its own dinners.
3. **Given** the user is viewing another week, **When** they choose to return to the
   current week, **Then** the week containing today is shown.
4. **Given** the user is viewing any week, **Then** it is clear which week it is (its date
   range) and whether it is the current week.

---

### User Story 5 - Rename or remove a recipe (Priority: P5)

The user fixes a typo in a recipe's name, or removes a recipe they no longer cook.

**Why this priority**: Keeps the recipe list tidy over time; the planner works without it.

**Independent Test**: Rename a recipe that is planned on some days and confirm those days
show the new name; remove a planned recipe and confirm what happens to those days.

**Acceptance Scenarios**:

1. **Given** "Chili" is planned on Monday, **When** the user renames it to "Chilli",
   **Then** Monday and every other day that uses it show "Chilli".
2. **Given** a recipe is planned on two upcoming days, **When** the user removes it,
   **Then** they are first told that it is planned on two upcoming days and asked to
   confirm.
3. **Given** the user confirms removing a planned recipe, **Then** the recipe no longer
   appears when picking dinners, and today and future days that used it are shown as
   having no dinner planned.
4. **Given** a removed recipe was the dinner on a day before today, **When** the user views
   that past week, **Then** that day still shows the recipe's name.

---

### Edge Cases

- No recipes exist yet: the week is still shown, and the user is shown how to add a recipe.
- Typing text that matches no recipe while choosing a dinner: the user is told nothing
  matches, and the day's current dinner is unchanged.
- A recipe name that is empty or only spaces: it is not accepted, and the user is told why.
- A recipe name that matches an existing one (ignoring upper/lower case and surrounding
  spaces): it is not accepted, and the user is told the recipe already exists.
- A new recipe is given the same name as a removed one: this is allowed; past days keep
  showing the removed recipe, and the new one is offered for planning.
- The same recipe is picked for more than one day, or in more than one week: this is allowed.
- A very long recipe name: it stays readable in the week view and does not hide other days.
- The week changes while the planner is open (e.g. past midnight on Sunday): the week
  being shown stays on screen until the user moves or reopens the planner.
- The browser cannot save (storage full or blocked): the user is told the change could not
  be saved, and the current plan stays on screen.
- The planner is open in two tabs at once: the most recent change wins, and reloading
  either tab shows the latest saved data.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The planner MUST show one calendar week at a time, Monday to Sunday, with each
  day's date, together in one view, each day with its dinner or a clear "nothing planned"
  state.
- **FR-002**: Users MUST be able to add a recipe by giving it a name.
- **FR-003**: Recipe names MUST NOT be empty, and MUST be unique, ignoring upper/lower case
  and surrounding spaces.
- **FR-004**: Users MUST be able to choose one recipe from their recipe list as the dinner
  for any day. While choosing, users MUST be able to type part of a recipe name to narrow
  the list to recipes whose names contain that text, ignoring upper/lower case.
- **FR-005**: Users MUST be able to replace a day's dinner with a different recipe.
- **FR-006**: Users MUST be able to clear a day's dinner.
- **FR-007**: The same recipe MAY be chosen for more than one day and in more than one week.
- **FR-008**: The planner MUST open on the current calendar week (the week containing
  today's date on the user's device).
- **FR-009**: Users MUST be able to move to the previous week, the next week, and back to
  the current week. Each week keeps its own plan.
- **FR-010**: The planner MUST show which week is being viewed (its date range) and whether
  it is the current week.
- **FR-011**: Users MUST be able to rename a recipe. Every day that uses it MUST then show
  the new name.
- **FR-012**: Users MUST be able to remove a recipe. If it is planned on today or any later
  day, the user MUST be told how many such days and asked to confirm. On removal, the
  recipe MUST no longer be offered when picking dinners; today and later days that used it
  MUST become unplanned; days before today MUST keep showing its name.
- **FR-013**: Every change to recipes or plans MUST be saved on the device automatically,
  without a separate save step.
- **FR-014**: When the user returns in the same browser on the same device, the planner
  MUST show the recipes and plans as last saved.
- **FR-015**: Planning, viewing and saving MUST work with no network connection once the
  planner has been opened.
- **FR-016**: Recipe and plan data MUST stay on the user's device and MUST NOT be sent
  anywhere.
- **FR-017**: If saved data cannot be read, the planner MUST start with an empty current
  week and tell the user that earlier data could not be loaded.
- **FR-018**: If a change cannot be saved, the planner MUST tell the user, and MUST keep
  showing the current plan.
- **FR-019**: All actions in this feature MUST be possible using only a keyboard, with
  visible focus, and every input MUST have a visible label.
- **FR-020**: The planner MUST be usable on laptop screens and on phone screens (down to
  about 360 pixels wide). On a phone, days MAY be stacked and scrolled vertically, but no
  content may be cut off and no sideways scrolling may be needed.

### Key Entities

- **Recipe**: Something the household cooks for dinner. Has a name, unique within the
  household's recipe list. Ingredients and other details are out of scope for now. A
  removed recipe is no longer offered for planning but is kept so past days can still show
  its name.
- **Week Plan**: The dinners planned for one calendar week, Monday to Sunday, identified
  by the date of its Monday. Weeks with nothing planned need not be kept.
- **Day Slot**: One dated day in a week plan. Holds either one recipe from the list, or
  nothing.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Starting from an empty week with recipes already added, a user can plan
  dinners for all seven days in under 3 minutes.
- **SC-002**: A user can add a new recipe and plan it for a day in under 30 seconds.
- **SC-003**: All seven days of a week, with their dates and planned dinners, are visible at
  once without scrolling in a 1280 × 720 pixel browser window (a small laptop screen).
- **SC-004**: In testing, 100% of recipes and planned dinners are still shown, on the
  correct days and weeks, after closing and reopening the browser.
- **SC-005**: Every acceptance scenario in User Stories 1–5 can be completed with the
  network disconnected.
- **SC-006**: Every acceptance scenario in User Stories 1–5 can be completed using a
  keyboard only.
- **SC-007**: On a phone screen about 360 pixels wide, every acceptance scenario in User
  Stories 1–5 can be completed with no content cut off and no sideways scrolling.
- **SC-008**: With 300 recipes in the list, a user can find and pick a known recipe for a
  day in under 10 seconds.

## Assumptions

- One household uses the planner; there are no accounts, sign-in or sharing between people.
- The plan lives on one device and browser; syncing between devices is out of scope.
- The planner is opened from a public web address. Its code is public, but household data
  never leaves the device it was entered on.
- Only dinner is planned; breakfast, lunch and snacks are out of scope.
- One dinner (one recipe) per day.
- A household keeps up to a few hundred recipes (300 is used as the test size).
- Weeks run Monday to Sunday, and "today" is taken from the device's own date.
- Recipes have only a name in this feature; ingredients, shopping lists, ingredient totals
  and unit conversion are out of scope and belong to a later feature.
- Past and future weeks can be viewed without limit; there is no automatic clean-up of old
  weeks.
- Clearing the browser's site data removes all recipes and plans; backup or export is out
  of scope.
