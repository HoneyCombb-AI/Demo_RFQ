# Demo RFQ

A Next.js app for viewing RFQ (request for quotation) reports for manufactured parts. Each report covers specs, feasibility, routing, assumptions, clarifications and the quote. Data is read from Supabase.

## Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, shadcn/ui, Base UI
- Supabase (`@supabase/supabase-js`)

## Getting started

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

## Environment variables

Create a `.env.local` file with:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_ANON_KEY=
DATABASE_URL=
```

`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are required to run the app. `DATABASE_URL` is only needed for the data scripts.

## Scripts

| Command             | What it does           |
| ------------------- | ---------------------- |
| `npm run dev`       | Start the dev server   |
| `npm run build`     | Production build       |
| `npm run start`     | Run the production build |
| `npm run lint`      | Lint with ESLint       |
| `npm run typecheck` | Type-check with `tsc`  |
| `npm run format`    | Format with Prettier   |

## Project layout

```
app/          Routes: a landing page with a 4-digit code entry, plus one
              section per customer (e.g. pbgl, argl, jal), each with a
              list page and a [slug] report page
components/   report/ holds the report UI and tabs; ui/ holds shadcn components
lib/          Data access (supabase-source.ts, server-data.ts) and helpers
scripts/      Python scripts for importing/migrating data into Supabase
supabase/     schema.sql, the database schema
```

## Data

Reports are loaded from Supabase (see [lib/supabase-source.ts](lib/supabase-source.ts)). Create the tables with [supabase/schema.sql](supabase/schema.sql). The scripts in [scripts/](scripts) import data, for example `import_pbgl.py` and `migrate_to_supabase.py`.
