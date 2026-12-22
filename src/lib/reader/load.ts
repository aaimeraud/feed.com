import { cookies } from "next/headers";
import { cache } from "react";
import { requireUser } from "@/lib/auth/session";
import { safeTimeZone, TIME_ZONE_COOKIE } from "./dates";
import { getItem, getItems, getSidebar, type ItemFilter } from "./queries";
import { itemIdParam } from "./schemas";
import { toReaderFeed, toReaderItem, type ItemPage, type ReaderItem } from "./view";

/** What every signed-in screen needs. `cache`: the layout and the page share one database read. */
export const loadReader = cache(async () => {
  const user = await requireUser();
  const [sidebar, cookieStore] = await Promise.all([getSidebar(user.id), cookies()]);
  return {
    userId: user.id,
    userName: user.username ?? user.name,
    feeds: sidebar.subscriptions.map(toReaderFeed),
    folders: sidebar.folders,
    timeZone: safeTimeZone(cookieStore.get(TIME_ZONE_COOKIE)?.value),
  };
});

export type ItemListData = {
  page: ItemPage;
  /** Article named in the URL (?item=…), when the page is opened from a link to it. */
  opened: ReaderItem | null;
  now: string;
};

/** First page of a list of articles, and the article to open over it. */
export async function loadItemList(filter: Omit<ItemFilter, "cursor">, itemParam: unknown): Promise<ItemListData> {
  const { userId } = await loadReader();
  const itemId = itemIdParam.safeParse(itemParam);
  const [page, opened] = await Promise.all([getItems(userId, filter), itemId.success ? getItem(userId, itemId.data) : null]);
  return {
    page: { items: page.items.map(toReaderItem), nextCursor: page.nextCursor },
    opened: opened && toReaderItem(opened),
    now: new Date().toISOString(),
  };
}
