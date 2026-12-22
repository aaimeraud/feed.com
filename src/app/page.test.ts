import { afterEach, expect, it, vi } from "vitest";
import Home from "./page";

vi.mock("@/lib/auth/session", () => ({ getSession: async () => null }));
// A database that never answers.
vi.mock("@/lib/reader/landing", () => ({ getLandingFeeds: () => new Promise(() => {}) }));

afterEach(() => {
  vi.useRealTimers();
});

it("does not wait more than a few seconds for the example feeds", async () => {
  vi.useFakeTimers();
  let answered = false;
  void Home({ searchParams: Promise.resolve({}) }).then(() => {
    answered = true;
  });

  await vi.advanceTimersByTimeAsync(5_000);

  expect(answered).toBe(true);
});
