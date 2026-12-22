import { eq } from "drizzle-orm";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeEach, expect, it } from "vitest";
import { db } from "@/db";
import { feeds, items } from "@/db/schema";
import { SUGGESTED_FEEDS } from "@/lib/reader/suggestions";
import { createFeed, resetDatabase } from "../../../tests/db";
import { PosterBackdrop } from "./poster-backdrop";

beforeEach(resetDatabase);
afterAll(resetDatabase);

const urlOf = (title: string) => SUGGESTED_FEEDS.find((f) => f.title === title)!.url;

async function createDemo(slug: string, url?: string) {
  const { feed } = await createFeed(slug, 1);
  await db.update(feeds).set({ isDemo: true, url }).where(eq(feeds.id, feed.id));
  await db.update(items).set({ imageUrl: `https://img.test/${slug}.jpg` }).where(eq(items.feedId, feed.id));
}

it("leaves Letterboxd Journal and Colossal off the wall, and keeps the other demo feeds", async () => {
  await createDemo("journal", urlOf("Letterboxd Journal"));
  await createDemo("colossal", urlOf("Colossal"));
  await createDemo("keith", urlOf("keith"));
  await createDemo("diary");

  const wall = renderToStaticMarkup(await PosterBackdrop());

  expect(wall.match(/https:\/\/img\.test\/\w+\.jpg/g)?.sort()).toEqual([
    "https://img.test/diary.jpg",
    "https://img.test/keith.jpg",
  ]);
});
