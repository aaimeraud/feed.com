import type { Metadata } from "next";

export const metadata: Metadata = { title: "Your feed" };

// Placeholder until the UI PR: proves the protected area works.
export default function FeedPage() {
  return (
    <main className="py-8">
      <h1 className="text-3xl font-bold">Your feed</h1>
      <p>Your subscriptions will appear here.</p>
    </main>
  );
}
