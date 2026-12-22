"use client";

import { useState, type FormEvent } from "react";
import { Button, ConfirmDialog, Dialog, FieldError, FieldGroup, TextField } from "@/design-system";
import { createFolderAction, deleteFolderAction, renameFolderAction } from "@/lib/reader/actions";
import type { ReaderFolder } from "@/lib/reader/view";
import { useSubmit } from "./use-submit";

/** Creates a folder, or renames and deletes the one given. */
export function FolderDialog({ folder, open, onClose }: { folder?: ReaderFolder; open: boolean; onClose: () => void }) {
  return (
    <Dialog open={open} onClose={onClose} title={folder ? "Edit Folder" : "New Folder"}>
      <FolderForm folder={folder} onDone={onClose} />
    </Dialog>
  );
}

function FolderForm({ folder, onDone }: { folder?: ReaderFolder; onDone: () => void }) {
  const { error, pending, submit } = useSubmit();
  const [confirming, setConfirming] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = new FormData(event.currentTarget).get("name");
    const saved = folder ? await submit(() => renameFolderAction({ folderId: folder.id, name })) : await submit(() => createFolderAction({ name }));
    if (saved) onDone();
  }

  async function remove(folderId: string) {
    setConfirming(false);
    if (await submit(() => deleteFolderAction({ folderId }))) onDone();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FieldGroup>
        <TextField label="Name" name="name" defaultValue={folder?.name} required data-autofocus maxLength={50} autoComplete="off" />
      </FieldGroup>
      <FieldError>{error}</FieldError>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "One moment…" : folder ? "Save" : "Create"}
      </Button>
      {folder && (
        <>
          <Button variant="plain-destructive" disabled={pending} onClick={() => setConfirming(true)}>
            Delete Folder
          </Button>
          <ConfirmDialog
            open={confirming}
            onClose={() => setConfirming(false)}
            title={`Delete ${folder.name}?`}
            text="You will still follow its feeds."
            confirmLabel="Delete"
            onConfirm={() => void remove(folder.id)}
          />
        </>
      )}
    </form>
  );
}
