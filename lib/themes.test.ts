import { describe, expect, it } from "vitest";

import { BUTTON_FILLS, linkButtonAppearance } from "./button-style";
import {
  CUSTOM_THEME_ID,
  DEFAULT_CUSTOM_PALETTE,
  DEFAULT_THEME,
  THEMES,
  THEME_LIST,
  getTheme,
  isHexColor,
  isPresetThemeId,
  isThemeId,
  parseCustomPalette,
} from "./themes";

describe("isHexColor", () => {
  it("accepts 3- and 6-digit hex literals", () => {
    expect(isHexColor("#fff")).toBe(true);
    expect(isHexColor("#FFFFFF")).toBe(true);
    expect(isHexColor("#0a1b2c")).toBe(true);
  });

  it("rejects anything that isn't a plain hex literal", () => {
    // These are the values that would let arbitrary CSS into inline styles.
    expect(isHexColor("url(https://evil.com/x.png)")).toBe(false);
    expect(isHexColor("red")).toBe(false);
    expect(isHexColor("#ggg")).toBe(false);
    expect(isHexColor("#ffff")).toBe(false); // 4 digits
    expect(isHexColor("fff")).toBe(false); // no #
    expect(isHexColor("rgb(0,0,0)")).toBe(false);
    expect(isHexColor("")).toBe(false);
    expect(isHexColor(123)).toBe(false);
    expect(isHexColor(null)).toBe(false);
  });
});

describe("parseCustomPalette", () => {
  it("returns the palette when every field is a valid hex color", () => {
    expect(parseCustomPalette(DEFAULT_CUSTOM_PALETTE)).toEqual(DEFAULT_CUSTOM_PALETTE);
  });

  it("copies only the known fields, dropping extras", () => {
    const parsed = parseCustomPalette({ ...DEFAULT_CUSTOM_PALETTE, evil: "url(x)" });
    expect(parsed).toEqual(DEFAULT_CUSTOM_PALETTE);
    expect(parsed).not.toHaveProperty("evil");
  });

  it("rejects a palette with any non-hex field", () => {
    expect(parseCustomPalette({ ...DEFAULT_CUSTOM_PALETTE, page: "url(x)" })).toBeNull();
    expect(parseCustomPalette({ ...DEFAULT_CUSTOM_PALETTE, text: "#ggg" })).toBeNull();
  });

  it("rejects a palette missing a required field", () => {
    const incomplete: Record<string, unknown> = { ...DEFAULT_CUSTOM_PALETTE };
    delete incomplete.page;
    expect(parseCustomPalette(incomplete)).toBeNull();
  });

  it("rejects non-objects", () => {
    expect(parseCustomPalette(null)).toBeNull();
    expect(parseCustomPalette("nope")).toBeNull();
    expect(parseCustomPalette(undefined)).toBeNull();
  });
});

describe("getTheme", () => {
  it("resolves a known preset id", () => {
    expect(getTheme("ocean").id).toBe("ocean");
  });

  it("falls back to the default for unknown ids", () => {
    expect(getTheme("nope")).toEqual(THEMES[DEFAULT_THEME]);
    expect(getTheme(null)).toEqual(THEMES[DEFAULT_THEME]);
    expect(getTheme(undefined)).toEqual(THEMES[DEFAULT_THEME]);
  });

  it("builds a custom theme from a valid palette", () => {
    const palette = { ...DEFAULT_CUSTOM_PALETTE, page: "#112233" };
    const theme = getTheme(CUSTOM_THEME_ID, palette);
    expect(theme.id).toBe(CUSTOM_THEME_ID);
    expect(theme.page).toBe("#112233");
  });

  it("falls back to default when custom is selected but the palette is invalid", () => {
    expect(getTheme(CUSTOM_THEME_ID, null)).toEqual(THEMES[DEFAULT_THEME]);
    expect(getTheme(CUSTOM_THEME_ID, { page: "url(x)" })).toEqual(THEMES[DEFAULT_THEME]);
  });
});

describe("theme id guards", () => {
  it("isThemeId accepts presets and custom", () => {
    expect(isThemeId("ocean")).toBe(true);
    expect(isThemeId(CUSTOM_THEME_ID)).toBe(true);
    expect(isThemeId("nope")).toBe(false);
  });

  it("isPresetThemeId rejects custom", () => {
    expect(isPresetThemeId("ocean")).toBe(true);
    expect(isPresetThemeId(CUSTOM_THEME_ID)).toBe(false);
  });
});

/** WCAG relative luminance of a 6-digit hex color. */
function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** The page color, or both ends of its gradient. */
const pageColors = (page: string) => page.match(/#[0-9a-f]{6}/gi) ?? [];

describe.each(THEME_LIST)("$label theme", (theme) => {
  const pages = pageColors(theme.page);

  it("has a page color to measure, two for a gradient", () => {
    expect(pages).toHaveLength(theme.page.includes("gradient") ? 2 : 1);
  });

  it("has readable text and muted text on the page", () => {
    for (const page of pages) {
      expect(contrast(theme.text, page)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(theme.muted, page)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it.each(BUTTON_FILLS)("has readable button text with the $label fill", ({ value }) => {
    const { background, color } = linkButtonAppearance(theme, "rounded", value);
    for (const surface of background === "transparent" ? pages : [background]) {
      expect(contrast(color, surface)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
