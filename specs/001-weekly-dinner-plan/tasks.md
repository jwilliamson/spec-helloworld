---

description: "Task list for the Weekly Dinner Plan feature"
---

# Tasks: Weekly Dinner Plan

**Input**: Design documents from `/specs/001-weekly-dinner-plan/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/, quickstart.md

**Tests**: Required. The constitution (Principle III, non-negotiable) requires Vitest tests
to be written first, and seen to fail, for all logic in `src/logic/` and `src/storage/`.
UI components are checked with the manual walkthroughs in quickstart.md (research R7).

**Organization**: Tasks are grouped by user story so each story can be built and checked
on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies on unfinished tasks)
- **[Story]**: Which user story this task belongs to (US1–US5)
- Every task names the exact file path

## Path Conventions

Single frontend project at the repository root: `src/` and `tests/` (plan.md
Project Structure). References like `logic-api.md` mean
`specs/001-weekly-dinner-plan/contracts/logic-api.md`; `data-model.md` and `quickstart.md`
are in `specs/001-weekly-dinner-plan/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Create the project and install exactly the dependencies listed in plan.md.

- [X] T001 Create package.json at the repository root with name `meal-planner`, `"type": "module"`, `"private": true`, scripts `dev` (`vite`), `build` (`npm run typecheck && vite build`), `preview` (`vite preview`), `test` (`vitest run`) and `typecheck` (`tsc --noEmit`), and only the dependencies in the plan.md Dependencies table (runtime: react, react-dom, date-fns; dev: vite, @vitejs/plugin-react, typescript, @types/react, @types/react-dom, vitest). Also create .gitignore at the repository root, before `npm install` runs, ignoring `node_modules/`, `dist/`, `.env` and `.env.*`, `*.local`, `.DS_Store` and editor folders (`.vscode/`, `.idea/`), so nothing generated or secret reaches the public repository (Constitution: Technology Constraints, "Secrets MUST NOT be committed")
- [X] T002 [P] Create tsconfig.json with `"strict": true`, `"noEmit": true`, `"jsx": "react-jsx"`, `"module": "ESNext"`, `"moduleResolution": "bundler"`, `"target": "ES2022"`, `"lib": ["ES2022", "DOM", "DOM.Iterable"]`, `"types": ["vite/client"]`, including `src`, `tests` and `vite.config.ts` so the config file is also checked in strict mode (Constitution Principle I), and excluding `src/sw.ts` (checked separately, see T026)
- [X] T003 [P] Create vite.config.ts using `@vitejs/plugin-react` and `base: "/spec-helloworld/"` (the GitHub Pages path, research.md R9), with a Vitest `test` block: `environment: "node"`, `include: ["tests/**/*.test.ts"]`, importing `defineConfig` from `vitest/config` and using no Node-only APIs (so no `@types/node` is needed)
- [X] T004 [P] Create index.html with `<html lang="en-GB">`, a responsive viewport meta tag, `<title>Meal Planner</title>`, a `<div id="root">` and a module script for `/src/main.tsx`
- [X] T005 Run `npm install` to create package-lock.json, then confirm `npm run typecheck` passes and `npm test -- --passWithNoTests` runs (Vitest fails when it finds no test files, and there are none yet; keep the `test` script itself without that flag) (depends on T001–T003)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Shared types, the dates module (used by every story and by storage), and the
app shell.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T006 [P] Create the shared types `IsoDate`, `RecipeId`, `Recipe`, `PlannerData` and `Result` in src/logic/types.ts exactly as in logic-api.md "Shared types" (data-model.md value types `IsoDate`, `RecipeId`; fields `Recipe.id`, `Recipe.name`, `Recipe.removed`)
- [X] T007 [P] Write failing tests for every function in logic-api.md "Dates" in tests/logic/dates.test.ts: `toIsoDate`; `isIsoDate` (accepts `2026-12-21`, rejects `2026-02-30`, `2026-2-3`, `2026-12-21T10:00`, empty text); `weekStart` (Monday itself, Sunday → previous Monday); `addWeeks` (±1, across month and year ends, across the UK clock changes on 2026-03-29 and 2026-10-25); `weekDays` (seven dates Monday → Sunday); `weekLabel` (same month, crossing months, crossing years); `dayLabel` (`"Wednesday 23 December"`); `isCurrentWeek`. Run `npm test` and confirm they fail
- [X] T008 Implement src/logic/dates.ts with date-fns (`parseISO`, `format`, `isValid`, `startOfWeek` with `weekStartsOn: 1`, `addWeeks`, `addDays`, `isSameWeek`) so all tests in tests/logic/dates.test.ts pass; this is the only file in the project that imports date-fns (research.md R2; data-model.md value type `IsoDate`) (depends on T006, T007)
- [X] T009 [P] Create src/components/StatusMessage.tsx: a region with `aria-live="polite"` that shows the message it is given and nothing otherwise (ui.md "Layout" item 2)
- [X] T010 Create src/main.tsx that mounts `<App />` into `#root`, and src/App.tsx with the page header "Meal Planner" and `<StatusMessage>` (ui.md "Layout" items 1–2) (depends on T009)

