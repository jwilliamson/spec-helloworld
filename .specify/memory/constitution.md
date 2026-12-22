# Meal Planner Constitution

A meal planner web app for a single household.

## Core Principles

### I. Strict TypeScript Everywhere

- All source, test and config code MUST be TypeScript with `"strict": true` in `tsconfig.json`.
- `any`, `@ts-ignore` and `@ts-expect-error` MUST NOT be used without an inline comment giving
  the reason; untyped data (e.g. parsed localStorage) MUST be validated into a typed shape at the
  boundary.
- Type checking (`tsc --noEmit`) MUST pass with zero errors before a change is merged.

Rationale: strict types catch data-shape mistakes early, which matters when stored data outlives
the code that wrote it.

### II. Browser-Only, Offline-First

- The app is a React + Vite single-page frontend. There MUST be no backend, server API or
  remote database.
- All household data MUST be stored in the browser (localStorage) and MUST NOT be sent to any
  network service.
- Every feature MUST work with the network disconnected once the app has loaded.
- Stored data MUST carry a schema version so later releases can migrate it without data loss.

Rationale: one household needs no accounts or servers; keeping data local makes the app private,
free to run and usable offline.

### III. Test-First Business Logic (NON-NEGOTIABLE)

- Business logic (e.g. ingredient totals, unit conversion, plan and shopping-list calculations)
  MUST live in plain TypeScript modules that do not import React or touch the DOM or storage.
- For these modules, Vitest tests MUST be written first and seen to fail before the
  implementation is written (red → green → refactor).
- UI components MUST stay thin: they call logic modules and render results, without
  re-implementing calculations.

Rationale: pure, tested modules make the arithmetic trustworthy and keep it independent of UI
changes.

### IV. Simplicity and Justified Dependencies

- Every new runtime or dev dependency MUST come with a written reason (in the plan or the PR
  description) explaining why the platform, React, or a few lines of own code are not enough.
- Prefer the simplest design that meets the current spec; abstractions for hypothetical future
  needs MUST NOT be added (YAGNI).

Rationale: a small app stays easy to understand, build and maintain when its dependency list and
structure stay small.

### V. Keyboard-Accessible, Labelled UI

- Every interactive feature MUST be fully usable with the keyboard alone, with a visible focus
  indicator and a logical tab order.
- Every form field MUST have a programmatically associated label (`<label for>` or
  equivalent); placeholder text MUST NOT be the only label.
- Native HTML elements (`button`, `input`, `select`, etc.) MUST be preferred over clickable
  `div`s.

Rationale: the app must be usable by everyone in the household, whatever their input method.

## Technology Constraints

- Language: TypeScript (strict). Framework: React. Build tool: Vite. Test runner: Vitest.
- Persistence: browser localStorage only, accessed through a single storage module so the rest
  of the code does not call `localStorage` directly.
- No server code, authentication, analytics or third-party network calls.
- Hosting: the built app is a static site on GitHub Pages. Static file hosting is not a
  backend and is allowed under Principle II; nothing hosted may store or receive household
  data.
- Deployment MUST happen only through GitHub Actions, only from the `main` branch. Manual
  uploads and deploys from other branches are not allowed.
- The repository is public. Code and `specs/` documents are public; household data still
  never leaves the browser (Principle II). Secrets MUST NOT be committed.

## Development Workflow & Quality Gates

- Features follow the Spec Kit flow: specify → (clarify) → plan → tasks → implement.
- Each plan MUST include a Constitution Check against Principles I–V and justify any deviation.
- Before merge, the following MUST pass: `tsc --noEmit`, the full Vitest suite, and a keyboard
  walkthrough of any changed UI confirming focus order and labelled fields.
- The deploy workflow MUST run the type check and the full Vitest suite before building,
  and MUST NOT publish if either fails.

## Governance

- This constitution takes precedence over other project practices and guidance.
- Amendments are made through `/speckit-constitution`, recorded in this file with a Sync Impact
  Report during review, and committed with a message naming the new version.
- Versioning follows semantic versioning: MAJOR for removing or redefining a principle, MINOR for
  adding a principle or section or materially expanding guidance, PATCH for clarifications and
  wording.
- Reviews of plans and changes MUST check compliance with these principles; any deviation MUST
  be justified in the plan's Complexity Tracking section.

**Version**: 1.1.0 | **Ratified**: 2026-12-18 | **Last Amended**: 2026-12-22
