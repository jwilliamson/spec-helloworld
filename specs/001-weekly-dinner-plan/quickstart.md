# Quickstart: Validating the Weekly Dinner Plan

How to run the app and check, end to end, that the feature meets its
[spec](./spec.md). Use it after implementation and before merging (Constitution: Development
Workflow & Quality Gates).

## Prerequisites

- Node.js 22 or later, with npm.
- A current desktop browser (Chrome, Edge, Firefox or Safari) with developer tools.

## Setup and automated checks

```bash
npm install
```

```bash
npm run typecheck
```

```bash
npm test
```

Expected: `typecheck` (`tsc --noEmit`, strict, for the app, tests and config, then for the
service worker) reports no errors, and every Vitest test in
`tests/` passes. These cover all rules in [contracts/logic-api.md](./contracts/logic-api.md).

## Run it

For quick checks during development:

```bash
npm run dev
```

For the offline checks (the service worker is only active in a production build):

```bash
npm run build && npm run preview
```

Open the address printed, including the app's path: for example
`http://localhost:4173/spec-helloworld/` (the app is built for the GitHub Pages path, see
[research.md](./research.md) R9).

## Validation scenarios

Start each run from empty data: in developer tools, clear this site's storage and reload.

### 1. Plan the week (User Story 1)

1. Check the page shows the current Monday–Sunday with dates, labelled "(this week)", and
   every day says "Nothing planned".
2. In Recipes, add "Chilli" and "Fish pie".
3. Choose "Chilli" for Wednesday. Expect: only Wednesday changes.
4. Time this step: add "Risotto" and plan it for Thursday. Expect: under 30 seconds
   (SC-002).
5. Plan all seven days. Expect: with the browser window at 1280 × 720 (developer tools
   device mode, or resize the window), all seven days are visible together without
   scrolling (SC-003). Time it: under 3 minutes (SC-001).

### 2. Still there next time, offline (User Story 2)

1. Using the `preview` build, plan three days.
2. In developer tools, set the network to Offline. Close the tab, open a new one, and go
   to the same address.
3. Expect: the app loads, and shows the same recipes and three dinners (SC-004, SC-005).
4. Change one dinner while offline, reload: the change is kept.

### 3. Change or clear a day (User Story 3)

1. Change Thursday to a different recipe; clear Friday with "Clear this day".
2. Expect: Thursday shows only the new recipe; Friday says "Nothing planned"; reload keeps
   both.

### 4. Other weeks (User Story 4)

1. Go to Next week, plan a dinner, go back with Previous week.
2. Expect: each week shows only its own dinners; "This week" returns to the current week;
   the label shows the date range and "(this week)" only on the current week.

### 5. Rename and remove (User Story 5)

1. Rename a planned recipe. Expect: every day using it shows the new name.
2. Plan a recipe on a past day (Previous week) and on two upcoming days, then remove it.
   Expect: the confirmation says "2 upcoming days"; after "Remove", the two upcoming days
   are unplanned, the past day still shows the name, and the recipe is not offered when
   choosing a dinner.

### 6. Damaged data and failed saves

1. In developer tools, set the `mealPlanner` localStorage value to `not json`, then reload.
   Expect: an empty current week, the "could not be loaded" message, and a
   `mealPlanner.corrupt-…` key holding `not json`.
2. Failed saves are covered by the automated storage tests (a fake store that throws).

### 7. Keyboard only (SC-006)

Put the mouse aside and repeat scenarios 1, 3, 4 and 5 with Tab, Shift+Tab, Enter, Space and
Escape. Expect: every control is reachable, the focus outline is always visible, every
input has a visible label, and focus returns to the day's button when a dialog closes.

### 8. Phone width (SC-007)

In developer tools, use device mode at 360 × 740. Repeat scenarios 1 and 5. Expect: days
are stacked in one column, nothing is cut off, and there is no sideways scrolling.

### 9. Large recipe list (SC-008)

Paste the snippet below in the developer tools console on the app's page, then reload. It
replaces the saved data with 300 recipes. Then choose a dinner by typing part of a name:
expect the list to narrow as you type, and to find and pick a known recipe in under 10
seconds.

```js
localStorage.setItem("mealPlanner", JSON.stringify({
  schemaVersion: 1,
  recipes: Array.from({ length: 300 }, (_, i) => ({ id: `r${i}`, name: `Recipe ${i + 1}`, removed: false })),
  dinners: {},
}));
```

### 10. The deployed site, offline (GitHub Pages)

Run this after the branch is merged into `main` and the "Deploy" workflow in GitHub
Actions has finished.

1. Open `https://jwilliamson.github.io/spec-helloworld/`. Expect: the planner loads on the
   current week.
2. Add two recipes and plan three days.
3. In developer tools, check Application → Service workers shows a worker for
   `/spec-helloworld/` that is activated.
4. Set the network to Offline, then reload the page. Expect: the app still loads and shows
   the same recipes and three dinners.
5. Close the tab, open a new one, and go to the same address while still offline. Expect:
   the same data again.

## Done when

All automated checks pass and scenarios 1–9 behave as described locally. After
deploying, scenario 10 behaves as described on the live site.
