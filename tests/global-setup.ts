import { drizzle } from "drizzle-orm/postgres-js";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";

/*
 * Runs once before all tests: creates the test database if needed and applies
 * the migrations, so tests always run against the current schema.
 */
export default async function setup() {
  const url = new URL(process.env.TEST_DATABASE_URL ?? "");
  const name = url.pathname.slice(1);
  // Tests wipe tables: refuse anything that is not clearly a test database.
  if (!name.endsWith("_test")) {
    throw new Error(`Refusing to run tests on "${name}": the database name must end with _test`);
  }

  const adminUrl = new URL(url);
  adminUrl.pathname = "/postgres";
  const admin = postgres(adminUrl.href, { max: 1, onnotice: () => {} });
  const [exists] = await admin`select 1 from pg_database where datname = ${name}`;
  if (!exists) await admin.unsafe(`create database "${name}"`);
  await admin.end();

  const client = postgres(url.href, { max: 1, onnotice: () => {} });
  await migrate(drizzle(client), { migrationsFolder: "./drizzle" });
  await client.end();
}
