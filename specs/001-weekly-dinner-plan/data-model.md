# Data Model: Weekly Dinner Plan

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-21

The spec's entities are Recipe, Week Plan and Day Slot. In code, Week Plan and Day Slot are
*derived*: dinners are stored by date, and a week is read by looking up its seven dates.
This keeps one source of truth (see [research.md](./research.md) R4).

## Value types

| Type | Format | Notes |
|------|--------|-------|
| `IsoDate` | `YYYY-MM-DD`, a local calendar date | No time or time zone. Compared as strings (they sort correctly). |
| `RecipeId` | Random UUID string | Created when a recipe is added; never changes or gets reused. |

## Recipe

| Field | Type | Rules |
|-------|------|-------|
| `id` | `RecipeId` | Required, unique. |
| `name` | string | Required. Saved trimmed (no leading/trailing spaces). 1–100 characters after trimming. |
| `removed` | boolean | `false` when added. Set to `true` when removed (FR-012). Never set back. |

**Validation rules**

- Name must not be empty after trimming (FR-003; edge case "empty or only spaces").
- Among recipes with `removed: false`, names must be unique when compared trimmed and
  case-insensitively (FR-003). Removed recipes do not count, so a removed recipe's name can
  be reused (edge case).
- Renaming applies the same two rules, ignoring the recipe being renamed (so changing only
  upper/lower case, e.g. "chilli" → "Chilli", is allowed).
- The 100-character limit is a plan decision, to keep the week view readable (edge case
  "very long recipe name"); the UI also wraps long names.

**Lifecycle**

```text
          add                       remove (after confirming, if planned today or later)
(none) ────────▶ Active ─────────────────────────────────────▶ Removed
                 │  ▲                                           (kept for history; never
                 └──┘ rename                                     offered when picking)
```

- **Active**: listed in the recipe list; offered when picking a dinner; can be renamed.
- **Removed**: not listed and not offered; past days that used it still show its name.

## Planned dinners (stores Day Slots)

A map from date to recipe: `dinners: Record<IsoDate, RecipeId>`.

- A date with no entry is unplanned. Clearing a day deletes its entry (FR-006).
- Each value must be the `id` of a recipe in the recipe list (active or removed).
- One recipe per date (spec assumption: one dinner per day). A recipe can appear on any
  number of dates (FR-007).

**Effect of removing a recipe** (FR-012), given `today`:

- Entries with date ≥ `today` that point to the recipe are deleted (those days become
  unplanned).
- Entries with date < `today` are kept, so past days keep showing the name.
- The confirmation count is the number of entries with date ≥ `today` that point to it.

## Week (derived Week Plan)

Not stored. Built from a Monday date:

| Field | Derivation |
|-------|------------|
| `start` | The Monday (`IsoDate`) that identifies the week. |
| `days` | Seven `IsoDate`s, Monday to Sunday. |
| `isCurrent` | `true` if `today` is one of `days` (FR-010). |
| `label` | Date range for display, e.g. "Mon 21 – Sun 27 Dec 2026" (FR-010). |

Each day shown in the week view (derived Day Slot) carries its date, its heading
label (e.g. "Wednesday 23 December"), whether it is today, and either the planned recipe's
id and name or "nothing planned". Loading rejects data in which
a dinner points to an unknown recipe, so every planned day has a name to show.

## Saved document (persisted)

Stored as JSON under one localStorage key. The exact format is in
[contracts/storage-format.md](./contracts/storage-format.md).

```text
SavedData
├── schemaVersion: 1
├── recipes: Recipe[]
└── dinners: { IsoDate: RecipeId }
```

**Loading states**

| Saved value | Result |
|-------------|--------|
| Missing (first visit) | Empty data, no message. |
| Valid, `schemaVersion` 1 | Loaded as is. |
| Not JSON, wrong shape, unknown version, or broken references | Raw value copied to a backup key; empty data; "Earlier data could not be loaded" message (FR-017). |
| Storage not readable at all | Empty data; message that data cannot be saved on this browser. |