**Checkpoint**: `npm run typecheck` and `npm test` pass; `npm run dev` shows the header.

---

## Phase 3: User Story 1 - Pick a dinner for each day and see the week (Priority: P1) 🎯 MVP

**Goal**: Add recipes by name and choose one per day for the current week, with all seven
days visible together. Data is kept in memory only at this stage.

**Independent Test**: Add a few recipes, plan several days, and check the week view shows
each recipe on the right day and date, with the other days showing "Nothing planned"
(quickstart.md scenario 1).

### Tests for User Story 1 ⚠️

> **Write these tests FIRST and confirm they FAIL before implementing**

- [X] T011 [P] [US1] Write failing tests for `addRecipe`, `activeRecipes` and `filterRecipes` (logic-api.md "Recipes") in tests/logic/recipes.test.ts: names saved trimmed; `"empty"` for blank or spaces-only names; `"too-long"` above the limit; `"duplicate"` for a name matching an active recipe ignoring case and surrounding spaces; a removed recipe's name may be reused; new recipes use the given id and are active; `activeRecipes` leaves out removed recipes and sorts by name ignoring case; `filterRecipes` matches "contains" ignoring case and returns all recipes for empty text (data-model.md `Recipe.id`, `Recipe.name`, `Recipe.removed`)
- [X] T012 [P] [US1] Write failing tests for `setDinner` and `weekView` (logic-api.md "Plan") in tests/logic/plan.test.ts: setting a dinner on a day leaves other days unchanged; the same recipe can be set on several days; setting a removed or unknown recipe returns the data unchanged; `weekView` returns the label, `isCurrent`, and seven days each with date, `dayLabel`, whether it is today, and the recipe name or nothing; a day whose recipe was later removed still shows its name (data-model.md "Planned dinners" `dinners`; "Week" `start`, `days`, `isCurrent`, `label`)

### Implementation for User Story 1

- [X] T013 [P] [US1] Implement `addRecipe`, `activeRecipes` and `filterRecipes` in src/logic/recipes.ts so tests/logic/recipes.test.ts passes, enforcing data-model.md `Recipe.name` (trimmed, length and uniqueness rules), `Recipe.id` (given by the caller) and `Recipe.removed` (`false` when added) (depends on T011)
- [X] T014 [P] [US1] Implement `setDinner` and `weekView` in src/logic/plan.ts, using src/logic/dates.ts for all dates, so tests/logic/plan.test.ts passes (data-model.md "Planned dinners" `dinners`: one recipe per date, value must be an active recipe when set; data-model.md `Week.start` (the Monday), `Week.days` (seven dates Monday → Sunday), `Week.isCurrent` (today is one of `days`) and `Week.label` (from `weekLabel`), all derived and not stored) (depends on T012)
- [X] T015 [P] [US1] Create src/components/DayCard.tsx per ui.md "Day card": heading from the day's label, a visible "Today" marker in text, the recipe name or "Nothing planned" (long names wrap), and a "Choose dinner" / "Change dinner" button whose accessible name includes the day label
- [X] T016 [US1] Create src/components/WeekView.tsx that renders the week label as a heading (with "(this week)" when current) and seven `DayCard`s from a `weekView` result (ui.md "Layout" items 3–4) (depends on T015)
- [X] T017 [P] [US1] Create src/components/DinnerDialog.tsx per ui.md "Choose-dinner dialog": a native `<dialog>` opened with `showModal()`, titled "Dinner for <day label>", a labelled "Filter recipes" input focused on open, one button per recipe from `filterRecipes(activeRecipes(…))`, the "No recipes match" and "You have no recipes yet" messages, a "Cancel" button, Escape to close, and focus returned to the day's button on close (research.md R3)
- [X] T018 [P] [US1] Create src/components/RecipeSection.tsx with the "Add a recipe" form and the list of active recipes per ui.md "Recipes section": input labelled "Recipe name", "Add recipe" submit button, the three error messages shown next to the input and linked with `aria-describedby`, input cleared and kept focused on success (rename/remove buttons come in US5)
- [X] T019 [US1] Wire up src/App.tsx: hold `PlannerData` in React state (starting empty), work out today once when the app loads with `toIsoDate(new Date())` and keep it fixed (not recalculated on each render), so the week shown does not change if the planner stays open past midnight (spec.md Edge Cases, "The week changes while the planner is open"), and the current week with `weekStart`, create recipe ids with `crypto.randomUUID()`, and connect `RecipeSection` → `addRecipe`, `WeekView`/`DayCard` → `DinnerDialog` → `setDinner`, showing validation errors from `Result` values (depends on T013, T014, T016–T018)
- [X] T020 [P] [US1] Create src/styles.css and import it in src/main.tsx: CSS grid with seven columns at 700px and wider and one column below (breakpoint raised to 60em on 2026-12-22, see spec.md Clarifications), no horizontal overflow, long names wrapping, a clearly visible focus outline on every focusable element (never `outline: none`) (ui.md "Layout" item 4 and "Keyboard"; research.md R8)

