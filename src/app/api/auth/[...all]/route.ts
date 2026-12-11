import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth/server";

// Every auth endpoint (sign-up, sign-in, sign-out, session...) goes through here.
export const { GET, POST } = toNextJsHandler(auth);
