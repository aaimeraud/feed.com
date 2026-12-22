[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/git/external?repository-url=https://github.com/aaimeraud/feed.com)

# feed.fortunedaniel.com

- **Framework**: [Next.js](https://nextjs.org/)
- **Deployment**: [Vercel](https://vercel.com)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)

## Running Locally

```bash
$ git clone https://github.com/aaimeraud/feed.com

$ cd feed.com

$ bun install

$ cp .env.example .env.local   # then fill in the secrets

$ bun run db:up                # local Postgres in Docker (port 5433)

$ bun run db:migrate           # create the tables

$ bun run db:seed              # add the demo feeds and fetch the example articles

$ bun dev
```

## Database

- **ORM**: [Drizzle](https://orm.drizzle.team/), schema in `src/db/schema/`
- After changing the schema: `bun run db:generate` (writes a migration in `drizzle/`), then `bun run db:migrate`
- Browse the data: `bun run db:studio`

## Scheduled refresh

Feeds refresh when someone opens the app. `vercel.json` also schedules `/api/cron/refresh` once a day ([Vercel Cron](https://vercel.com/docs/cron-jobs)), the most the free plan allows. Set `CRON_SECRET` in the Vercel project first: without it, the route refuses every call.

## Production

The app runs on Vercel in Dublin (`regions` in `vercel.json`), next to its Supabase database in Ireland: a page makes several queries, and each one would otherwise cross the Atlantic. If the database moves, move the region too.

## Checks

- Lint: `bun run lint`
- Types: `bunx tsc --noEmit` (run `bunx next typegen` first on a fresh clone)
- Tests: `bun run test`. They need the local database (`bun run db:up`) and use the separate `feed_test` database, which they wipe, so the dev data is safe.
- Build: `bun run build`

## Design system

The components and their rules are described in [design-system/README.md](design-system/README.md). In development, `/design-system` shows every component.

## Cloning / Forking

Please remove all of my personal information (identity, images...).
