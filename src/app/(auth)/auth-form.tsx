"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { c } from "@/components/apple/tokens";
import { authClient } from "@/lib/auth/client";

// iOS "inset grouped" form: fields stacked in one rounded card, separated by hairlines.
// 17px text: below 16px, iOS Safari zooms in when a field gets focus.
const input = `w-full bg-transparent px-4 py-3.5 text-[17px] outline-none placeholder:text-[#3c3c43]/30 dark:placeholder:text-[#ebebf5]/30 ${c.label}`;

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
      <div className={`divide-y overflow-hidden rounded-2xl bg-white/70 dark:bg-white/10 ${c.divide}`}>
        {mode === "signup" && (
          <label className="block">
            <span className="sr-only">Username</span>
            <input name="username" placeholder="Username" required minLength={3} maxLength={30} pattern="[A-Za-z0-9_.]+" autoComplete="username" autoCapitalize="none" className={input} />
          </label>
        )}
        <label className="block">
          <span className="sr-only">Email</span>
          <input name="email" type="email" placeholder="Email" required autoComplete="email" autoCapitalize="none" className={input} />
        </label>
        <label className="block">
          <span className="sr-only">Password</span>
          <input
            name="password"
            type="password"
            placeholder={mode === "signup" ? "Password (8+ characters)" : "Password"}
            required
            minLength={8}
            maxLength={128}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            className={input}
          />
        </label>
      </div>
      {error && (
        <p role="alert" className="px-1 text-[15px] text-[#ff3b30]">
          {error}
        </p>
      )}
      <button type="submit" disabled={pending} className="glass-tint mt-2 rounded-full py-3.5 text-[17px] font-semibold transition active:scale-[0.98] disabled:opacity-60">
        {pending ? "One moment…" : mode === "signup" ? "Create Account" : "Log In"}
      </button>
    </form>
  );
}
