import { describe, expect, it } from "vitest";
import { createFolderInput, subscribeInput, updateSubscriptionInput } from "./schemas";

describe("subscribeInput", () => {
  it.each([
    ["letterboxd.com/crew/rss/", "https://letterboxd.com/crew/rss/"],
    ["  https://example.com/feed  ", "https://example.com/feed"],
    ["example.com:8080/rss", "https://example.com:8080/rss"],
  ])("accepts %j", (url, expected) => {
    expect(subscribeInput.parse({ url }).url).toBe(expected);
  });

  it.each(["", "javascript:alert(1)", "ftp://x.org/feed", "file:///etc/passwd", `https://x.org/${"a".repeat(2100)}`])(
    "refuses %j",
    (url) => {
      expect(subscribeInput.safeParse({ url }).success).toBe(false);
    },
  );

  it("refuses a folder id that is not a uuid", () => {
    expect(subscribeInput.safeParse({ url: "https://x.org", folderId: "1 or 1=1" }).success).toBe(false);
  });
});

describe("createFolderInput", () => {
  it("trims the name and refuses blank or long names", () => {
    expect(createFolderInput.parse({ name: "  Movies " }).name).toBe("Movies");
    expect(createFolderInput.safeParse({ name: "   " }).success).toBe(false);
    expect(createFolderInput.safeParse({ name: "x".repeat(51) }).success).toBe(false);
  });
});

describe("updateSubscriptionInput", () => {
  it("turns an empty custom title into null", () => {
    const input = updateSubscriptionInput.parse({
      subscriptionId: "6f1c2a3e-1b2c-4d5e-8f90-1234567890ab",
      customTitle: "  ",
    });
    expect(input.customTitle).toBeNull();
  });
});
