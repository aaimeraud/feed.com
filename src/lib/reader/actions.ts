"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth/session";
import { FeedNotFoundError } from "@/lib/rss/ingest";
import { UnsafeUrlError } from "@/lib/rss/safe-fetch";
import { ReaderError } from "./errors";
import * as folders from "./folders";
import * as itemStates from "./items";
import type { ActionResult } from "./result";
import * as schemas from "./schemas";
import * as subscriptions from "./subscriptions";

/*
 * Server Actions: functions the browser can call directly, like a small API.
 * Each one (1) checks the session, (2) validates the input with zod, (3) calls
 * the business logic with the user's id, (4) refreshes the cached pages.
 * https://nextjs.org/docs/app/getting-started/mutating-data
 */

async function run<T>(work: () => Promise<T>, { refresh = true } = {}): Promise<ActionResult<T>> {
  try {
    const data = await work();
    // The feeds and their counts live in the (app) layout: refresh all of it.
    if (refresh) revalidatePath("/", "layout");
    return { ok: true, data };
  } catch (error) {
    return { ok: false, error: toUserMessage(error) };
  }
}

function toUserMessage(error: unknown): string {
  if (error instanceof z.ZodError) return error.issues[0]?.message ?? "Invalid input";
  if (error instanceof ReaderError || error instanceof FeedNotFoundError) return error.message;
  if (error instanceof UnsafeUrlError) return "This address can't be used as a feed";
  // Unexpected: keep details in the server logs, not in the browser.
  console.error("Server Action failed:", error);
  return "We couldn't complete this action. Please try again.";
}

// requireUser() is called outside run(): it redirects by throwing, and run() must not catch that.

export async function subscribeAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { url, folderId } = schemas.subscribeInput.parse(input);
    try {
      const { id, feedId } = await subscriptions.subscribe(user.id, { url, folderId });
      return { subscriptionId: id, feedId };
    } catch (error) {
      // Network or parsing failures: the address is most likely not a feed.
      if (error instanceof ReaderError || error instanceof UnsafeUrlError || error instanceof FeedNotFoundError) {
        throw error;
      }
      console.error(`Subscribing to ${url} failed:`, error);
      throw new FeedNotFoundError("We couldn't read a feed at this address");
    }
  });
}

export async function followSuggestionsAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { urls } = schemas.followSuggestionsInput.parse(input);
    return subscriptions.subscribeToAll(user.id, urls);
  });
}

export async function unsubscribeAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { subscriptionId } = schemas.subscriptionIdInput.parse(input);
    await subscriptions.unsubscribe(user.id, subscriptionId);
  });
}

export async function updateSubscriptionAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { subscriptionId, ...changes } = schemas.updateSubscriptionInput.parse(input);
    await subscriptions.updateSubscription(user.id, subscriptionId, changes);
  });
}

export async function createFolderAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { name } = schemas.createFolderInput.parse(input);
    const { id } = await folders.createFolder(user.id, name);
    return { folderId: id };
  });
}

export async function renameFolderAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { folderId, name } = schemas.renameFolderInput.parse(input);
    await folders.renameFolder(user.id, folderId, name);
  });
}

export async function deleteFolderAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { folderId } = schemas.folderIdInput.parse(input);
    await folders.deleteFolder(user.id, folderId);
  });
}

// Read and starred are already shown by the browser before the server answers. Refreshing here
// would also remove an article from the Unread list at the very moment it is opened.
const optimistic = { refresh: false };

export async function setReadAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { itemId, read } = schemas.setReadInput.parse(input);
    await itemStates.setRead(user.id, itemId, read);
  }, optimistic);
}

export async function setStarredAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const { itemId, starred } = schemas.setStarredInput.parse(input);
    await itemStates.setStarred(user.id, itemId, starred);
  }, optimistic);
}

export async function markAllReadAction(input: unknown) {
  const user = await requireUser();
  return run(async () => {
    const scope = schemas.markAllReadInput.parse(input);
    await itemStates.markAllRead(user.id, scope);
  });
}
