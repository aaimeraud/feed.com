import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppIcon, Logotype } from "@/components/apple/app-icon";
import { PosterBackdrop } from "@/components/apple/poster-backdrop";
import { LandingReader } from "@/components/landing-reader";
import { buttonClasses, GlassPanel } from "@/design-system";
import { getSession } from "@/lib/auth/session";
import { getLandingFeeds } from "@/lib/reader/landing";

export const metadata: Metadata = {
  title: { absolute: "RRSS · Your feeds, in one calm place" },
  description: "Follow Letterboxd diaries, SoundCloud artists and any RSS feed in one beautiful reader.",
};

// The database driver waits 30 s before giving up, and the poster wall then waits as long again.
const FEEDS_TIMEOUT_MS = 3_000;

/** The example feeds; none if the database fails or is too slow, so that the page still opens. */
async function landingFeeds() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooSlow = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`No answer after ${FEEDS_TIMEOUT_MS} ms`)), FEEDS_TIMEOUT_MS);
  });
  try {
    return await Promise.race([getLandingFeeds(), tooSlow]);
  } catch (error) {
    console.error("landing page: could not load the example feeds", error);
    return [];
  } finally {
    clearTimeout(timer);
  }
}

// Landing page. Signed-in people go straight to their feed.
export default async function Home({ searchParams }: { searchParams: Promise<{ item?: string }> }) {
  if (await getSession()) redirect("/feed");
  const [feeds, { item }] = await Promise.all([landingFeeds(), searchParams]);

  return (
    <main>
      {/* Alone on the page without feeds, it takes the whole screen; with them, it leaves room for the first one. */}
      <div className={`flex flex-col items-center justify-center px-5 pt-[max(2rem,env(safe-area-inset-top))] ${feeds.length ? "pb-8" : "min-h-dvh pb-[max(2rem,env(safe-area-inset-bottom))]"}`}>
        <PosterBackdrop />
        <GlassPanel className="text-center">
          <AppIcon className="mx-auto size-20" />
          <h1 className="mt-6 flex justify-center text-label">
            <Logotype className="h-12" />
          </h1>
          <p className="mt-2 text-[19px] leading-snug text-secondary">Your feeds, in one calm place.</p>

          <div className="mt-8 flex flex-col gap-3">
            <Link href="/signup" className={buttonClasses({ size: "lg" })}>
              Get Started
            </Link>
            <Link href="/login" className={buttonClasses({ variant: "plain", size: "lg" })}>
              I already have an account
            </Link>
          </div>
        </GlassPanel>
      </div>

      {feeds.length > 0 && <LandingReader feeds={feeds} initialItemId={item ?? null} now={new Date().toISOString()} />}
    </main>
  );
}
