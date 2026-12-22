# Research: Weekly Dinner Plan

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-21

Each entry resolves an open technical question from the plan's Technical Context. The
stack itself (TypeScript strict, React + Vite, localStorage, Vitest) is fixed by the
constitution, so it is not re-decided here.

## R1. Working offline after the browser is closed and reopened

- **Decision**: A small hand-written service worker in TypeScript (`src/sw.ts`, about 40
  lines) that caches same-origin GET responses as they are loaded and serves them from the
  cache when the network fails ("network first, fall back to cache"). It is registered only
  in production builds.
- **How it is built** (revised 2026-12-22 after `/speckit-analyze` finding D1: a plain
  JavaScript file in `public/` would break Principle I): `vite.config.ts` adds `src/sw.ts`
  as a second build entry and names its output `sw.js` at the top of the build output (no
  hash), so it is served from the app's base path and can control the whole app (see R9). It is type-checked with its own `tsconfig.sw.json`, which
  extends `tsconfig.json` (so `strict` still applies) but uses the `WebWorker` library
  instead of `DOM`, because the two sets of browser types conflict in one project. No new
  package is needed.
- **First visit and cache lookups** (added 2026-12-22 during implementation): on a first
  visit the page loads before the worker controls it, so nothing would be cached and the
  app could not open offline straight afterwards. So on `install` the worker also caches the
  app page and the same-origin files it links to (read from the page's `src`/`href`
  attributes). Cache lookups use `ignoreVary`, because servers may send `Vary: Origin`,
  which stops the cached copy matching the browser's module-script request.
- **Rationale**: localStorage keeps the *data* offline, but FR-015 and User Story 2 also
  need the *app itself* to load with no network after the browser is reopened. A browser
  only does that with a service worker. Caching responses as they arrive handles Vite's
  hashed file names without needing a build-time file list.
- **Alternatives considered**:
  - `vite-plugin-pwa` (Workbox): full featured, but adds a large dependency tree for
    something a few lines do; rejected under Principle IV.
  - No service worker: the data survives, but the page cannot load offline after a
    reopen; fails FR-015.
  - Opening the built `index.html` from disk: module scripts do not load over `file://`.

## R2. Dates and calendar weeks with date-fns

*Revised 2026-12-21 at the user's request: the first draft used hand-written date code; the
user chose a date library so later features can build on it.*

- **Decision**: Use `date-fns` (current major version), called only from
  `src/logic/dates.ts`. Days are still stored as local calendar-date strings `YYYY-MM-DD`,
  and a week is still identified by its Monday's date. `dates.ts` converts with `parseISO`
  (which reads a date-only string as local midnight) and `format(date, "yyyy-MM-dd")`, and
  uses `startOfWeek(…, { weekStartsOn: 1 })`, `addWeeks`, `addDays`, `isSameWeek` and
  `format` for labels. "Today" is passed in as a parameter so tests can fix it.
- **Rationale**: The first feature needs little (find Monday, step ±7 days, list seven
  dates, format a label), but later features are likely to need more: shopping by date
  range, "last cooked N days ago", repeating plans, other display formats or locales.
  date-fns covers those, handles daylight-saving changes and month/year boundaries
  correctly, works on the built-in `Date` type, ships its own TypeScript types, and lets
  the build include only the functions used. Keeping every call inside `dates.ts` means
  the rest of the app never depends on the library directly, so it can be replaced in one
  place (for example by `Temporal` once all browsers support it).
- **Principle IV reason**: chosen for planned expansion of date features, at the user's
  request, over a few lines of own code.
- **Alternatives considered**:
  - Hand-written functions on `Date` (the first draft): enough for this feature, but each
    later date need would be more hand-written code to test and maintain.
  - `dayjs`: small, but uses its own wrapper object and needs plugins for ISO weeks and
    more formats.
  - `luxon`: strong time zone support, but larger and uses its own `DateTime` type
    throughout.
  - `Temporal` (with polyfill): the future standard, but the polyfill is large and not yet
    needed in all target browsers.

## R3. Picking a recipe from a list of up to a few hundred, by keyboard and on a phone

- **Decision**: Each day has a "Choose dinner" button that opens a native `<dialog>`
  (`showModal()`). The dialog holds a labelled text input ("Filter recipes") and a list of
  matching recipes as buttons. Typing narrows the list (case-insensitive "contains" match,
  FR-004); Tab and Enter pick a recipe; Escape closes without changes. The dialog also has
  "Clear this day" and "Cancel" buttons.
- **Rationale**: The native dialog gives focus trapping, Escape-to-close and returning focus
  for free, and works the same on laptop and phone (FR-019, FR-020). A filter input plus a
  list of real buttons is simple to make fully keyboard accessible.
- **Alternatives considered**:
  - `<select>`: no type-to-filter for hundreds of items; poor on phones.
  - `<input list>` + `<datalist>`: matching and keyboard behaviour differ between
    browsers, and it allows typing names that are not recipes.
  - A full ARIA combobox: matches the brief but needs careful active-descendant handling;
    more code and more ways to get accessibility wrong.
  - A component library (e.g. Headless UI, Radix): a dependency for one widget; rejected
    under Principle IV.

## R4. Saved data format, versioning and damaged data

- **Decision**: One localStorage key, `mealPlanner`, holding a JSON document with
  `schemaVersion: 1`, the recipe list, and the planned dinners as a map from date to recipe
  id. A hand-written validator in `storage/schema.ts` turns the parsed `unknown` into typed
  data or reports it invalid. If the saved value is invalid, the app copies the raw text to
  `mealPlanner.corrupt-<timestamp>`, starts empty, and shows the "could not be loaded"
  message (FR-017).
