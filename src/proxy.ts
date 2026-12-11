import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

/*
 * Optimistic check only: it looks for the session cookie without validating
 * it, to redirect anonymous visitors before rendering anything. The real check
 * is requireUser() in the (app) layout and in each Server Action.
 * https://nextjs.org/docs/app/guides/authentication#optimistic-checks-with-proxy-optional
 */
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/feed/:path*", "/folder/:path*", "/starred/:path*", "/settings/:path*"],
};
