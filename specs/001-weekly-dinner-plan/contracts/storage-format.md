# Contract: Saved Data Format (schema version 1)

This is the format the app writes to and reads from the browser's localStorage. Any later
version of the app must be able to read it (Constitution Principle II).

## Keys

| Key | Value |
|-----|-------|
| `mealPlanner` | The current saved document (JSON, below). |
| `mealPlanner.corrupt-<epoch-ms>` | A raw copy of a saved value that could not be loaded. Written once, never read by the app. |

## Document

```json
{
  "schemaVersion": 1,
  "recipes": [
    { "id": "3f0c9a1e-2b7d-4c41-9a55-0d2e8b6f7a10", "name": "Chilli", "removed": false },
    { "id": "9b1d2e44-6a3c-4f0e-8d7b-1c5a9e2f4b33", "name": "Fish pie", "removed": true }
  ],
  "dinners": {
    "2026-12-21": "3f0c9a1e-2b7d-4c41-9a55-0d2e8b6f7a10",
    "2026-12-14": "9b1d2e44-6a3c-4f0e-8d7b-1c5a9e2f4b33"
  }
}
```

## Rules a valid document must meet

1. It is a JSON object with exactly the keys `schemaVersion`, `recipes` and `dinners`.
   Unknown extra keys make it invalid in version 1.
2. `schemaVersion` is the number `1`.
3. `recipes` is an array. Each item is an object with:
   - `id`: a non-empty string, unique within `recipes`;
   - `name`: a string of 1–100 characters with no leading or trailing spaces;
   - `removed`: a boolean.
4. No two items with `removed: false` have names that are equal ignoring upper/lower case.
5. `dinners` is an object. Each key is a real calendar date in `YYYY-MM-DD` form, and each
   value is the `id` of an item in `recipes`.

A value that fails any rule is treated as damaged: it is copied to a
`mealPlanner.corrupt-<epoch-ms>` key and the app starts with empty data and a message
(spec FR-017).

## Versioning

- A change that existing version-1 readers cannot read (renaming or removing a field,
  changing a meaning) needs a new `schemaVersion` and a migration from version 1.
- Adding optional fields (for example ingredients in a later feature) also needs a new
  version, because rule 1 rejects unknown keys. The migration fills in defaults.
- Migrations run on load, before validation, from the saved version up to the current one.
