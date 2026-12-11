import { loadEnvConfig } from "@next/env";
import { defineConfig } from "vitest/config";

/*
 * Loads env files like Next.js does in test mode: .env.test.local, .env.test
 * and .env, but NOT .env.local, so tests never pick up the dev database.
 */
loadEnvConfig(process.cwd());

const testDatabaseUrl =
  process.env.TEST_DATABASE_URL ?? "postgres://feed:feed@localhost:5433/feed_test";
// Read by tests/global-setup.ts, which runs in this process and not in the test workers.
process.env.TEST_DATABASE_URL = testDatabaseUrl;

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.ts"],
    globalSetup: ["./tests/global-setup.ts"],
    // Code under test reads DATABASE_URL: point it at the test database.
    env: { DATABASE_URL: testDatabaseUrl },
    // Integration tests share one database: run files one after the other.
    fileParallelism: false,
  },
});
