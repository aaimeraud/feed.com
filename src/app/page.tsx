import { Clapperboard, Music2, Newspaper } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppIcon } from "@/components/apple/app-icon";
import { PosterBackdrop } from "@/components/apple/poster-backdrop";
import { c } from "@/components/apple/tokens";
import { getSession } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: { absolute: "AimeRSS · Your feeds, in one calm place" },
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
      <section className="glass w-full max-w-md rounded-[36px] p-8 text-center sm:p-10">
        <AppIcon className="mx-auto size-20" />
        <h1 className={`mt-6 text-[40px] font-bold leading-tight tracking-tight ${c.label}`}>AimeRSS</h1>
        <p className={`mt-2 text-[19px] leading-snug ${c.secondary}`}>Your feeds, in one calm place.</p>

        <ul className="mt-8 space-y-4 text-left">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-4">
              <Icon className={`mt-0.5 size-6 shrink-0 ${c.tint}`} strokeWidth={1.75} />
              <span>
                <span className={`block text-[15px] font-semibold ${c.label}`}>{title}</span>
                <span className={`block text-[15px] ${c.secondary}`}>{text}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-10 flex flex-col gap-3">
          <Link href="/signup" className="glass-tint rounded-full py-3.5 text-[17px] font-semibold transition active:scale-[0.98]">
            Get Started
          </Link>
          <Link href="/login" className={`rounded-full py-3 text-[17px] font-semibold transition active:scale-[0.98] ${c.tint}`}>
            I already have an account
          </Link>
        </div>
      </section>
    </main>
  );
}
