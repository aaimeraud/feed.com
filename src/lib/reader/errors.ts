/*
 * Errors meant to be shown to the user. Anything else is treated as a bug:
 * logged on the server and replaced by a generic message.
 */
export class ReaderError extends Error {
  name = "ReaderError";
  constructor(
    readonly code: "not_found" | "conflict",
    message: string,
  ) {
    super(message);
  }
}

// "Not found" is also the answer for someone else's data: we never confirm it exists.
export const notFound = (what: string) => new ReaderError("not_found", `${what} not found`);

/** Postgres error 23505: a unique constraint refused the row. */
export function isUniqueViolation(error: unknown): boolean {
  const cause = error instanceof Error ? error.cause : undefined;
  const code = (cause as { code?: unknown } | undefined)?.code;
  return code === "23505";
}