**Checkpoint**: quickstart.md scenario 1 works in `npm run dev` (data is lost on reload until US2).

---

## Phase 4: User Story 2 - The plan is still there next time (Priority: P2)

**Goal**: Save recipes and plans automatically in the browser, reload them on the next
visit, handle damaged data and failed saves, and load the app offline.

**Independent Test**: Plan three days, close and reopen the browser with the network off,
and check the same recipes and dinners are shown (quickstart.md scenarios 2 and 6).

### Tests for User Story 2 ⚠️

> **Write these tests FIRST and confirm they FAIL before implementing**

- [X] T021 [P] [US2] Write failing tests for `parseSavedData` in tests/storage/schema.test.ts covering every rule in storage-format.md "Rules a valid document must meet": accepts the example document; rejects non-objects, extra keys, `schemaVersion` other than `1`, a missing or duplicate `Recipe.id`, a `Recipe.name` that is empty, untrimmed or over the limit, a non-boolean `Recipe.removed`, two active recipes with names equal ignoring case, a `dinners` key that fails `isIsoDate`, and a `dinners` value that is not a recipe id (data-model.md `Recipe.id`, `Recipe.name`, `Recipe.removed`, "Planned dinners" `dinners`)
- [X] T022 [P] [US2] Write failing tests for `load` and `save` in tests/storage/storage.test.ts using an in-memory fake `Storage`: missing key → empty data and `problem: null`; valid document → loaded; damaged value → empty data, `problem: "corrupt"`, and the raw text copied to `mealPlanner.corrupt-<now()>`; `getItem` throwing → `problem: "unavailable"`; `save` writes `{ schemaVersion: 1, recipes, dinners }` to `mealPlanner`; `setItem` throwing → `{ ok: false, error: "failed" }`; neither function ever throws (logic-api.md "Storage")

### Implementation for User Story 2

- [X] T023 [US2] Implement `parseSavedData(raw: unknown)` in src/storage/schema.ts so tests/storage/schema.test.ts passes, using `isIsoDate` from src/logic/dates.ts for `dinners` keys (storage-format.md rules 1–5; data-model.md `Recipe.id`, `Recipe.name`, `Recipe.removed`, "Planned dinners" `dinners`) (depends on T021)
- [X] T024 [US2] Implement `load(store, now)` and `save(store, data)` in src/storage/storage.ts so tests/storage/storage.test.ts passes; key `mealPlanner`; this and src/storage/schema.ts are the only files that touch storage (research.md R4) (depends on T022, T023)
- [X] T025 [US2] Update src/App.tsx to `load(window.localStorage, Date.now)` on start (catching a `localStorage` access error as "unavailable"), call `save` after every change, show the three ui.md "Messages in the status area" for `"corrupt"`, `"unavailable"` and failed saves while keeping the current plan on screen, and reload state on the window `storage` event for the `mealPlanner` key (research.md R5) (depends on T024)
- [X] T026 [P] [US2] Create the service worker in TypeScript as src/sw.ts: on `install` call `skipWaiting()`, on `activate` claim clients, and on same-origin GET `fetch` try the network first, store successful responses in a cache, and fall back to the cached response when offline. Type-check it with a new tsconfig.sw.json that extends tsconfig.json, sets `"lib": ["ES2022", "WebWorker"]` and `"types": []`, and lists only `src/sw.ts` under `"files"` with `"include": []` (`files` is not affected by the `exclude` it inherits from tsconfig.json); change the `typecheck` script in package.json to `tsc --noEmit && tsc --noEmit -p tsconfig.sw.json`. In vite.config.ts add `src/sw.ts` as a second `build.rollupOptions.input` entry and name its output `sw.js` (no hash, at the top of `dist/`, so it is served at `BASE_URL + "sw.js"`) (research.md R1, R9)
- [X] T027 [US2] Update src/main.tsx to register the service worker at `import.meta.env.BASE_URL + "sw.js"` with `{ scope: import.meta.env.BASE_URL }` (research.md R9) only when `import.meta.env.PROD` is true and `serviceWorker` is supported (depends on T026)

