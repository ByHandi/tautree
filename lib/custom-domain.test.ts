import { afterEach, describe, expect, it, vi } from "vitest";

import {
  customDomainTarget,
  customDomainsEnabled,
  customHostRoute,
  hasVerificationRecord,
  hostnameOf,
  isAppHost,
  validateCustomDomain,
  verificationRecordName,
  verificationRecordValue,
} from "./custom-domain";

const APP = "tautree.app";
const INVALID = { ok: false, reason: "Enter a valid domain, like links.example.com." };

describe("customDomainsEnabled", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is off unless the variable is exactly true", () => {
    vi.stubEnv("CUSTOM_DOMAINS_ENABLED", "");
    expect(customDomainsEnabled()).toBe(false);
    vi.stubEnv("CUSTOM_DOMAINS_ENABLED", "1");
    expect(customDomainsEnabled()).toBe(false);
    vi.stubEnv("CUSTOM_DOMAINS_ENABLED", "true");
    expect(customDomainsEnabled()).toBe(true);
  });
});

describe("customDomainTarget", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("falls back to the app's host when unset or blank", () => {
    vi.stubEnv("CUSTOM_DOMAIN_TARGET", undefined);
    expect(customDomainTarget("tautree.app:3000")).toBe("tautree.app");
    vi.stubEnv("CUSTOM_DOMAIN_TARGET", " ");
    expect(customDomainTarget("tautree.app")).toBe("tautree.app");
  });
  it("uses the configured host, without scheme, port, or trailing slash", () => {
    for (const value of ["domains.tautree.app", " https://Domains.tautree.app:443/ "]) {
      vi.stubEnv("CUSTOM_DOMAIN_TARGET", value);
      expect(customDomainTarget(APP)).toBe("domains.tautree.app");
    }
  });
});

describe("hostnameOf", () => {
  it("drops the port, trailing dot, and case", () => {
    expect(hostnameOf("Links.Budi.com.:3000")).toBe("links.budi.com");
    expect(hostnameOf("Links.Budi.com.")).toBe("links.budi.com");
  });
});

describe("isAppHost", () => {
  it("matches the app host, www, and its subdomains", () => {
    for (const host of ["tautree.app", "tautree.app:443", "www.tautree.app", "dev.tautree.app"]) {
      expect(isAppHost(host, APP)).toBe(true);
    }
    expect(isAppHost("tautree.app", "www.tautree.app")).toBe(true);
  });
  it("treats health checks and internal names as the app", () => {
    for (const host of ["localhost:3000", "app:3000", "10.0.1.5:3000", "[::1]:3000", ""]) {
      expect(isAppHost(host, APP)).toBe(true);
    }
  });
  it("doesn't match other domains or lookalikes", () => {
    for (const host of ["links.budi.com", "nottautree.app", "tautree.app.evil.com"]) {
      expect(isAppHost(host, APP)).toBe(false);
    }
  });
});

describe("validateCustomDomain", () => {
  it("normalizes case, scheme, trailing slash and dot", () => {
    for (const raw of [" Links.Budi.com ", "https://links.budi.com/", "links.budi.com."]) {
      expect(validateCustomDomain(raw, APP)).toEqual({ ok: true, domain: "links.budi.com" });
    }
  });
  it("accepts an apex domain and converts international names to punycode", () => {
    expect(validateCustomDomain("budi.com", APP)).toEqual({ ok: true, domain: "budi.com" });
    expect(validateCustomDomain("münchen.de", APP)).toEqual({
      ok: true,
      domain: "xn--mnchen-3ya.de",
    });
  });
  it("rejects anything that isn't a bare domain", () => {
    for (const raw of [
      "",
      "budi",
      "budi.com/page",
      "budi.com:8080",
      "user@budi.com",
      "budi.com?x=1",
      "*.budi.com",
      "bu di.com",
      "-budi.com",
      "my_site.com",
      "budi..com",
      "ftp://budi.com",
      "javascript:alert(1)",
    ]) {
      expect(validateCustomDomain(raw, APP), raw).toEqual(INVALID);
    }
  });
  it("rejects IP addresses and local names", () => {
    for (const raw of ["127.0.0.1", "2130706433", "0x7f.1", "[::1]", "localhost", "nas.local"]) {
      expect(validateCustomDomain(raw, APP), raw).toEqual(INVALID);
    }
  });
  it("rejects labels over 63 and names over 253 characters", () => {
    expect(validateCustomDomain(`${"a".repeat(63)}.com`, APP)).toMatchObject({ ok: true });
    expect(validateCustomDomain(`${"a".repeat(64)}.com`, APP)).toEqual(INVALID);
    expect(validateCustomDomain(`${"a.".repeat(126)}com`, APP)).toEqual(INVALID);
  });
  it("rejects the instance's own host and its subdomains", () => {
    for (const raw of ["tautree.app", "www.tautree.app", "admin.tautree.app"]) {
      expect(validateCustomDomain(raw, APP)).toEqual({
        ok: false,
        reason: "This domain belongs to this site. Use a domain you own.",
      });
    }
    expect(validateCustomDomain("nottautree.app", APP)).toMatchObject({ ok: true });
  });
});

describe("verification record", () => {
  it("builds the record name and value", () => {
    expect(verificationRecordName("links.budi.com")).toBe("_tautree.links.budi.com");
    expect(verificationRecordValue("abc")).toBe("tautree-verification=abc");
  });
  it("finds the record among others, including one split in chunks", () => {
    expect(hasVerificationRecord([["v=spf1 -all"], ["tautree-verification=abc"]], "abc")).toBe(
      true,
    );
    expect(hasVerificationRecord([["tautree-verif", "ication=abc"]], "abc")).toBe(true);
  });
  it("rejects another account's token, partial matches, and an empty token", () => {
    expect(hasVerificationRecord([["tautree-verification=other"]], "abc")).toBe(false);
    expect(hasVerificationRecord([["tautree-verification=abcd"]], "abc")).toBe(false);
    expect(hasVerificationRecord([["tautree-verification="]], "")).toBe(false);
    expect(hasVerificationRecord([], "abc")).toBe(false);
  });
});

describe("customHostRoute", () => {
  it("serves the profile at the root", () => {
    expect(customHostRoute("/")).toBe("profile");
  });
  it("allows only the endpoints the page uses", () => {
    for (const path of ["/api/r/1", "/api/v/1", "/api/qr/budi", "/api/vcard/budi", "/robots.txt"]) {
      expect(customHostRoute(path)).toBe("allow");
    }
  });
  it("never exposes the app, auth, or other profiles", () => {
    for (const path of [
      "/login",
      "/dashboard",
      "/dashboard/settings",
      "/admin",
      "/onboarding",
      "/api/auth/session",
      "/api/auth/callback/google",
      "/api/username/check",
      "/api/domains/check",
      "/api/r/1/extra",
      "/api/r/",
      "/someone_else",
      "/custom-domain/other.com",
      "/sitemap.xml",
    ]) {
      expect(customHostRoute(path), path).toBe("home");
    }
  });
});
