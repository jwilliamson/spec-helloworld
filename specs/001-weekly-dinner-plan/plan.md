# Implementation Plan: Weekly Dinner Plan

**Branch**: `001-weekly-dinner-plan` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

A single-page meal planner where one household adds recipes by name, picks one per day
for dinner across real Monday–Sunday calendar weeks, and moves between weeks. Removing a
recipe clears it from today onwards but keeps past weeks intact. Everything is saved
automatically in the browser and works offline, including after a reopen, on laptop and
phone screens, using only a keyboard.

Technical approach: a React + Vite app with no backend. All rules (dates, recipe
validation, planning, removal) live in plain TypeScript modules written test-first with
Vitest. A small storage module saves one versioned JSON document to localStorage, and a
hand-written service worker makes the app load offline. Recipes are picked through a
native `<dialog>` with a filter box. See [research.md](./research.md) for each decision.

## Technical Context

**Language/Version**: TypeScript 5.x, `"strict": true`; Node.js 22+ for tooling

**Primary Dependencies**: React 19 and React DOM; date-fns for dates; Vite (build/dev
server) with `@vitejs/plugin-react`. Full list and reasons under [Dependencies](#dependencies).

**Storage**: Browser localStorage, one key holding a versioned JSON document
([contracts/storage-format.md](./contracts/storage-format.md))

**Testing**: Vitest (Node environment) for `src/logic/` and `src/storage/`; manual
keyboard, phone-width and offline walkthroughs in [quickstart.md](./quickstart.md)

**Target Platform**: Current versions of Chrome, Edge, Firefox and Safari, desktop and
mobile; served over HTTPS or localhost (needed for the service worker). Hosted on GitHub
Pages at `https://jwilliamson.github.io/spec-helloworld/`, deployed by GitHub Actions on
push to `main` (research R9). Because the site is under `/spec-helloworld/`, Vite's `base`
is `"/spec-helloworld/"` and the service worker is registered at
`import.meta.env.BASE_URL + "sw.js"` with scope `import.meta.env.BASE_URL`

**Project Type**: Single-page web application, frontend only

**Performance Goals**: Filtering 300 recipes updates as you type with no visible delay;
whole-week plan in under 3 minutes (SC-001); find a recipe among 300 in under 10 seconds
(SC-008)

**Constraints**: Works fully offline after first load, including after the browser is
reopened (FR-015); no network calls at all (FR-016); keyboard-only use (FR-019); usable
down to 360px wide (FR-020)

**Scale/Scope**: One household, one device; up to a few hundred recipes; about 365
dinners a year (≈ 45 KB/year saved, see research R6); one screen with two dialogs

All items are resolved; there are no open NEEDS CLARIFICATION entries.

## Dependencies

Principle IV requires a reason for each. This is the complete list.

| Package | Kind | Reason |
|---------|------|--------|
| `react`, `react-dom` | runtime | UI framework required by the constitution. |
| `date-fns` | runtime | Calendar-week maths and date labels, chosen so later features can build on it; used only inside `src/logic/dates.ts` (research R2). |
| `vite` | dev | Build tool and dev server required by the constitution. |
| `@vitejs/plugin-react` | dev | Vite's official React integration: keeps app state while editing (Fast Refresh). |
| `typescript` | dev | Strict type checking, the `tsc --noEmit` gate (Principle I). |
| `@types/react`, `@types/react-dom` | dev | Types for React under strict mode. |
| `vitest` | dev | Test runner required by the constitution (Principle III). |

Deliberately not added: validation library, component or CSS library,
router, state library, PWA plugin, linter, React Testing Library, jsdom, Playwright
(reasons in research R1–R4, R7, R8).

`tsconfig.json` sets `"skipLibCheck": true` (added during implementation): type checking
`vite.config.ts` pulls in Vite's own declaration files, which need Node.js types, and
`@types/node` is deliberately not a dependency. The option skips checking packages'
`.d.ts` files only; all of the project's own code is still checked in strict mode.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Check | Before research | After design |
|-----------|-------|-----------------|--------------|
| I. Strict TypeScript | All code TS with `strict: true`; saved data validated from `unknown` into typed data at load; `tsc --noEmit` is a gate | Pass | Pass: `parseSavedData(raw: unknown)` in [logic-api.md](./contracts/logic-api.md); `typecheck` script in [quickstart.md](./quickstart.md) checks `src/`, `tests/` and `vite.config.ts`, plus the service worker `src/sw.ts` through `tsconfig.sw.json`, which extends the strict `tsconfig.json` (R1; fixes analyze findings D1, D2). `.github/workflows/deploy.yml` is declarative CI settings in YAML, like `package.json` and `tsconfig.json`, not program code (R9) |
| II. Browser-only, offline-first | No backend; data only in localStorage; never sent anywhere; works offline; saved data versioned | Pass | Pass: no network code; service worker for offline loading (R1); `schemaVersion: 1` plus migration rule ([storage-format.md](./contracts/storage-format.md)); GitHub Pages is static file hosting only, so there is still no backend (R9) |
| III. Test-first business logic | Rules in plain TS modules without React/DOM/storage; Vitest tests first; thin UI | Pass | Pass: dates, recipes and plan modules are pure; storage module takes a `Storage` object so it can be tested with a fake; tasks will put tests before code |
| IV. Simplicity, justified dependencies | Each dependency has a reason; no speculative abstractions | Pass | Pass: 3 runtime + 6 dev packages, each justified above (date-fns added for future date features, R2); hand-written service worker and validator instead of libraries |
| V. Keyboard-accessible, labelled UI | Keyboard-only use, visible focus, every field labelled, native elements | Pass | Pass: native `<dialog>`, `<button>`, `<input>` with visible `<label>`s; focus rules in [ui.md](./contracts/ui.md) |
| Technology Constraints (v1.1.0) | Single storage module; no server, auth, analytics, third-party calls; static hosting on GitHub Pages; deploy only by GitHub Actions from `main`; public repo with no secrets committed | Pass | Pass: only `src/storage/` touches localStorage; Pages is static (R9); the deploy job runs only on `main` and never for pull requests (T044); `.gitignore` keeps `node_modules/`, `dist/` and `.env*` out (T001), checked again in T040 |
| Quality gates (v1.1.0) | `tsc --noEmit`, Vitest, keyboard walkthrough before merge; deploy runs type check and tests and does not publish if either fails | Pass | Pass: quickstart scenarios 7–8 cover keyboard and phone walkthroughs; the workflow runs type check, tests and build in order and the deploy job needs the build job, which also runs on pull requests before merge (T044) |

**Result**: All gates pass before and after design. No violations, so Complexity Tracking
is empty.

## Project Structure

### Documentation (this feature)

```text
specs/001-weekly-dinner-plan/
├── spec.md              # Feature spec (/speckit-specify, /speckit-clarify)
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   ├── logic-api.md       # Logic and storage module functions
│   ├── storage-format.md  # Saved data format, schema version 1
│   └── ui.md              # Screen, controls, labels and keyboard behaviour
├── checklists/
│   └── requirements.md  # Spec quality checklist (/speckit-specify)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
.github/
└── workflows/
    └── deploy.yml         # Typecheck, test, build on PRs and main; publish to Pages from main only (R9)
.gitignore                 # node_modules/, dist/, .env*: keeps generated files and secrets out
index.html                 # Vite entry page
package.json               # Scripts: dev, build, preview, test, typecheck
tsconfig.json              # strict: true; covers src/ (except sw.ts), tests/, vite.config.ts
tsconfig.sw.json           # Extends tsconfig.json; WebWorker types for src/sw.ts only
vite.config.ts             # React plugin, Vitest config, base "/spec-helloworld/", second build entry for sw.ts

src/
├── sw.ts                  # Hand-written offline service worker, built to /sw.js (research R1)
├── main.tsx               # Mounts <App>; registers BASE_URL + "sw.js" in production builds
├── App.tsx                # Holds state, loads/saves via storage, listens for other tabs
├── styles.css             # Grid layout: 7 columns ≥ 60em (960px), 1 column below
├── logic/                 # Pure business logic, no React/DOM/storage (Principle III)
│   ├── types.ts
│   ├── dates.ts
│   ├── recipes.ts
│   └── plan.ts
├── storage/               # The only code that touches localStorage
│   ├── schema.ts          # parseSavedData: unknown → PlannerData
│   └── storage.ts         # load / save, never throw
└── components/            # Thin UI: call logic, render results
    ├── WeekNav.tsx
    ├── WeekView.tsx
    ├── DayCard.tsx
    ├── DinnerDialog.tsx   # Choose / change / clear a day's dinner
    ├── RecipeSection.tsx  # Add form + list with rename/remove
    ├── ConfirmDialog.tsx  # Remove-recipe confirmation
    └── StatusMessage.tsx  # aria-live status area

tests/
├── logic/
│   ├── dates.test.ts
│   ├── recipes.test.ts
│   └── plan.test.ts
└── storage/
    ├── schema.test.ts
    └── storage.test.ts
```

**Structure Decision**: A single frontend project at the repository root (the template's
"single project" option, without backend folders, as Principle II rules out a server).
Business rules sit in `src/logic/`, storage access is isolated in `src/storage/`, and
`src/components/` stays thin. Tests mirror `src/` under `tests/` and cover only the
logic and storage modules.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No violations; nothing to justify.
