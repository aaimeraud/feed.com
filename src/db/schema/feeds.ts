import {
  boolean,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { user } from "./auth";
import { timestamps } from "./columns";

/*
 * Feed tables.
 * A feed is stored once per URL and shared by every subscriber, so a popular
 * feed is fetched once instead of once per user. Per-user data (folder,
 * custom title, read/starred) lives in `subscriptions` and `item_states`.
 *
 * Row Level Security (RLS) is on for every table, without any policy: Supabase also
 * publishes tables through a web API, and this closes it completely. The app is not
 * affected: it connects as the owner of the tables, whom RLS does not restrict. Its own
 * queries keep each user to their data.
 */

export const feeds = pgTable("feeds", {
  id: uuid("id").primaryKey().defaultRandom(),
  url: text("url").notNull().unique(),
  title: text("title"),
  // The author's own words: an artist bio, a blog tagline.
  description: text("description"),
  siteUrl: text("site_url"),
  imageUrl: text("image_url"),
  // Demo feeds are shown on the landing page to visitors without an account.
  isDemo: boolean("is_demo").notNull().default(false),
  lastFetchedAt: timestamp("last_fetched_at", { withTimezone: true }),
  // Last fetch failure, kept so the UI can explain why a feed is stale.
  lastError: text("last_error"),
  ...timestamps,
}).enableRLS();

export const folders = pgTable(
  "folders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    position: integer("position").notNull().default(0),
    ...timestamps,
  },
  (t) => [unique("folders_user_name_unique").on(t.userId, t.name)],
).enableRLS();

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    feedId: uuid("feed_id")
      .notNull()
      .references(() => feeds.id, { onDelete: "cascade" }),
    // Deleting a folder keeps its feeds, they just become unfiled.
    folderId: uuid("folder_id").references(() => folders.id, { onDelete: "set null" }),
    customTitle: text("custom_title"),
    isPublic: boolean("is_public").notNull().default(false),
    ...timestamps,
  },
  (t) => [
    unique("subscriptions_user_feed_unique").on(t.userId, t.feedId),
    index("subscriptions_feed_id_idx").on(t.feedId),
  ],
).enableRLS();

export const items = pgTable(
  "items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    feedId: uuid("feed_id")
      .notNull()
      .references(() => feeds.id, { onDelete: "cascade" }),
    // RSS guid (or link when missing): lets a refresh update instead of duplicate.
    guid: text("guid").notNull(),
    title: text("title"),
    link: text("link"),
    author: text("author"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    // Plain text only: feed HTML is never rendered, to avoid XSS.
    summary: text("summary"),
    imageUrl: text("image_url"),
    // Music and podcasts: the file to play, and how long it lasts.
    audioUrl: text("audio_url"),
    durationSeconds: integer("duration_seconds"),
    ...timestamps,
  },
  (t) => [
    unique("items_feed_guid_unique").on(t.feedId, t.guid),
    index("items_feed_published_idx").on(t.feedId, t.publishedAt),
  ],
).enableRLS();

export const itemStates = pgTable(
  "item_states",
  {
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    itemId: uuid("item_id")
      .notNull()
      .references(() => items.id, { onDelete: "cascade" }),
    // A null value means "not read" / "not starred": no row at all is the same.
    readAt: timestamp("read_at", { withTimezone: true }),
    starredAt: timestamp("starred_at", { withTimezone: true }),
  },
  (t) => [primaryKey({ columns: [t.userId, t.itemId] })],
).enableRLS();
