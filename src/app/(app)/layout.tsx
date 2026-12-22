import { AppTabBar } from "@/components/reader/app-tab-bar";
import { ReaderProvider } from "@/components/reader/reader-provider";
import { Toaster } from "@/design-system";
import { loadReader } from "@/lib/reader/load";

// Every page under (app) needs a signed-in user: loadReader() checks the session on the server.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { userName, feeds, folders, timeZone } = await loadReader();
  return (
    <ReaderProvider userName={userName} feeds={feeds} folders={folders} timeZone={timeZone}>
      <main className="mx-auto max-w-6xl px-4 pb-[calc(7rem+env(safe-area-inset-bottom))] pt-[env(safe-area-inset-top)] sm:px-6">{children}</main>
      <AppTabBar />
      <Toaster />
    </ReaderProvider>
  );
}
