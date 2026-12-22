# Real example feeds on the landing page

Size: **L** (13 files, one PR, no migration, no new dependency). Status: code approved by the user.

## Goal

A visitor who is not signed in opens `/`, sees recent articles from three real feeds, reads or plays them in the app, then is invited to create an account.

Today `/` shows a glass panel (logo, three generic feature lines, two buttons) over a decorative wall of posters. No feed and no article is visible. The parts below exist already and are reused:

- `feeds.is_demo`, refreshed once a day by `/api/cron/refresh` even when nobody follows the feed.
- `getLatestItems()` in `src/lib/reader/queries.ts`: public articles, no user data.
- `SUGGESTED_FEEDS` in `src/lib/reader/suggestions.ts`: the feeds offered right after sign-up.
- `ItemSheet`, `usePlayer()` and `useOpenItem()`: the reading screen of signed-in users.

## Decided by the user

| Question | Answer |
| --- | --- |
| Which feeds | Letterboxd Journal, Colossal, the SoundCloud of keith |
| Click on an article | Read it in the app, without an account |
| Where the invitation goes | After the feeds |

Defaults: 4 articles per feed, only the first 2 below 640px. The feeds keep their order in `SUGGESTED_FEEDS`: Journal, keith, Colossal. The top panel keeps its two buttons. The `FEATURES` list goes: the real feeds replace it.

"Read in the app" means what signed-in users get today: picture, title, the text given by the feed, the player for music, and a link to the original. Journal and Colossal only give one to three sentences. Full articles are out of scope.

## Out of scope

- Full article text, starring, read marks, keyboard shortcuts, previous/next and choosing feeds without an account.
- A public API or page that loads an article or a feed from an id or an address.
- `/login`, `/signup`, `src/proxy.ts`, `/api/*`, the old `/letterboxd` and `/music` pages.
- Database schema, authentication, analytics, translation.
- Removing or changing the current demo feeds: they still feed the poster wall.

## Shape

```ts
// src/lib/reader/suggestions.ts: new optional field, set on the three feeds.
onLanding?: true;

// src/lib/reader/view.ts: what is needed to name a feed on screen. FeedAvatar takes this too.
export type FeedIdentity = Pick<ReaderFeed, "id" | "title" | "imageUrl" | "platform">;

// src/lib/reader/landing.ts
export type LandingFeed = { feed: FeedIdentity; about: string; items: ReaderItem[] };
export async function getLandingFeeds(): Promise<LandingFeed[]>;

// src/components/reader/article-sheet.tsx: the sheet without any account.
type Props = {
  item: ReaderItem | null;
  feedOf: (feedId: string) => FeedIdentity | undefined;
  /** Leave out when the visitor cannot open the feed's page: its name is then plain text. */
  feedHref?: (feedId: string) => string;
  player: ReturnType<typeof usePlayer>;
  actions?: (item: ReaderItem) => React.ReactNode;
  now: string;
  onClose: () => void;
  finalFocus?: () => HTMLElement | null;
};
```

- **One reading screen.** Move the content of `ItemSheet`, with its "last article shown" state, to `ArticleSheet`. `ItemSheet` keeps its props and becomes a thin wrapper: it reads `useReader()` and passes the star, read and previous/next buttons as `actions`. Do not give `ReaderProvider` a guest mode: its saves all need an account.
- **The page carries its articles.** The 12 articles, text included, are sent with `/`. Opening one calls no server.
- `title` and `about` come from `SUGGESTED_FEEDS`, `platform` from `detectPlatform(url)`, `imageUrl` from the feed or else its first article with a picture.
- Call `getLatestItems([feedId], 4)` once per feed, in parallel: one call for all feeds would let the busiest feed take every place.
- `getLatestItems()` also selects `author`, `audioUrl`, `durationSeconds` and `sortDate`, written as in `selectItems()`. Its rows then fit `toReaderItem({ ...row, readAt: null, starredAt: null })`, whose signature does not change.

## Files

