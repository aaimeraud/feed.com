import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./server";

/*
 * `cache` dedupes calls within one request: the layout, the page and the
 * Server Actions can all ask for the session and the database is hit once.
 */
export const getSession = cache(async () => auth.api.getSession({ headers: await headers() }));

/**
 * The real access check: call it in every protected page, layout and Server
 * Action. proxy.ts only redirects early and must never be the only guard.
 */
export async function requireUser() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session.user;
}
