"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, ConfirmDialog, Dialog, FieldError, FieldGroup, SelectField, TextField, toast } from "@/design-system";
import { subscribeAction, unsubscribeAction, updateSubscriptionAction } from "@/lib/reader/actions";
import type { ReaderFeed } from "@/lib/reader/view";
import { saved, useReader } from "./reader-provider";
import { useSubmit } from "./use-submit";

type DialogProps = { open: boolean; onClose: () => void };

// The forms are separate components: the dialog unmounts them on close, so each opening starts clean.

export function AddFeedDialog({ open, onClose }: DialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title="Add a Feed">
      <AddFeedForm onDone={onClose} />
    </Dialog>
  );
}

function AddFeedForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const { error, pending, submit } = useSubmit();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const added = await submit(() => subscribeAction({ url: form.get("url"), folderId: form.get("folderId") || null }));
    if (!added) return;
    onDone();
    router.push(`/feeds/${added.data.feedId}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <p className="text-subhead text-label/70">Paste the address of a website, a podcast or a Letterboxd profile. We&apos;ll find its feed.</p>
      <FieldGroup>
        {/* type="text", not "url": the browser would refuse "example.com", which the server accepts. */}
        <TextField label="Website or feed address" name="url" inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} autoComplete="off" required data-autofocus maxLength={2048} />
        <FolderField />
      </FieldGroup>
      <FieldError>{error}</FieldError>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Looking for the feed…" : "Add"}
      </Button>
    </form>
  );
}

export function EditFeedDialog({ feed, open, onClose }: DialogProps & { feed: ReaderFeed }) {
  return (
    <Dialog open={open} onClose={onClose} title="Edit Feed">
      <EditFeedForm feed={feed} onDone={onClose} />
    </Dialog>
  );
}

function EditFeedForm({ feed, onDone }: { feed: ReaderFeed; onDone: () => void }) {
  const router = useRouter();
  const { error, pending, submit } = useSubmit();
  const [confirming, setConfirming] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const updated = await submit(() =>
      updateSubscriptionAction({ subscriptionId: feed.subscriptionId, customTitle: form.get("customTitle"), folderId: form.get("folderId") || null }),
    );
    if (updated) onDone();
  }

  async function unsubscribe() {
    // Leave first: this page stops existing with the subscription, and would refresh into a 404.
    router.push("/library");
    if (await saved(unsubscribeAction({ subscriptionId: feed.subscriptionId }))) toast.show(`Unsubscribed from ${feed.title}`);
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FieldGroup>
        {/* Empty means "use the feed's own name", which the placeholder shows. */}
        <TextField label="Name" name="customTitle" placeholder={feed.customTitle ? "Original name" : feed.title} defaultValue={feed.customTitle ?? ""} maxLength={100} autoComplete="off" />
        <FolderField value={feed.folderId} />
      </FieldGroup>
      <FieldError>{error}</FieldError>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "One moment…" : "Save"}
      </Button>
      <Button variant="plain-destructive" disabled={pending} onClick={() => setConfirming(true)}>
        Unsubscribe
      </Button>
      <ConfirmDialog
        open={confirming}
        onClose={() => setConfirming(false)}
        title={`Unsubscribe from ${feed.title}?`}
        text="Its articles will leave your lists, starred ones included."
        confirmLabel="Unsubscribe"
        onConfirm={() => void unsubscribe()}
      />
    </form>
  );
}

function FolderField({ value }: { value?: string | null }) {
  const { folders } = useReader();
  if (folders.length === 0) return null;
  return (
    <SelectField label="Folder" name="folderId" defaultValue={value ?? ""}>
      <option value="">None</option>
      {folders.map((folder) => (
        <option key={folder.id} value={folder.id}>
          {folder.name}
        </option>
      ))}
    </SelectField>
  );
}
