import { describe, expect, it } from "vitest";

import {
  ANALYTICS_DEFAULT_DAYS,
  ANALYTICS_MAX_DAYS,
  axisSteps,
  classifyDevice,
  dayKeys,
  groupSources,
  isBot,
  labelPositions,
  referrerLabel,
  resolveRange,
  toCsv,
} from "./analytics";

describe("classifyDevice", () => {
  it("detects mobile", () => {
    expect(classifyDevice("Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)")).toBe("mobile");
    expect(classifyDevice("Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile Safari")).toBe("mobile");
  });

  it("detects tablet", () => {
    expect(classifyDevice("Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)")).toBe("tablet");
    // Android without the "mobile" token is conventionally a tablet.
    expect(classifyDevice("Mozilla/5.0 (Linux; Android 14; SM-X200) Safari")).toBe("tablet");
  });

  it("defaults to desktop", () => {
    expect(classifyDevice("Mozilla/5.0 (Windows NT 10.0; Win64; x64)")).toBe("desktop");
    expect(classifyDevice(null)).toBe("desktop");
    expect(classifyDevice("")).toBe("desktop");
  });
});

describe("isBot", () => {
  it("flags crawlers and preview fetchers", () => {
    expect(isBot("Googlebot/2.1")).toBe(true);
    expect(isBot("facebookexternalhit/1.1")).toBe(true);
    expect(isBot("HeadlessChrome/120")).toBe(true);
  });

  it("passes real browsers", () => {
    expect(isBot("Mozilla/5.0 (iPhone) Safari")).toBe(false);
    expect(isBot(null)).toBe(false);
  });
});

describe("resolveRange", () => {
  const now = new Date("2026-06-30T15:00:00Z");

  it("uses an explicit valid range inclusively", () => {
    const { since, until, days } = resolveRange("2026-06-01", "2026-06-10", now);
    expect(since.toISOString()).toBe("2026-06-01T00:00:00.000Z");
    expect(until.toISOString()).toBe("2026-06-10T23:59:59.999Z");
    expect(days).toBe(10);
  });

  it("falls back to the default window when params are missing or invalid", () => {
    for (const r of [
      resolveRange(undefined, undefined, now),
      resolveRange("garbage", "2026-06-10", now),
      resolveRange("2026-06-10", "2026-06-01", now), // reversed
    ]) {
      expect(r.days).toBe(ANALYTICS_DEFAULT_DAYS);
      expect(r.until.toISOString()).toBe("2026-06-30T23:59:59.999Z");
    }
  });

  it("clamps an over-long span to the max", () => {
    const { days } = resolveRange("2020-01-01", "2026-06-10", now);
    expect(days).toBe(ANALYTICS_MAX_DAYS);
  });
});

describe("toCsv", () => {
  it("joins rows with CRLF and cells with commas", () => {
    expect(
      toCsv([
        ["date", "views"],
        ["2026-06-01", 3],
      ]),
    ).toBe("date,views\r\n2026-06-01,3");
  });

  it("quotes cells containing commas, quotes, or newlines", () => {
    expect(toCsv([["a,b", 'he said "hi"', "line1\nline2"]])).toBe(
      '"a,b","he said ""hi""","line1\nline2"',
    );
  });
});

describe("referrerLabel", () => {
  it("extracts the registrable host without www", () => {
    expect(referrerLabel("https://www.instagram.com/p/abc", "tautree.com")).toBe("instagram.com");
    expect(referrerLabel("https://t.co/xyz", "tautree.com")).toBe("t.co");
  });

  it("treats missing/own-domain referrers as direct (null)", () => {
    expect(referrerLabel(null, "tautree.com")).toBeNull();
    expect(referrerLabel("", "tautree.com")).toBeNull();
    expect(referrerLabel("https://tautree.com/budi", "tautree.com")).toBeNull();
    expect(referrerLabel("https://www.tautree.com/budi", "tautree.com")).toBeNull();
  });

  it("returns null for unparseable referrers", () => {
    expect(referrerLabel("not a url", "tautree.com")).toBeNull();
  });
});

describe("dayKeys", () => {
  it("lists consecutive days across a month boundary", () => {
    expect(dayKeys(new Date("2026-11-29T00:00:00Z"), 3)).toEqual([
      "2026-11-29",
      "2026-11-30",
      "2026-12-01",
    ]);
  });

  it("starts and ends on the requested days in any server time zone", () => {
    const original = process.env.TZ;
    try {
      for (const zone of ["UTC", "Asia/Jakarta", "America/Los_Angeles"]) {
        process.env.TZ = zone;
        const { since, until, days } = resolveRange("2026-03-01", "2026-03-31");
        const keys = dayKeys(since, days);
        expect([zone, keys.length, keys[0], keys.at(-1)]).toEqual([
          zone,
          31,
          "2026-03-01",
          "2026-03-31",
        ]);
        expect(until.toISOString()).toBe("2026-03-31T23:59:59.999Z");
      }
    } finally {
      if (original === undefined) delete process.env.TZ;
      else process.env.TZ = original;
    }
  });
});

describe("axisSteps", () => {
  it.each([
    [0, [0, 1]],
    [1, [0, 1]],
    [3, [0, 1, 2, 3]],
    [7, [0, 2, 4, 6, 8]],
    [31, [0, 10, 20, 30, 40]],
    [10_000, [0, 2500, 5000, 7500, 10_000]],
  ])("covers %i with round, whole steps", (max, steps) => {
    expect(axisSteps(max)).toEqual(steps);
  });

  it("always reaches the maximum with a handful of steps", () => {
    for (let max = 0; max <= 3000; max++) {
      const steps = axisSteps(max);
      expect(steps.at(-1)).toBeGreaterThanOrEqual(max);
      expect(steps.length).toBeLessThanOrEqual(5);
      expect(steps.every(Number.isInteger)).toBe(true);
    }
  });
});

describe("labelPositions", () => {
  it("labels every item when they fit", () => {
    expect(labelPositions(3, 7)).toEqual([0, 1, 2]);
    expect(labelPositions(1, 7)).toEqual([0]);
  });

  it("spreads labels evenly and keeps both ends", () => {
    expect(labelPositions(31, 7)).toEqual([0, 5, 10, 15, 20, 25, 30]);
    expect(labelPositions(366, 7)[6]).toBe(365);
  });
});

describe("groupSources", () => {
  it("adds up the hosts of one platform", () => {
    expect(
      groupSources([
        { referrer: "instagram.com", count: 12 },
        { referrer: "l.instagram.com", count: 30 },
        { referrer: "t.co", count: 9 },
        { referrer: "x.com", count: 2 },
      ]),
    ).toEqual([
      { label: "Instagram", count: 42 },
      { label: "X", count: 11 },
    ]);
  });

  it("keeps unknown hosts and calls a missing referrer Direct", () => {
    expect(
      groupSources([
        { referrer: "blog.example.org", count: 1 },
        { referrer: null, count: 5 },
      ]),
    ).toEqual([
      { label: "Direct", count: 5 },
      { label: "blog.example.org", count: 1 },
    ]);
  });

  it("doesn't merge a host that only looks like a platform", () => {
    expect(groupSources([{ referrer: "notinstagram.com", count: 3 }])[0].label).toBe(
      "notinstagram.com",
    );
  });
});
