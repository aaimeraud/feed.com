import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { z } from "zod";
import { db } from "@/db";
import * as schema from "@/db/schema";

// Better Auth reads these itself; checking them here gives a clear error at startup.
const env = z
  .object({
    BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET must be at least 32 characters"),
    BETTER_AUTH_URL: z.url(),
  })
  .parse(process.env);

export const auth = betterAuth({
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_URL,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    // Logged in right after sign-up; email verification can come later.
    autoSignIn: true,
  },
  plugins: [
    // Unique public handle used in /u/[username]: 3-30 chars, letters, digits, _ and .
    username({ minUsernameLength: 3, maxUsernameLength: 30 }),
    // Lets Server Actions set the session cookie. Must stay the last plugin.
    nextCookies(),
  ],
});

export type Session = typeof auth.$Infer.Session;
