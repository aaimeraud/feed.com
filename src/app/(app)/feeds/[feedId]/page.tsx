import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeedHeader } from "@/components/reader/feed-header";
import { ItemScreen } from "@/components/reader/item-screen";
import { loadItemList, loadReader } from "@/lib/reader/load";

/** Only feeds the user follows: any other id is "not found", whether it exists or not. */
async function findFeed(feedId: string) {
  const { feeds } = await loadReader();
  return feeds.find((f) => f.id === feedId) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/feeds/[feedId]">): Promise<Metadata> {
  const { feedId } = await params;
  return { title: (await findFeed(feedId)).title };
}

export default async function FeedPage({ params, searchParams }: PageProps<"/feeds/[feedId]">) {
  const [{ feedId }, { item }] = await Promise.all([params, searchParams]);
  const feed = await findFeed(feedId);
  const filter = { feedId: feed.id };
  const data = await loadItemList(filter, item);
  return (
    <div className="enter-push">
      <ItemScreen {...data} filter={filter} view={feed.platform.kind === "music" ? "tracks" : "grid"} header={<FeedHeader feed={feed} latest={data.page.items[0]} />} />
    </div>
  );
}
