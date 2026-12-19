# Madara Restaurant website: agent guide

Public website of Madara Restaurant & Catering, 191/B/1 Athurugiriya Road, Homagama
(https://madararestaurant.com). Next.js 15 App Router, **static export** (`output: "export"`,
`trailingSlash: true`), Tailwind, Firebase (Firestore lite) on Vercel. Menu, catering and careers
data is edited in the separate **Madara CMS** repo and read from Firestore at build time, with
static fallbacks in `src/data/restaurantData.ts`.

## Setup

```bash
npm ci
cp .env.example .env.local   # public Firebase web config; the code also has fallbacks
```

## Dev server

```bash
npx next dev -p <port>       # npm run dev uses port 3005
```

## Validation (same as `factory/checks.sh`)

```bash
npx tsc --noEmit -p .
npm run build                # static export to out/, prerenders every page from Firestore
```

There is no lint or test setup. `npm run build` must pass before any commit.

## Things to know

- **Static export**: no server runtime, no API routes, no middleware. Dynamic routes need
  `generateStaticParams`. Headers, redirects and the Firebase auth proxy live in `vercel.json`.
- **SEO is the point of this site.** Indexable hub pages are defined in `src/data/seoPages.ts`
  (`/menu/kottu/`, `/catering/dane/`, ...). Per-item pages `/menu/<id>/` are `noindex, follow`
  and stay out of the sitemap on purpose. When page copy or prices change, bump
  `CONTENT_LAST_UPDATED` in `src/app/sitemap.ts`; never use `new Date()` there.
- **Themes**: the live theme is modern light (`src/components/modern/`, `src/themes/modern/`).
  `src/themes/classic/` is the older dark theme.
- **Language**: English and Sinhala via `src/context/LanguageContext.tsx`. Crawlers see the
  default (English) render.
- **Security**: see `docs/security.md`. Firestore rules are in the CMS repo. A new third-party
  origin must be added to the CSP in `vercel.json`.
- Business facts (phone `070 453 5815` / `073 653 5815`, WhatsApp `94704535815`, address, hours
  7am–10pm daily, closed on Poya days) come from `RESTAURANT_INFO`; don't hard-code new copies.

## Software factory

`/factory run` builds every open GitHub issue labeled `factory` through
intake → spec → build → gate → review → approve, one PR per issue. State is in
`factory/jobs/` (gitignored); `factory/bin/job` is its only writer. Checks:
`factory/checks.sh`. Dashboard: `cd factory && python3 -m http.server`, then
open http://localhost:8000/dashboard.html.

Each job works in its own git worktree, a full checkout of the repo at
`.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't
read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.

On this Windows machine the factory scripts run through a `python3` shim in `~/bin` (Git Bash),
and `factory/bin/job` / `route` carry small Windows patches (an `msvcrt` lock instead of `fcntl`,
sibling scripts run via `sys.executable`).
