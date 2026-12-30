import { describe, expect, it } from "vitest";

import { formatCount } from "./format";

describe("formatCount", () => {
  it("uses the singular only for one", () => {
    expect(formatCount(0, "click")).toBe("0 clicks");
    expect(formatCount(1, "click")).toBe("1 click");
    expect(formatCount(2, "link")).toBe("2 links");
  });

  it("groups thousands", () => {
    expect(formatCount(1031, "click")).toBe("1,031 clicks");
  });
});
