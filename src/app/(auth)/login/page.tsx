import type { Metadata } from "next";
import { AuthFooter, AuthHeader } from "../auth-header";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <AuthHeader title="Welcome back" subtitle="Log in to see your feeds." />
      <AuthForm mode="login" />
      <AuthFooter text="No account yet?" href="/signup" link="Sign up" />
    </>
  );
}
