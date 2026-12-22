# Landing page

A visitor who is not signed in sees three example feeds: Letterboxd Journal, keith on SoundCloud, and Colossal. Each feed shows up to 4 recent articles (2 on a phone). The visitor can read or play them in the app, then gets an invitation to create an account.

- The feeds are the ones marked `onLanding` in `src/lib/reader/suggestions.ts`. After you add one, run `bun run db:seed`.
- Journal and Colossal are also marked `offWall`: their pictures are too heavy for the poster wall behind the page.
- A feed is missing? Run `bun run db:seed`. If it reports a feed with no article, wait 15 minutes before you run it again. A feed is not downloaded twice within that time.

## Production

The example feeds come from the database, and a deployment does not add them. After the first deployment that includes them, and each time you add one, run the seed against the production database:

```bash
$ DATABASE_URL="<production connection string>" bun run db:seed
```
