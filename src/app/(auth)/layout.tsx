import { PosterBackdrop } from "@/components/apple/poster-backdrop";

// Login and sign-up share the landing backdrop: a glass sheet over the posters.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3rem,env(safe-area-inset-top))]">
      <PosterBackdrop />
      <section className="glass w-full max-w-sm rounded-[36px] px-6 py-8 sm:px-8">{children}</section>
    </main>
  );
}
