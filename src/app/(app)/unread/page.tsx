import type { Metadata } from "next";
import { ItemScreen } from "@/components/reader/item-screen";
import { UnreadHeader } from "@/components/reader/unread-header";
import { loadItemList } from "@/lib/reader/load";

export const metadata: Metadata = { title: "Unread" };

const filter = { unreadOnly: true };

export default async function UnreadPage({ searchParams }: PageProps<"/unread">) {
  const { item } = await searchParams;
  return <ItemScreen {...await loadItemList(filter, item)} filter={filter} view="sections" header={<UnreadHeader />} />;
}
