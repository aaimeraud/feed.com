import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <main className="flex flex-col gap-6 py-16 w-full items-center">
      <h1 className="text-3xl font-bold">Create your account</h1>
      <AuthForm mode="signup" />
      <p>
        Already registered? <Link href="/login" className="underline">Log in</Link>
      </p>
    </main>
  );
}
