import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { env } from "./env";
import * as schema from "./schema";

/*
 * In dev, Next.js hot reload re-runs this module on every change. Keeping the
 * client on globalThis avoids opening a new connection pool each time.
 */
const globalForDb = globalThis as unknown as { pgClient?: postgres.Sql };

// prepare: false because Supabase's pooler (port 6543) gives each transaction any free
// connection, where a statement prepared earlier may not exist.
const client = globalForDb.pgClient ?? postgres(env.DATABASE_URL, { prepare: false });
if (process.env.NODE_ENV !== "production") globalForDb.pgClient = client;

export const db = drizzle(client, { schema });
export type Db = typeof db;