| File | Change |
| --- | --- |
| `src/lib/reader/suggestions.ts` | `onLanding` on three feeds; same order |
| `src/lib/reader/queries.ts` | Four more columns in `getLatestItems()` |
| `src/lib/reader/view.ts` | `FeedIdentity` only; `toReaderItem()` does not change |
| `src/lib/reader/landing.ts` | New: `getLandingFeeds()` |
| `src/lib/reader/landing.test.ts` | New: tests of step 1 |
| `src/db/seed.ts` | Also seed the landing feeds, then fetch the articles |
| `src/components/reader/article-sheet.tsx` | New: `ArticleSheet` |
| `src/components/reader/item-sheet.tsx` | Thin wrapper around `ArticleSheet` |
| `src/components/reader/feed-avatar.tsx` | Takes a `FeedIdentity` |
| `design-system/components/media-card.tsx` | `unread` has no default; the title is dimmed only when it is `false` |
| `src/components/landing-reader.tsx` | New, `"use client"`: feed blocks, cards, sheet, player |
| `src/app/page.tsx` | Remove `FEATURES`, shorten the top panel, add the feeds and the invitation |
| `README.md` | The `db:seed` comment: it also fetches the articles |

Any other file: stop and ask Planner.

## Steps

One local commit per step. Do not start a step before the check of the previous one passes.

0. **Baseline.** On the untouched code: `bun run build && bun run start`, run the timing command from "Speed", note the median. Take screenshots of `/feed` and of an open article, signed in.
1. **Data.** Write the tests first, then `getLandingFeeds()`. Tests:
   - feeds come in the order of the list, with at most 4 articles each, newest first, even when one feed has 50 newer articles;
   - a feed that is not stored, or has no article, is left out;
   - a stored feed that is not `onLanding` never appears, even when it is a demo feed or a user follows it;
   - articles are `read: false` and `starred: false`, even when a user read and starred them;
   - `afterAll(resetDatabase)`, so that the "Empty" check below can use the test database.

   Check: `bun run test src/lib/reader`
2. **Seed.** Insert the landing feeds with `isDemo: true`. On conflict, set `isDemo` to true and change nothing else: a feed that a user already follows must also become a demo feed, or the daily task drops it when they unfollow. Then call `refreshStaleFeeds()` on the seeded ids. Exit with an error if a landing feed has no article afterwards.

   Check: first confirm that the host in `DATABASE_URL` of `.env.local` is `localhost`. Then `bun run db:seed` twice: both end with code 0, and the second adds no feed.
3. **Reading screen.** Extract `ArticleSheet` with no visible change.

   Check: signed in, an article with a picture, a track and an article without a picture look as in step 0. Star, read, previous/next, j, k, s, m, p, Escape and the browser's Back still work.
4. **Page.** Top panel: icon, logo, tagline, "Get Started", "I already have an account". Then `LandingReader`: per feed, `title` as `h2`, `about` under it, and `MediaCard`s with title, `age()` and duration. Tracks have the same Play/Pause button on the card as in the app. A card opens `ArticleSheet`, without `actions` or `feedHref`. Then the invitation:
   - title: "Make it yours"
   - text: "Create a free account to follow the sites you love and pick up where you left off."
   - button: "Create Your Account", to `/signup`

   Details:
   - `useOpenItem()` mirrors the article in the address (`/?item=…`). The page opens that id only if it is one of the articles already loaded; never look it up in the database.
   - `now` comes from the server as text, so that server and browser show the same ages.
   - `LandingReader` calls `useInputModality()` once and renders `<Toaster />`: the player uses it for its error.
   - Feeds and invitation sit on a solid `bg-canvas` band, so that no text is over the posters.

   Check: the acceptance list below.

## Edge cases

