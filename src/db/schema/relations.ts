import { relations } from "drizzle-orm";
import { account, session, user } from "./auth";
import { feeds, folders, itemStates, items, subscriptions } from "./feeds";

/*
 * All relations live here, apart from the tables: `user` points to feed tables
 * and feed tables point to `user`, so defining them next to the tables would
 * make auth.ts and feeds.ts import each other.
 */

export const userRelations = relations(user, ({ many }) => ({
  sessions: many(session),
  accounts: many(account),
  folders: many(folders),
  subscriptions: many(subscriptions),
  itemStates: many(itemStates),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, { fields: [session.userId], references: [user.id] }),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, { fields: [account.userId], references: [user.id] }),
}));

export const feedRelations = relations(feeds, ({ many }) => ({
  items: many(items),
  subscriptions: many(subscriptions),
}));

export const folderRelations = relations(folders, ({ one, many }) => ({
  user: one(user, { fields: [folders.userId], references: [user.id] }),
  subscriptions: many(subscriptions),
}));

export const subscriptionRelations = relations(subscriptions, ({ one }) => ({
  user: one(user, { fields: [subscriptions.userId], references: [user.id] }),
  feed: one(feeds, { fields: [subscriptions.feedId], references: [feeds.id] }),
  folder: one(folders, { fields: [subscriptions.folderId], references: [folders.id] }),
}));

export const itemRelations = relations(items, ({ one, many }) => ({
  feed: one(feeds, { fields: [items.feedId], references: [feeds.id] }),
  states: many(itemStates),
}));

export const itemStateRelations = relations(itemStates, ({ one }) => ({
  user: one(user, { fields: [itemStates.userId], references: [user.id] }),
  item: one(items, { fields: [itemStates.itemId], references: [items.id] }),
}));