- **Rationale**: A single document keeps saving atomic (one `setItem` call) so recipes and
  plans never disagree. The version field lets later features (ingredients) migrate data
  (Constitution Principle II). Keeping a copy of damaged data means it is not silently lost
  on the next save.
- **Alternatives considered**:
  - One key per week: smaller writes, but saving a removal touches many keys and can fail
    half way.
  - IndexedDB: built for much larger data; its async API adds complexity for a few KB.
  - `zod` for validation: good, but a dependency for one small shape; rejected under
    Principle IV. It can be revisited when the data grows.

## R5. Saving, failed saves, and two open tabs

- **Decision**: Every change produces a new state value. The app writes the whole document
  after each change inside `try/catch`. On failure (quota or blocked storage) the in-memory
  state is kept and a message is shown in an `aria-live` status region (FR-018). The app
  listens for the browser's `storage` event and reloads state when another tab saves.
- **Rationale**: Saving the whole document is simple and fast at this size (300 recipes and
  a few years of dinners are well under 100 KB). The `storage` event gives "most recent
  change wins" and keeps both tabs showing the latest data (spec edge case).
- **Alternatives considered**: Debounced saves: not needed at this size, and risk losing
  the last change. Merging changes between tabs: more complex than a single household needs.

## R6. Size of the data

- **Decision**: No extra limits beyond the browser's own. Estimated: 300 recipes × ~80
  bytes plus 365 dinners/year × ~60 bytes ≈ 45 KB per year, well within the usual ~5 MB
  localStorage allowance for many years.
- **Rationale**: Confirms the single-document approach (R4) and that no clean-up of old
  weeks is needed (spec Assumptions).

## R7. Testing

- **Decision**: Vitest in its default Node environment, for `src/logic/` and `src/storage/`.
  The storage module takes a `Storage`-like object as a parameter, so tests pass a simple
  in-memory fake and no browser emulation (jsdom) is needed. UI behaviour is checked by
  the manual keyboard, phone-width and offline walkthroughs in [quickstart.md](./quickstart.md).
- **Rationale**: The constitution requires test-first for business logic, and keeps UI
  components thin, so the rules that can break are all in plain modules. Leaving out
  React Testing Library and jsdom avoids two dependencies for this first feature.
- **Alternatives considered**: React Testing Library + jsdom for component tests: useful
  later as the UI grows; add them, with a stated reason, if UI regressions appear.
  Playwright end-to-end tests: strong for the offline and phone checks, but a heavy
  dependency for a first feature.

## R8. Tooling kept out

- **Decision**: No linter, formatter, CSS framework, router or state library in this
  feature. `tsc --noEmit` (strict) and Vitest are the quality gates. Styling is one plain
  CSS file using CSS grid (seven columns on wide screens, one column below 60em, which is
  960px at the default text size; first set at ~700px, raised on 2026-12-22 because the
  cards were then narrower than "Wednesday" and their button).
- **Rationale**: Principle IV. A single screen does not need routing; React state plus a
  small reducer is enough to manage the data.

## R9. Hosting: GitHub Pages, published by GitHub Actions

*Added 2026-12-22 at the user's request.*

- **Decision**: Host the built app on GitHub Pages at
  `https://jwilliamson.github.io/spec-helloworld/`, published by a GitHub Actions workflow
  (`.github/workflows/deploy.yml`) on every push to `main`. The workflow runs `npm ci`,
  the type check, the tests and the build, then publishes `dist/` with
  `actions/upload-pages-artifact` and `actions/deploy-pages`. The same checks also run on
  pull requests to `main`, so problems show up before merging (constitution: checks MUST
  pass before merge), but only a run on `main` that is not a pull request publishes. A
  manual run is allowed for re-deploying, and also publishes only when started on `main`
  (constitution v1.1.0: deploy only from `main`). The repository
  `jwilliamson/spec-helloworld` is made **public** so the free GitHub plan can publish it
  (the user's choice).
- **Base path**: The site lives under `/spec-helloworld/`, not the site root, so
  `vite.config.ts` sets `base: "/spec-helloworld/"`. The service worker is registered at
  `import.meta.env.BASE_URL + "sw.js"` with `scope: import.meta.env.BASE_URL`, so it
  controls only this app's pages. The dev and preview servers also use this path (for
  example `http://localhost:4173/spec-helloworld/`).
- **Rationale**: Pages is static hosting, so the app still has no backend (Principle II).
  It is free, uses the account the code is already on, needs no new npm package
  (Principle IV), and serves over HTTPS, which the service worker needs. Running the type
  check and tests in the workflow makes the constitution's quality gates block a deploy.
- **Manual steps (for the user, once)**: make the repository public, and in the
  repository's Settings → Pages set the source to "GitHub Actions". Deploys then happen
  when the feature branch is merged into `main`.
- **Risks**:
  - Making the repository public publishes the code and the `specs/` documents. Household
    data is not affected: it never leaves the browser (FR-016). Check the repository has no
    secrets before making it public.
  - All of the account's project sites share the origin `https://jwilliamson.github.io`,
    and so share localStorage. Another project site on this account could read or
    overwrite the `mealPlanner` key. Acceptable while the account's sites are all the
    user's own; a custom domain would give the app its own origin if that changes.
- **Alternatives considered**:
  - GitHub Pro: keeps the repository private on the same URL, but costs money.
  - Cloudflare Pages or Netlify: free with a private repository and served at the site
    root, but needs a new account and a different deploy setup.
