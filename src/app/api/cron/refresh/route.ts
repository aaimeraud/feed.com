import { NextResponse } from "next/server";
import { refreshFollowedFeeds } from "@/lib/rss/ingest";

// Seconds before Vercel stops the function.
export const maxDuration = 300;
// Leaves time for the fetches in progress to end.
const BUDGET_MS = 240_000;

/**
 * Scheduled task (see vercel.json). Vercel calls it with "Authorization: Bearer <CRON_SECRET>",
 * which keeps anyone else from starting hundreds of fetches.
 * https://vercel.com/docs/cron-jobs/manage-cron-jobs#securing-cron-jobs
 */
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  // Without a secret the route stays closed: comparing with "Bearer undefined" would open it.
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const result = await refreshFollowedFeeds({ budgetMs: BUDGET_MS });
  console.log(`Scheduled refresh: ${result.refreshed} of ${result.due} feeds`);
  return NextResponse.json(result);
}
