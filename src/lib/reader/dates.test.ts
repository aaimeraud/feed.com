import { describe, expect, it } from "vitest";
import { age, dayTitle, formatDuration, safeTimeZone, sectionLabel } from "./dates";

/** A Tuesday. */
const NOW = "2026-12-22T12:00:00Z";

describe("safeTimeZone", () => {
  it.each([undefined, "", "Mars/Olympus", "'; drop table items; --"])("falls back to UTC for %j", (value) => {
    expect(safeTimeZone(value)).toBe("UTC");
  });

  it("keeps a real time zone", () => {
    expect(safeTimeZone("Europe/Paris")).toBe("Europe/Paris");
  });
});

describe("sectionLabel", () => {
  it.each([
    ["2026-12-22T00:00:00Z", "Today"],
    ["2026-12-21T23:59:00Z", "Yesterday"],
    ["2026-12-20T12:00:00Z", "This Week"],
    ["2026-12-16T12:00:00Z", "This Week"],
    ["2026-12-15T12:00:00Z", "December"],
    ["2026-11-03T12:00:00Z", "November"],
    ["2025-12-22T12:00:00Z", "December 2025"],
    ["2027-01-05T12:00:00Z", "Today"],
  ])("puts %s under %s", (iso, expected) => {
    expect(sectionLabel(iso, NOW, "UTC")).toBe(expected);
  });

  it("depends on the time zone of the reader", () => {
    const published = "2026-12-21T23:30:00Z";
    const now = "2026-12-22T01:00:00Z";
    expect(sectionLabel(published, now, "Europe/Paris")).toBe("Today");
    expect(sectionLabel(published, now, "UTC")).toBe("Yesterday");
  });
});

describe("dayTitle", () => {
  it("writes the weekday, day and month without a comma", () => {
    expect(dayTitle(NOW, "UTC")).toBe("Tuesday 22 December");
  });

  it("uses the day of the given time zone", () => {
    expect(dayTitle(NOW, "Pacific/Auckland")).toBe("Wednesday 23 December");
  });
});

describe("age", () => {
  it.each([
    ["2026-12-22T11:59:30Z", "now"],
    ["2026-12-22T11:59:00Z", "1 minute"],
    ["2026-12-22T11:58:00Z", "2 minutes"],
    ["2026-12-22T11:00:00Z", "1 hour"],
    ["2026-12-22T04:00:00Z", "8 hours"],
    ["2026-12-21T12:00:00Z", "1 day"],
    ["2026-12-20T12:00:00Z", "2 days"],
    ["2026-11-22T12:00:00Z", "1 month"],
    ["2025-12-22T12:00:00Z", "1 year"],
    ["2024-12-22T12:00:00Z", "2 years"],
    ["2026-12-23T12:00:00Z", "now"],
  ])("gives %s the age %j", (iso, expected) => {
    expect(age(iso, NOW)).toBe(expected);
  });
});

describe("formatDuration", () => {
  it.each([
    [0, "0:00"],
    [5, "0:05"],
    [102, "1:42"],
    [3600, "1:00:00"],
    [3723, "1:02:03"],
  ])("formats %i seconds as %s", (seconds, expected) => {
    expect(formatDuration(seconds)).toBe(expected);
  });
});
