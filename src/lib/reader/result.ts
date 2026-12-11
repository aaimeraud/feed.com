/** What every Server Action returns, so forms can show an error without a crash. */
export type ActionResult<T = void> = { ok: true; data: T } | { ok: false; error: string };
