"use client";

import { ChevronRight, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, GroupedList, ListRow, toast } from "@/design-system";
import { authClient } from "@/lib/auth/client";
import type { ReaderFeed } from "@/lib/reader/view";
import { FeedAvatar } from "./feed-avatar";
import { useReader } from "./reader-provider";
import { ScreenTitle } from "./screen-title";

export function LibraryScreen() {
  const { feeds, folders, userName, unreadTotal } = useReader();
  const unfiled = feeds.filter((f) => f.folderId === null);

  return (
    <>
      <ScreenTitle title="Library" />
      {folders.map((folder) => (
        <GroupedList key={folder.id} header={folder.name}>
          {feeds
            .filter((f) => f.folderId === folder.id)
            .map((feed) => (
              <FeedRow key={feed.id} feed={feed} />
            ))}
        </GroupedList>
      ))}
      {unfiled.length > 0 && (
        <GroupedList header={folders.length > 0 ? "Other" : "Feeds"}>
          {unfiled.map((feed) => (
            <FeedRow key={feed.id} feed={feed} />
          ))}
        </GroupedList>
      )}
      <GroupedList header="Account">
        <ListRow leading={<Avatar name={userName} size="size-10" />} title={userName} subtitle={`${feeds.length} feeds · ${unreadTotal} unread`} />
        <SignOutRow />
      </GroupedList>
    </>
  );
}

function FeedRow({ feed }: { feed: ReaderFeed }) {
  const router = useRouter();
  const unread = useReader().unreadOf(feed.id);
  return (
    <ListRow
      onClick={() => router.push(`/feeds/${feed.id}`)}
      leading={<FeedAvatar feed={feed} size="size-10" />}
      title={feed.title}
      subtitle={feed.platform.label}
      trailing={
        <span className="flex items-center gap-1 text-subhead text-secondary">
          {unread > 0 && unread}
          <ChevronRight className="size-4 opacity-60" />
        </span>
      }
    />
  );
}

function SignOutRow() {
  const router = useRouter();
  return (
    <ListRow
      leading={<LogOut className="size-5 text-destructive" />}
      title="Sign out"
      destructive
      onClick={async () => {
        const { error } = await authClient.signOut();
        if (error) return toast.error("Couldn't sign out. Please try again.");
        router.push("/");
        router.refresh();
      }}
    />
  );
}
