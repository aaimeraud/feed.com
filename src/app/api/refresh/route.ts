import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { refreshUserFeeds } from "@/lib/reader/queries";

/**
 * Fetches the user's stale feeds, after the screen is shown. A route rather than a Server
 * Action: it can take seconds, and actions run one after the other, so saving a read or
 * starred article would wait for it.
 */
export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  return NextResponse.json(await refreshUserFeeds(session.user.id));
}
