import { describe, expect, it } from "vitest";

import { ADMIN_NAV_ITEM, NAV_ITEMS, isCurrentPage } from "./navigation";

describe("isCurrentPage", () => {
  it("matches the page itself", () => {
    expect(isCurrentPage("/dashboard", "/dashboard")).toBe(true);
    expect(isCurrentPage("/dashboard/links", "/dashboard/links")).toBe(true);
  });

  it("matches a page below the entry", () => {
    expect(isCurrentPage("/admin/users/1", "/admin")).toBe(true);
  });

  it("doesn't mark the dashboard home on the pages below it", () => {
    expect(isCurrentPage("/dashboard/links", "/dashboard")).toBe(false);
  });

  it("doesn't match a path that only starts with the same letters", () => {
    expect(isCurrentPage("/administrator", "/admin")).toBe(false);
  });

  it("marks exactly one entry on every page", () => {
    const items = [...NAV_ITEMS, ADMIN_NAV_ITEM];
    for (const { href } of items) {
      expect(items.filter((item) => isCurrentPage(href, item.href))).toHaveLength(1);
    }
  });
});
