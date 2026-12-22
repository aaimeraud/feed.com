"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Button, FieldError, FieldGroup, TextField } from "@/design-system";
import { authClient } from "@/lib/auth/client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password"));

    const { error } =
      mode === "signup"
        ? await authClient.signUp.email({
            email,
            password,
            name: String(form.get("username")),
            username: String(form.get("username")),
          })
        : await authClient.signIn.email({ email, password });

    setPending(false);
    if (error) {
      setError(error.message ?? "Something went wrong, please try again.");
      return;
    }
    router.push("/feed");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 flex flex-col gap-4">
      <FieldGroup>
        {mode === "signup" && (
          <TextField label="Username" name="username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]+" autoComplete="username" autoCapitalize="none" />
        )}
        <TextField label="Email" name="email" type="email" required autoComplete="email" autoCapitalize="none" />
        <TextField
          label="Password"
          name="password"
          type="password"
          placeholder={mode === "signup" ? "Password (8+ characters)" : "Password"}
          required
          minLength={8}
          maxLength={128}
          autoComplete={mode === "signup" ? "new-password" : "current-password"}
        />
      </FieldGroup>
      <FieldError>{error}</FieldError>
      <Button type="submit" size="lg" disabled={pending} className="mt-2">
        {pending ? "One moment…" : mode === "signup" ? "Create Account" : "Log In"}
      </Button>
    </form>
  );
}