**Checkpoint**: quickstart.md scenarios 2 and 6 pass using `npm run build && npm run preview`.

---

## Phase 5: User Story 3 - Change or clear a day's dinner (Priority: P3)

**Goal**: Replace a day's recipe or clear the day.

**Independent Test**: Change Thursday's recipe and clear Friday, then check the week and
the next visit show both changes (quickstart.md scenario 3).

### Tests for User Story 3 ⚠️

- [X] T028 [US3] Add failing tests to tests/logic/plan.test.ts: `setDinner` on a planned day replaces the recipe; `clearDinner` removes that day's dinner and leaves other days unchanged; `clearDinner` on an unplanned day returns equal data (data-model.md "Planned dinners" `dinners`)

### Implementation for User Story 3

- [X] T029 [US3] Implement `clearDinner` in src/logic/plan.ts so tests/logic/plan.test.ts passes (depends on T028)
- [X] T030 [US3] Add the "Clear this day" button to src/components/DinnerDialog.tsx, shown only when the day is planned, which clears the dinner and closes the dialog (ui.md "Choose-dinner dialog"), and connect it to `clearDinner` in src/App.tsx (depends on T029)

**Checkpoint**: quickstart.md scenario 3 passes.

---

## Phase 6: User Story 4 - Plan ahead and look back (Priority: P4)

**Goal**: Move to previous and next weeks and back to this week, each with its own plan.

**Independent Test**: Plan this week and next week differently, move between them, and
check each shows only its own dinners (quickstart.md scenario 4).

### Tests for User Story 4 ⚠️

- [X] T031 [US4] Add failing tests to tests/logic/plan.test.ts: `weekView` for a week other than the current one shows only that week's dinners and `isCurrent: false`; dinners in two different weeks do not appear in each other's views (data-model.md "Week" `start`, `days`, `isCurrent`)

### Implementation for User Story 4

- [X] T032 [US4] Make `weekView` in src/logic/plan.ts pass the new tests in tests/logic/plan.test.ts, if T014's code does not already (depends on T031)
- [X] T033 [P] [US4] Create src/components/WeekNav.tsx per ui.md "Layout" item 3: "Previous week" and "Next week" buttons around the week label heading (with "(this week)" when current), and a "This week" button shown only when viewing another week
- [X] T034 [US4] Update src/App.tsx to keep the viewed week's Monday in state (starting at the current week), change it with `addWeeks(start, ±1)` and reset it to `weekStart(today)`, and render `WeekNav` in place of the heading in src/components/WeekView.tsx (depends on T032, T033)

**Checkpoint**: quickstart.md scenario 4 passes.

---

## Phase 7: User Story 5 - Rename or remove a recipe (Priority: P5)

**Goal**: Fix a recipe's name everywhere, or remove a recipe while keeping past weeks.

**Independent Test**: Rename a planned recipe and check every day shows the new name;
remove a recipe planned on a past day and two upcoming days and check only the upcoming
days are cleared (quickstart.md scenario 5).

### Tests for User Story 5 ⚠️

- [X] T035 [US5] Add failing tests to tests/logic/recipes.test.ts for `renameRecipe`, `upcomingUses` and `removeRecipe` (logic-api.md "Recipes"): renaming applies the same errors as adding plus `"not-found"`, ignores the recipe itself (so a case-only change is allowed), and changes the name everywhere it is used; `upcomingUses` counts dinners on or after `today` only; `removeRecipe` sets `removed: true`, deletes dinners on or after `today` using it, keeps earlier ones, and the recipe no longer appears in `activeRecipes` (data-model.md `Recipe.name`, `Recipe.removed` lifecycle Active → Removed; "Planned dinners" `dinners` removal rule)

