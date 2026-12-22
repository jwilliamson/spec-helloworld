# Meal Planner

A small web app for planning a household's dinners a week at a time. Add the recipes you
cook by name, pick one for each day, and move between weeks to plan ahead or look back.
Everything is saved in your browser, works offline once opened, and never leaves your
device. There is no server or account.

Live site: https://jwilliamson.github.io/spec-helloworld/ (published from `main`).

## Development

Requires Node.js 22 or later.

```bash
npm install
```

| Script | What it does |
|--------|--------------|
| `npm run dev` | Start the development server. |
| `npm run build` | Type check, then build the site into `dist/`. |
| `npm run preview` | Serve the built site (needed to try offline use). |
| `npm test` | Run the Vitest tests for the logic and storage modules. |
| `npm run typecheck` | Strict TypeScript check of the app, tests, config and service worker. |

The app is built for the `/spec-helloworld/` path, so open
`http://localhost:5173/spec-helloworld/` (dev) or `http://localhost:4173/spec-helloworld/`
(preview).

## Checking it works

See [specs/001-weekly-dinner-plan/quickstart.md](specs/001-weekly-dinner-plan/quickstart.md)
for the end-to-end checks, including keyboard-only, phone-width and offline use.