| Case | Expected |
| --- | --- |
| No landing feed has an article | Top panel only: no empty heading, no invitation |
| One feed is missing or broken | The others show. A broken feed keeps its stored articles |
| Database unreachable | Top panel only, status 200, error in the server log (as `PosterBackdrop` does) |
| `/?item=` with an unknown id, or an article of another feed | The normal page, no article open, nothing about it in the HTML |
| Article without a picture, text or link | Kind icon on the card; "No description in the feed."; no link button |
| Track that can't be played | The existing message; the button returns to Play |
| Sheet closed while a track plays | It keeps playing; the card shows Pause |
| Signed in | Redirect to `/feed`, as today |

## Rules

**Clean code**
- `getLandingFeeds()` is the only new database function. No SQL and no `db` import in `page.tsx` or `landing-reader.tsx`.
- The markup of an open article exists once: `grep -rln "No description in the feed" src` gives only `article-sheet.tsx`.
- `article-sheet.tsx` and `landing-reader.tsx` import neither `reader-provider` nor `actions`, directly or through another file (so not `item-views` either).
- Feed addresses appear once: `grep -rn "thisiscolossal.com/feed" src --include=*.ts --include=*.tsx | grep -v test` gives one line.
- No `any`, no commented-out code, no new `eslint-disable` except `no-img-element`.
- `git diff --stat main -- package.json bun.lock drizzle` is empty.

**Speed**
- A visit never fetches a feed: `landing.ts` and `page.tsx` import neither `ingest` nor `safe-fetch`.
- Opening an article sends no request to our server (browser Network tab). Audio loads only after Play.
- At most 4 database queries for the feeds. Card pictures are lazy.
- Median time to first byte at most 50 ms above the baseline, on the production build:
  `for i in $(seq 11); do curl -so /dev/null -w '%{time_starttransfer}\n' localhost:3000/; done | sort -n | sed -n 6p`

**Security**
- No new route, Server Action or public access by id. `git diff --stat main -- src/app/api src/proxy.ts src/lib/auth src/lib/reader/actions.ts` is empty.
- Feed text is rendered as text: no `dangerouslySetInnerHTML`.
- Every outside link has `target="_blank"` and `rel="noreferrer"`.
- The HTML of `/` holds no user data: no name, folder, custom title, read or star state of anyone.

**Tests**
- No test reaches the network. No existing test is changed or skipped.

**Git**
- Account `aaimebot`. No attribution in commits, PRs, issues or comments.
- Local commits on a branch only. Not approved: push, PR, merge, deployment, deletion, `db:seed` on production.

## Acceptance

- [ ] `bun run lint && bunx tsc --noEmit && bun run test && bun run build` ends with code 0.
- [ ] Private window on `/`: three feeds, 4 articles each at 1440×900, 2 each at 390×844, then the invitation.
- [ ] At both sizes, the first feed's title is visible without scrolling, and nothing scrolls sideways.
- [ ] A Journal and a Colossal article open in the app, with text and a link to the original. A keith track opens, plays and pauses, from the sheet and from the card.
- [ ] Back button, Escape and the browser's Back close the article, and the page is where it was. Reloading `/?item=<shown id>` opens the same article.
- [ ] `/?item=<id of an article of a feed not on the page>` opens nothing, and its title is not in the HTML.
- [ ] "Create Your Account" opens `/signup`. No link of the page or the sheet leads to `/feeds/…`.
- [ ] Light and dark mode: all text is readable. Keyboard: Tab reaches every card and link in order, Enter opens, and focus returns to the card on close.
- [ ] No hydration or key warning in the browser console.
- [ ] Empty: after `bun run test`, `DATABASE_URL=postgres://feed:feed@localhost:5433/feed_test bun run start -p 3001` shows the top panel only.
- [ ] Unreachable: the same command with port 5999 in `DATABASE_URL` answers 200 with the top panel only.
- [ ] `for p in feed unread starred library feeds/x; do curl -so /dev/null -w '%{http_code} %{redirect_url}\n' localhost:3000/$p; done` shows redirects to `/login`, and `/api/items` answers 401.
- [ ] Median time to first byte is within the limit.

## After the merge

The production database needs one `bun run db:seed`, with the user's approval. Until then the section can stay hidden or incomplete on the live site.
