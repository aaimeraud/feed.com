import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth/session";
import { getItems } from "@/lib/reader/queries";
import { itemsQuery } from "@/lib/reader/schemas";
import { toReaderItem, type ItemPage } from "@/lib/reader/view";

/**
 * Next pages of a list, loaded while scrolling. A route rather than a Server Action:
 * actions run one after the other, so loading would wait for every "mark as read" before it.
 */
export async function GET(request: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const query = itemsQuery.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!query.success) return NextResponse.json({ error: "Invalid request" }, { status: 400 });

  const page = await getItems(session.user.id, query.data);
  return NextResponse.json({ items: page.items.map(toReaderItem), nextCursor: page.nextCursor } satisfies ItemPage);
}
