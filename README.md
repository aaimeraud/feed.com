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

$ bun run db:seed              # add the demo feeds

$ bun dev
```

## Database

- **ORM**: [Drizzle](https://orm.drizzle.team/), schema in `src/db/schema.ts`
- After changing the schema: `bun run db:generate` (writes a migration in `drizzle/`), then `bun run db:migrate`
- Browse the data: `bun run db:studio`

## Cloning / Forking

Please remove all of my personal information (identity, images...).
