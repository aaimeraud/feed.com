import { sql } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import { createFeed, createUser, resetDatabase } from "../../tests/db";
import { db } from "./index";

beforeEach(resetDatabase);

describe("row level security", () => {
  it("is on for every table", async () => {
    // A table added later without .enableRLS() would be public on Supabase: it shows up here.
    const open = await db.execute(sql`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`);
    expect([...open]).toEqual([]);
  });

  it("hides everything from a role that is not the owner, even with full rights on the tables", async () => {
    await createUser("alice");
    await createFeed("blog", 1);

    const undo = new Error("undo");
    await expect(
      db.transaction(async (tx) => {
        // Same rights as Supabase's public "anon" role. Undone with the transaction.
        await tx.execute(sql`create role rls_visitor nologin`);
        await tx.execute(sql`grant usage on schema public to rls_visitor`);
        await tx.execute(sql`grant all on all tables in schema public to rls_visitor`);
        await tx.execute(sql`set local role rls_visitor`);
        const [seen] = await tx.execute(sql`select (select count(*)::int from "user") as users, (select count(*)::int from feeds) as feeds, (select count(*)::int from items) as items`);
        expect(seen).toEqual({ users: 0, feeds: 0, items: 0 });
        throw undo;
      }),
    ).rejects.toBe(undo);
  });
});
