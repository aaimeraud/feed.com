import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { folders } from "@/db/schema";
import { isUniqueViolation, notFound, ReaderError } from "./errors";

const duplicateName = () => new ReaderError("conflict", "You already have a folder with this name");

export async function createFolder(userId: string, name: string) {
  try {
    const [folder] = await db
      .insert(folders)
      .values({
        userId,
        name,
        // New folders go last in the sidebar.
        position: sql`(select coalesce(max(${folders.position}), -1) + 1 from ${folders} where ${folders.userId} = ${userId})`,
      })
      .returning();
    return folder;
  } catch (error) {
    if (isUniqueViolation(error)) throw duplicateName();
    throw error;
  }
}

export async function renameFolder(userId: string, folderId: string, name: string) {
  try {
    const [folder] = await db
      .update(folders)
      .set({ name })
      .where(and(eq(folders.id, folderId), eq(folders.userId, userId)))
      .returning();
    if (!folder) throw notFound("Folder");
    return folder;
  } catch (error) {
    if (isUniqueViolation(error)) throw duplicateName();
    throw error;
  }
}

/** Its feeds are kept and become unfiled (folder_id is set to null by the database). */
export async function deleteFolder(userId: string, folderId: string): Promise<void> {
  const deleted = await db
    .delete(folders)
    .where(and(eq(folders.id, folderId), eq(folders.userId, userId)))
    .returning({ id: folders.id });
  if (deleted.length === 0) throw notFound("Folder");
}
