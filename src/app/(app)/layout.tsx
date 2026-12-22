import { requireUser } from "@/lib/auth/session";

// Every page under (app) needs a signed-in user: the check runs on the server.
// Screens draw their own chrome (tab bar, toolbars), so this layout adds nothing visible.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return children;
}
