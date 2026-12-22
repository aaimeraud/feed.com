import { Clapperboard, Music2, Newspaper } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppIcon, Logotype } from "@/components/apple/app-icon";
import { PosterBackdrop } from "@/components/apple/poster-backdrop";
import { buttonClasses, GlassPanel } from "@/design-system";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { absolute: "RRSS · Your feeds, in one calm place" },
  description: "Follow Letterboxd diaries, SoundCloud artists and any RSS feed in one beautiful reader.",
};

const FEATURES = [
  { icon: Clapperboard, title: "Films", text: "Letterboxd diaries with their posters." },
  { icon: Music2, title: "Music", text: "Artists and their latest tracks, ready to play." },
  { icon: Newspaper, title: "Articles", text: "Any blog or site with an RSS feed." },
];

// Landing page. Signed-in people go straight to their feed.
export default async function Home() {
  if (await getSession()) redirect("/feed");

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3rem,env(safe-area-inset-top))]">
      <PosterBackdrop />
      <GlassPanel className="text-center">
        <AppIcon className="mx-auto size-20" />
        <h1 className="mt-6 flex justify-center text-label">
          <Logotype className="h-12" />
        </h1>
        <p className="mt-2 text-[19px] leading-snug text-secondary">Your feeds, in one calm place.</p>

        <ul className="mt-8 space-y-4 text-left">
          {FEATURES.map(({ icon: Icon, title, text }, index) => (
            // Rises after the panel has landed (delay offset of 4 steps).
            <li key={title} style={{ "--i": index + 4 } as React.CSSProperties} className="enter-rise flex items-start gap-4">
              <Icon className="mt-0.5 size-6 shrink-0 text-tint" strokeWidth={1.75} />
              <span>
                <span className="block text-subhead font-semibold text-label">{title}</span>
                <span className="block text-subhead text-secondary">{text}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-3">
          <Link href="/signup" className={buttonClasses({ size: "lg" })}>
            Get Started
          </Link>
          <Link href="/login" className={buttonClasses({ variant: "plain", size: "lg" })}>
            I already have an account
          </Link>
        </div>
      </GlassPanel>
    </main>
  );
}