### Implementation for User Story 5

- [X] T036 [US5] Implement `renameRecipe`, `upcomingUses` and `removeRecipe` in src/logic/recipes.ts so tests/logic/recipes.test.ts passes (data-model.md `Recipe.name`, `Recipe.removed`: never set back to `false`) (depends on T035)
- [X] T037 [P] [US5] Create src/components/ConfirmDialog.tsx: a native `<dialog>` with the remove message from ui.md "Recipes section" ("<name> is planned on N upcoming days…", with the singular wording when N is 1), "Remove" and "Keep" buttons, focus starting on "Keep", and Escape acting as "Keep"
- [X] T038 [US5] Add "Rename <name>" and "Remove <name>" buttons to each row in src/components/RecipeSection.tsx; rename turns the row into a form with an input labelled "New name for <name>", "Save" and "Cancel", the same error messages as adding, and Escape to cancel (ui.md "Recipes section") (depends on T036)
- [X] T039 [US5] Connect rename and remove in src/App.tsx: on remove, if `upcomingUses(…, today)` is 0 remove straight away and show "Removed <name>." in the status area; otherwise open `ConfirmDialog` and remove only on "Remove" (depends on T036–T038)

**Checkpoint**: quickstart.md scenario 5 passes; all user stories work.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Final quality gates from the constitution and checks across all stories.

- [X] T040 Check the module boundaries: only src/logic/dates.ts imports `date-fns`; only files in src/storage/ refer to `localStorage` (src/App.tsx passes `window.localStorage` in); nothing in src/logic/ imports React or touches the DOM; nothing in src/ uses `fetch`, `XMLHttpRequest`, `navigator.sendBeacon`, `WebSocket` or `EventSource`, except src/sw.ts re-serving the app's own same-origin files (spec.md FR-016); no `.js` source files exist outside build output (Constitution Principle I); `git ls-files` lists no `node_modules/`, `dist/` or `.env` files, and no tracked file contains tokens, passwords or keys (Constitution: Technology Constraints, "Secrets MUST NOT be committed"); fix any file that breaks this
- [X] T041 [P] Create README.md at the repository root with what the app does, the npm scripts, and a link to specs/001-weekly-dinner-plan/quickstart.md
- [X] T042 Run `npm run typecheck` (tsconfig.json, all of src/ and tests/) and `npm test` (tests/**/*.test.ts) and fix any errors until both pass with zero errors
- [X] T043 Run scenarios 1–9 in specs/001-weekly-dinner-plan/quickstart.md (including 7 keyboard-only, 8 phone width at 360 × 740, and 9 with 300 recipes) against `npm run build && npm run preview` at `http://localhost:4173/spec-helloworld/`, and fix anything that does not behave as described
- [X] T044 [P] Create .github/workflows/deploy.yml (research.md R9): triggered on push to `main`, on pull requests targeting `main` (checks only), and by `workflow_dispatch`; top-level `permissions` of `contents: read` only; a `build` job on `ubuntu-latest` that checks out the code, sets up Node.js 22 with npm caching, then runs `npm ci`, `npm run typecheck`, `npm test` and `npx vite build` in that order (any failure stops the run; `vite build` is called directly because the type check has already run, whereas the `build` script would run it a second time), and uploads `dist/` with `actions/upload-pages-artifact`; and a `deploy` job that needs `build`, runs only when `github.ref == 'refs/heads/main'` and `github.event_name != 'pull_request'` (so pull requests and manual runs on other branches never publish), has its own `permissions` of `pages: write` and `id-token: write`, a `concurrency` group `pages` that does not cancel a running deploy, uses the `github-pages` environment with its URL output, and runs `actions/deploy-pages` (Constitution: Technology Constraints, "Deployment MUST happen only … from the `main` branch"; Quality Gates, deploy workflow MUST NOT publish if checks fail). Use the current major version of each action
- [ ] T045 After this branch is merged into `main` (the repository is already public and Settings → Pages → Source is already "GitHub Actions", both confirmed on 2026-12-22): confirm the deploy run defined in .github/workflows/deploy.yml succeeds, then run quickstart.md scenario 10 against `https://jwilliamson.github.io/spec-helloworld/` (depends on T043, T044)

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; start immediately.
- **Foundational (Phase 2)**: Depends on Setup. Blocks all user stories (every story uses
  the dates module and the app shell).
