import type { Metadata } from "next";
import { ItemScreen } from "@/components/reader/item-screen";
import { TodayHeader } from "@/components/reader/today-header";
import { Welcome } from "@/components/reader/welcome";
import { loadItemList, loadReader } from "@/lib/reader/load";

export const metadata: Metadata = { title: "Today" };

export default async function TodayPage({ searchParams }: PageProps<"/feed">) {
  const [{ folder, item }, { feeds, folders }] = await Promise.all([searchParams, loadReader()]);
  if (feeds.length === 0) return <Welcome />;
  // Only the user's own folders: an unknown id in the URL shows everything.
  const folderId = folders.find((f) => f.id === folder)?.id;
  const filter = { folderId };
  const data = await loadItemList(filter, item);
  return <ItemScreen key={folderId} {...data} filter={filter} view="sections" header={<TodayHeader now={data.now} folderId={folderId} />} />;
}
