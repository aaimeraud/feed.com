import type { Metadata } from "next";
import { ItemScreen } from "@/components/reader/item-screen";
import { ScreenTitle } from "@/components/reader/screen-title";
import { loadItemList } from "@/lib/reader/load";

export const metadata: Metadata = { title: "Starred" };

const filter = { starred: true };

export default async function StarredPage({ searchParams }: PageProps<"/starred">) {
  const { item } = await searchParams;
  return <ItemScreen {...await loadItemList(filter, item)} filter={filter} view="sections" header={<ScreenTitle title="Starred" />} />;
}
