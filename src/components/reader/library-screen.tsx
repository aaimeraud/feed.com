"use client";

import { ChevronRight, FolderPlus, LogOut, Plus, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Avatar, GroupedList, ListRow, toast } from "@/design-system";
import { authClient } from "@/lib/auth/client";
import type { ReaderFeed, ReaderFolder } from "@/lib/reader/view";
import { FeedAvatar } from "./feed-avatar";
import { AddFeedDialog } from "./feed-dialogs";
import { FolderDialog } from "./folder-dialog";
import { useReader } from "./reader-provider";
import { ScreenTitle } from "./screen-title";

export function LibraryScreen() {
  const { feeds, folders, userName, unreadTotal } = useReader();
  const unfiled = feeds.filter((f) => f.folderId === null);

  return (
    <div className="mx-auto max-w-2xl">
      <ScreenTitle title="Library" />
      <AddRows />
      {folders.map((folder) => (
        <FolderGroup key={folder.id} folder={folder} feeds={feeds.filter((f) => f.folderId === folder.id)} />
      ))}
      {unfiled.length > 0 && (
        <GroupedList header={folders.length > 0 ? "Other" : "Feeds"}>
          {unfiled.map((feed) => (
            <FeedRow key={feed.id} feed={feed} />
          ))}
        </GroupedList>
      )}
      <GroupedList header="Account">
        <ListRow leading={<Avatar name={userName} size="size-10" />} title={userName} subtitle={`${feeds.length} ${feeds.length === 1 ? "feed" : "feeds"} · ${unreadTotal} unread`} />
        <SignOutRow />
      </GroupedList>
    </div>
  );
}

function AddRows() {
  const [adding, setAdding] = useState<"feed" | "folder" | null>(null);
  const close = () => setAdding(null);
  return (
    <>
      <GroupedList>
        <ListRow leading={<Plus className="size-5 text-tint" />} title="Add a Feed" tint onClick={() => setAdding("feed")} />
        <ListRow leading={<FolderPlus className="size-5 text-tint" />} title="New Folder" tint onClick={() => setAdding("folder")} />
      </GroupedList>
      <AddFeedDialog open={adding === "feed"} onClose={close} />
      <FolderDialog open={adding === "folder"} onClose={close} />
    </>
  );
}

function FolderGroup({ folder, feeds }: { folder: ReaderFolder; feeds: ReaderFeed[] }) {
  const [editing, setEditing] = useState(false);
  return (
    <>
      <GroupedList
        header={folder.name}
        action={
          <button type="button" className="press -my-2 py-2 text-tint" aria-label={`Edit folder ${folder.name}`} onClick={() => setEditing(true)}>
            Edit
          </button>
        }
        footer={feeds.length === 0 ? "Open a feed, then Edit, to move it to this folder." : undefined}>
        {feeds.length === 0 ? <ListRow title="No feeds yet" muted /> : feeds.map((feed) => <FeedRow key={feed.id} feed={feed} />)}
      </GroupedList>
      <FolderDialog folder={folder} open={editing} onClose={() => setEditing(false)} />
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
      subtitle={feed.broken ? "Couldn't be refreshed" : feed.platform.label}
      trailing={
        <span className="flex items-center gap-1 text-subhead text-secondary">
          {feed.broken && <TriangleAlert className="mr-1 size-4 text-destructive" />}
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
