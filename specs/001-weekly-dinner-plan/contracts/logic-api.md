# Contract: Logic and Storage Modules

These are the plain TypeScript modules the UI calls. They hold every rule from the spec
and are written test-first with Vitest (Constitution Principle III). They do not import
React and do not touch the DOM; only `storage/` touches storage, through a `Storage`-like
object passed in.

Signatures below are the agreed shape, not final code. Every function is pure (it returns
new values and changes nothing it is given) unless noted.

## Shared types (`src/logic/types.ts`)

```ts
type IsoDate = string;            // "YYYY-MM-DD", local calendar date
type RecipeId = string;

interface Recipe { id: RecipeId; name: string; removed: boolean }

interface PlannerData {
  recipes: Recipe[];
  dinners: Record<IsoDate, RecipeId>;
}

type Result<T, E extends string> = { ok: true; value: T } | { ok: false; error: E };
```

## Dates (`src/logic/dates.ts`)

Implemented with `date-fns` ([research.md](../research.md) R2). This is the only module
that imports it; everything else uses these functions and the `IsoDate` string type, never
`date-fns` or `Date` arithmetic directly.

| Function | Behaviour | Spec |
|----------|-----------|------|
| `toIsoDate(date: Date): IsoDate` | Local calendar date of `date`. | — |
| `isIsoDate(text: string): boolean` | `true` only for a real calendar date written exactly as `YYYY-MM-DD` (rejects e.g. `2026-02-30`, `2026-2-3`, `2026-12-21T10:00`). Used by `parseSavedData`. | FR-017 |
| `weekStart(day: IsoDate): IsoDate` | The Monday on or before `day`. | FR-001, FR-008 |
| `addWeeks(start: IsoDate, n: number): IsoDate` | Monday `n` weeks later (negative = earlier). Correct across month, year and daylight-saving changes. | FR-009 |
| `weekDays(start: IsoDate): IsoDate[]` | The seven dates Monday → Sunday. | FR-001 |
| `weekLabel(start: IsoDate): string` | Date range, e.g. `"Mon 21 – Sun 27 Dec 2026"`; shows both months/years when the week crosses them. | FR-010 |
| `dayLabel(day: IsoDate): string` | Day heading, e.g. `"Wednesday 23 December"`. Used for day cards, the dinner dialog title and button names ([ui.md](./ui.md)). | FR-001 |
| `isCurrentWeek(start: IsoDate, today: IsoDate): boolean` | `today` falls in the week. | FR-010 |

## Recipes (`src/logic/recipes.ts`)

| Function | Behaviour | Spec |
|----------|-----------|------|
| `addRecipe(data, name, newId): Result<PlannerData, "empty" \| "too-long" \| "duplicate">` | Trims the name, checks the rules in [data-model.md](../data-model.md), appends an active recipe. | FR-002, FR-003 |
| `renameRecipe(data, id, name): Result<PlannerData, "empty" \| "too-long" \| "duplicate" \| "not-found">` | Same checks, ignoring the recipe itself. | FR-011 |
| `upcomingUses(data, id, today): number` | Count of dinners on or after `today` using the recipe; used for the confirmation message. | FR-012 |
| `removeRecipe(data, id, today): PlannerData` | Marks the recipe removed and deletes its dinners on or after `today`; keeps earlier ones. | FR-012 |
| `activeRecipes(data): Recipe[]` | Recipes not removed, sorted by name (case-insensitive). | FR-004 |
| `filterRecipes(recipes, text): Recipe[]` | Recipes whose names contain `text` (trimmed, case-insensitive); all of them when `text` is empty. | FR-004 |

## Plan (`src/logic/plan.ts`)

| Function | Behaviour | Spec |
|----------|-----------|------|
| `setDinner(data, day, recipeId): PlannerData` | Plans (or replaces) the dinner for `day`. Returns `data` unchanged if the recipe is not active. | FR-004, FR-005, FR-007 |
| `clearDinner(data, day): PlannerData` | Removes the dinner for `day`; no change if none. | FR-006 |
| `weekView(data, start, today): WeekView` | The derived week from [data-model.md](../data-model.md): label, `isCurrent`, and seven days each with date, `dayLabel`, whether it is today, and recipe name or nothing. | FR-001, FR-010 |

## Storage (`src/storage/`)

| Function | Behaviour | Spec |
|----------|-----------|------|
| `parseSavedData(raw: unknown): Result<PlannerData, "invalid">` (`schema.ts`) | Checks every rule in [storage-format.md](./storage-format.md), using `isIsoDate` for rule 5. | FR-017 |
| `load(store: Storage, now: () => number): LoadResult` (`storage.ts`) | Returns `{ data, problem }` where `problem` is `null`, `"corrupt"` (after writing the backup key) or `"unavailable"`. Never throws. | FR-014, FR-017 |
| `save(store: Storage, data: PlannerData): Result<void, "failed">` (`storage.ts`) | Writes the whole document with `schemaVersion: 1`. Never throws. | FR-013, FR-018 |
