import { z } from "zod";
import { SUGGESTED_FEEDS } from "./suggestions";

/*
 * Server-side validation of everything coming from the browser. HTML
 * attributes (required, maxLength...) are only a convenience: a request can
 * be sent without going through our forms.
 */

const id = z.uuid("Invalid id");
const folderName = z.string().trim().min(1, "Folder name is required").max(50, "Folder name is too long");

export const subscribeInput = z.object({
  url: z
    .string()
    .trim()
    .max(2048, "This address is too long")
    // People often paste "example.com/feed": add https:// when no scheme is given.
    // An explicit scheme is kept, so ftp:// or file:// are rejected just below.
    .transform((value) => (/^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`))
    .pipe(z.url({ protocol: /^https?$/, message: "Enter a valid http(s) address" })),
  folderId: id.nullish(),
});

/** Only addresses from our own list, so this can't be used to fetch many arbitrary sites at once. */
export const followSuggestionsInput = z.object({
  urls: z.array(z.enum(SUGGESTED_FEEDS.map((f) => f.url))).min(1, "Choose at least one feed").max(SUGGESTED_FEEDS.length),
});

export const subscriptionIdInput = z.object({ subscriptionId: id });

export const updateSubscriptionInput = z.object({
  subscriptionId: id,
  folderId: id.nullable().optional(),
  customTitle: z
    .string()
    .trim()
    .max(100, "Title is too long")
    // An empty title means "use the feed's own title".
    .transform((value) => value || null)
    .nullable()
    .optional(),
  isPublic: z.boolean().optional(),
});

export const createFolderInput = z.object({ name: folderName });
export const renameFolderInput = z.object({ folderId: id, name: folderName });
export const folderIdInput = z.object({ folderId: id });

/** Which articles a screen lists. Comes from the query string of /api/items, so everything is text. */
const flag = z.enum(["1"]).optional().transform(Boolean);
export const itemsQuery = z.object({
  feedId: id.optional(),
  folderId: id.optional(),
  starred: flag,
  unreadOnly: flag,
  cursor: z.string().max(100).optional(),
});
export const itemIdParam = id;

export const setReadInput = z.object({ itemId: id, read: z.boolean() });
export const setStarredInput = z.object({ itemId: id, starred: z.boolean() });
export const markAllReadInput = z.object({ feedId: id.optional(), folderId: id.optional() });
