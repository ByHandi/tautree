/**
 * Custom domain rules: which hostnames a user may connect, how ownership is
 * proven over DNS, and what a request on a custom domain may reach. Pure and
 * Edge-safe, because `middleware.ts` imports it.
 */

export const DOMAIN_MAX = 253;

/** Internal route that `middleware.ts` rewrites custom-domain requests to. */
export const CUSTOM_DOMAIN_ROUTE = "/custom-domain";

const LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const IPV4_RE = /^\d{1,3}(?:\.\d{1,3}){3}$/;
// Names that never resolve on the public internet.
const LOCAL_TLDS = new Set(["local", "localhost", "internal", "lan", "home", "test", "invalid"]);

// The only app endpoints the public page itself calls. Exactly one path segment
// after the prefix, so nothing deeper is reachable.
const PUBLIC_API_RE = /^\/api\/(?:r|v|qr|vcard)\/[^/]+$/;
const PUBLIC_FILES = new Set(["/robots.txt", "/icon.svg"]);

/**
 * Off unless the instance opts in: the reverse proxy has to accept and issue
 * certificates for other people's domains first (see the README).
 */
export function customDomainsEnabled(): boolean {
  return process.env.CUSTOM_DOMAINS_ENABLED === "true";
}

/** Lowercased hostname from a `Host` header or `host[:port]`, without port or trailing dot. */
export function hostnameOf(host: string): string {
  return host.trim().toLowerCase().replace(/\/.*$/, "").replace(/:\d+$/, "").replace(/\.$/, "");
}

/**
 * Hostname users point their domain at (the CNAME value). Defaults to the app's
 * own host; `CUSTOM_DOMAIN_TARGET` overrides it when that host can't be a target,
 * e.g. behind Cloudflare's proxy, which rejects CNAMEs from other accounts.
 */
export function customDomainTarget(appHost: string): string {
  const target = (process.env.CUSTOM_DOMAIN_TARGET ?? "").trim().replace(/^https?:\/\//i, "");
  return hostnameOf(target) || hostnameOf(appHost);
}

/** `hostname` is the instance's own host (with or without `www.`) or a subdomain of it. */
function belongsToApp(hostname: string, appHost: string): boolean {
  const app = hostnameOf(appHost).replace(/^www\./, "");
  return hostname === app || hostname.endsWith(`.${app}`);
}

/**
 * Whether a request's host is served as the app itself. IPs and single-label
 * names count as the app: that's how health checks and the proxy reach it.
 */
export function isAppHost(host: string, appHost: string): boolean {
  const hostname = hostnameOf(host);
  return (
    !hostname.includes(".") ||
    hostname.startsWith("[") ||
    IPV4_RE.test(hostname) ||
    belongsToApp(hostname, appHost)
  );
}

export type DomainCheck = { ok: true; domain: string } | { ok: false; reason: string };

const INVALID: DomainCheck = {
  ok: false,
  reason: "Enter a valid domain, like links.example.com.",
};

/** Hostname from what the user typed (scheme and trailing slash allowed), or null. */
function parseHostname(raw: string): string | null {
  const value = raw.trim();
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
  } catch {
    return null;
  }
  const isBareHost =
    url.pathname === "/" && !url.search && !url.hash && !url.port && !url.username && !url.password;
  // `URL` lowercases the host and converts international names to punycode.
  return isBareHost ? url.hostname.replace(/\.$/, "") : null;
}

/** Normalize and validate a domain a user wants to connect. */
export function validateCustomDomain(raw: string, appHost: string): DomainCheck {
  const domain = parseHostname(raw);
  if (!domain || domain.length > DOMAIN_MAX || IPV4_RE.test(domain)) return INVALID;

  const labels = domain.split(".");
  if (labels.length < 2 || !labels.every((label) => LABEL_RE.test(label))) return INVALID;
  if (LOCAL_TLDS.has(labels[labels.length - 1])) return INVALID;
  if (belongsToApp(domain, appHost)) {
    return { ok: false, reason: "This domain belongs to this site. Use a domain you own." };
  }
  return { ok: true, domain };
}

/** Name of the TXT record that proves ownership. */
export function verificationRecordName(domain: string): string {
  return `_tautree.${domain}`;
}

/** Value of the TXT record that proves ownership. */
export function verificationRecordValue(token: string): string {
  return `tautree-verification=${token}`;
}

/** Whether DNS TXT answers contain the owner's record (long values arrive in chunks). */
export function hasVerificationRecord(records: string[][], token: string): boolean {
  if (!token) return false;
  const expected = verificationRecordValue(token);
  return records.some((chunks) => chunks.join("").trim() === expected);
}

export type CustomHostRoute = "profile" | "allow" | "home";

/**
 * What a path on a custom domain resolves to: the owner's profile, an endpoint
 * the profile uses, or back to `/`. Everything else (sign-in, dashboard, admin,
 * other people's profiles) stays on the instance's own host.
 */
export function customHostRoute(pathname: string): CustomHostRoute {
  if (pathname === "/") return "profile";
  if (PUBLIC_API_RE.test(pathname) || PUBLIC_FILES.has(pathname)) return "allow";
  return "home";
}
