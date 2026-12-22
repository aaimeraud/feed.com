import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <main className="flex flex-col gap-6 py-16 w-full items-center">
      <h1 className="text-3xl font-bold">Log in</h1>
      <AuthForm mode="login" />
      <p>
        No account yet? <Link href="/signup" className="underline">Sign up</Link>
      </p>
    </main>
  );
}
