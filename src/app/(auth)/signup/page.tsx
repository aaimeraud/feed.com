import type { Metadata } from "next";
import { AuthFooter, AuthHeader } from "../auth-header";
import { AuthForm } from "../auth-form";

export const metadata: Metadata = { title: "Sign up" };

export default function SignupPage() {
  return (
    <>
      <AuthHeader title="Create your account" subtitle="Free, and ready in a few seconds." />
      <AuthForm mode="signup" />
      <AuthFooter text="Already registered?" href="/login" link="Log in" />
    </>
  );
}