- **User Stories (Phases 3–7)**: All depend on Foundational.
- **Polish (Phase 8)**: Depends on all user stories being complete.

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational. No dependency on other stories.
- **US2 (P2)**: Starts after Foundational. Its logic and tests (T021–T024, T026) are
  independent; T025 and T027 edit files created in US1 (src/App.tsx, src/main.tsx).
- **US3 (P3)**: Builds on US1's plan module and dinner dialog.
- **US4 (P4)**: Builds on US1's week view and App state.
- **US5 (P5)**: Builds on US1's recipes module and recipe section.

Shared files mean stories should be done in priority order by one developer. Each story
still finishes in a checkable state (its checkpoint).

### Within Each User Story

- Tests MUST be written and seen to FAIL before the code that makes them pass.
- Logic modules before components; components before wiring them into src/App.tsx.
- Finish a story's checkpoint before starting the next.

### Parallel Opportunities

- Setup: T002, T003 and T004 together.
- Foundational: T006, T007 and T009 together.
- US1: tests T011 and T012 together; then T013 and T014 together; components T015, T017,
  T018 and T020 together.
- US2: tests T021 and T022 together; T026 (service worker) alongside T023–T025.
- US4: T033 alongside T031–T032. US5: T037 alongside T035–T036.
- Polish: T041 and T044 alongside T040. T045 comes last: it needs the user's manual
  GitHub steps and a merge to `main`.

Tasks in US3–US5 that edit tests/logic/plan.test.ts, tests/logic/recipes.test.ts,
src/logic/plan.ts, src/logic/recipes.ts or src/App.tsx are not marked [P] because those
files are shared with earlier tasks.

---

## Parallel Example: User Story 1

```bash
# Write the failing tests for User Story 1 together:
Task: "T011 Write failing tests for addRecipe, activeRecipes and filterRecipes in tests/logic/recipes.test.ts"
Task: "T012 Write failing tests for setDinner and weekView in tests/logic/plan.test.ts"

# Then make them pass together:
Task: "T013 Implement addRecipe, activeRecipes and filterRecipes in src/logic/recipes.ts"
Task: "T014 Implement setDinner and weekView in src/logic/plan.ts"

# Build the separate components together:
Task: "T015 Create src/components/DayCard.tsx"
Task: "T017 Create src/components/DinnerDialog.tsx"
Task: "T018 Create src/components/RecipeSection.tsx"
Task: "T020 Create src/styles.css"
```

## Parallel Example: User Story 2

```bash
Task: "T021 Write failing tests for parseSavedData in tests/storage/schema.test.ts"
Task: "T022 Write failing tests for load and save in tests/storage/storage.test.ts"
Task: "T026 Create the service worker in src/sw.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. **STOP and VALIDATE**: run quickstart.md scenario 1.
5. Note: the MVP keeps data only until the page is reloaded; US2 is needed before it is
   useful day to day.

### Incremental Delivery

1. Setup + Foundational → typecheck and tests pass.
2. + US1 → plan the current week (MVP demo).
3. + US2 → saved between visits and offline: first version worth using every day.
4. + US3 → change and clear days.
5. + US4 → plan ahead and look back.
6. + US5 → rename and remove recipes.
7. Polish → all quality gates and quickstart scenarios pass locally.
8. Deploy → merge to `main`; GitHub Actions publishes to GitHub Pages (scenario 10).

---

## Notes

- [P] tasks = different files, no dependencies on unfinished tasks.
- [Story] labels trace each task back to a user story in spec.md.
- Confirm each test fails before writing the code for it.
- Commit after each task or logical group.
- Stop at any checkpoint to check a story on its own.

---

## Phase 9: Convergence

- [X] T046 In src/storage/storage.ts `load`, do not write a new `mealPlanner.corrupt-<epoch-ms>` key when a key with that prefix already holds the same raw text, so reloading before the first save does not pile up identical backups; add the failing test first in tests/storage/storage.test.ts per storage-format.md "Keys" ("Written once") and FR-017 (partial)
- [X] T047 Record in specs/001-weekly-dinner-plan/research.md R1 why src/sw.ts also caches the app page and the files it links to on `install`, and looks up the cache with `ignoreVary` (a first visit loads before the worker controls the page; servers may send `Vary: Origin`), per plan: research R1 / FR-015 (unrequested)
- [X] T048 Remove `skipLibCheck` and `isolatedModules` from tsconfig.json if `npm run typecheck` still passes without them, otherwise give each a reason in plan.md, per T002 / Constitution I (unrequested)
