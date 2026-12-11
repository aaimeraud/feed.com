import { requireUser } from "@/lib/auth/session";
import { SignOutButton } from "./sign-out-button";

// Every page under (app) needs a signed-in user: the check runs on the server.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="w-full py-5">
      <header className="flex justify-between items-center border-b pb-4">
        <span className="font-bold">@{user.username ?? user.name}</span>
        <SignOutButton />
      </header>
      {children}
    </div>
  );
}
