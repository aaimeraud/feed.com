import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { afterAll, beforeEach, expect, it } from "vitest";
import { db } from "@/db";
import { feeds } from "@/db/schema";
import { SUGGESTED_FEEDS } from "@/lib/reader/suggestions";
import { resetDatabase } from "../../tests/db";

beforeEach(resetDatabase);
afterAll(resetDatabase);

it("says why a feed is still empty when run again soon after a failed download", async () => {
  // What a failed run leaves behind. Fetched just now, so the seed downloads nothing.
  await db.insert(feeds).values(
    SUGGESTED_FEEDS.filter((f) => f.onLanding).map(({ url, title }) => ({
      url,
      title,
      lastFetchedAt: new Date(),
      lastError: "HTTP 503 from the server",
    })),
  );

  // The child inherits DATABASE_URL, which points at the test database.
  const run = promisify(execFile)("bun", ["run", "src/db/seed.ts"]);

  await expect(run).rejects.toMatchObject({
    code: 1,
    stderr: expect.stringMatching(/HTTP 503 from the server[\s\S]*15 minutes/),
  });
});
