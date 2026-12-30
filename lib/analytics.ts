/**
 * Pure helpers for privacy-friendly profile-view analytics. No fingerprinting:
 * a User-Agent is reduced to a coarse form factor, and a referrer URL to its
 * registrable host. Decoupled from the request/DB layer so they're testable.
 */
import { platformName } from "./social";

export const ANALYTICS_DEFAULT_DAYS = 30;
/** Hard cap on the window so a hand-edited URL can't request an unbounded scan. */
export const ANALYTICS_MAX_DAYS = 366;

const DAY_MS = 86_400_000;

/** Parse a `YYYY-MM-DD` string to midnight UTC, or null if invalid. */
function parseDay(value: string | undefined): Date | null {
  if (!value) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const date = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return Number.isNaN(date.getTime()) ? null : date;
}

export type DateWindow = { since: Date; until: Date; days: number };

/**
 * Resolve the analytics window from `from`/`to` query strings. Falls back to the
 * last {@link ANALYTICS_DEFAULT_DAYS} days when either is missing/invalid or the
 * order is reversed, and clamps the span to {@link ANALYTICS_MAX_DAYS}. Returns
 * inclusive day boundaries (start-of-`since`, end-of-`until`) plus the day count.
 *
 * Days are UTC days, like the timestamps in the database, so the result doesn't depend on the
 * server's time zone.
 */
export function resolveRange(
  fromStr: string | undefined,
  toStr: string | undefined,
  now: Date = new Date(),
): DateWindow {
  const fromDay = parseDay(fromStr);
  const toDay = parseDay(toStr);

  let since: Date;
  let until: Date;
  if (fromDay && toDay && fromDay <= toDay) {
    since = fromDay;
    until = toDay;
  } else {
    until = new Date(now);
    since = new Date(now.getTime() - (ANALYTICS_DEFAULT_DAYS - 1) * DAY_MS);
  }

  // Normalize to day boundaries.
  since.setUTCHours(0, 0, 0, 0);
  until.setUTCHours(0, 0, 0, 0);

  // Clamp an over-long span by pulling `since` forward.
  const maxSpanMs = (ANALYTICS_MAX_DAYS - 1) * DAY_MS;
  if (until.getTime() - since.getTime() > maxSpanMs) {
    since = new Date(until.getTime() - maxSpanMs);
  }

  const days = Math.round((until.getTime() - since.getTime()) / DAY_MS) + 1;
  const untilEnd = new Date(until);
  untilEnd.setUTCHours(23, 59, 59, 999);
  return { since, until: untilEnd, days };
}

/** Stable day bucket key (UTC `YYYY-MM-DD`) — shared by the chart and exports. */
export function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** The bucket keys of `days` consecutive days, starting at `since`. */
export function dayKeys(since: Date, days: number): string[] {
  return Array.from({ length: days }, (_, i) => dayKey(new Date(since.getTime() + i * DAY_MS)));
}

/**
 * Round values for a chart's axis, from 0 to at least `max`: 31 → 0, 10, 20, 30, 40. Counts are
 * whole numbers, so the steps are too.
 */
export function axisSteps(max: number): number[] {
  const rough = Math.max(1, max) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10, 20, 50, 100]
    .map((factor) => factor * magnitude)
    .find((candidate) => candidate >= rough && Number.isInteger(candidate))!;
  const count = Math.ceil(Math.max(1, max) / step);
  return Array.from({ length: count + 1 }, (_, i) => i * step);
}

/** Evenly spread positions for at most `max` labels along `length` items, first and last included. */
export function labelPositions(length: number, max: number): number[] {
  const count = Math.min(length, max);
  if (count <= 1) return length > 0 ? [0] : [];
  return Array.from({ length: count }, (_, i) => Math.round((i * (length - 1)) / (count - 1)));
}

/**
 * Traffic sources under readable names, busiest first. Hosts of the same platform are added up
 * (`l.instagram.com` and `instagram.com` → Instagram), unknown hosts stay as they are, and a
 * missing referrer is "Direct".
 */
export function groupSources(
  rows: { referrer: string | null; count: number }[],
): { label: string; count: number }[] {
  const totals = new Map<string, number>();
  for (const { referrer, count } of rows) {
    const label = referrer === null ? "Direct" : (platformName(referrer) ?? referrer);
    totals.set(label, (totals.get(label) ?? 0) + count);
  }
  return Array.from(totals, ([label, count]) => ({ label, count })).sort(
    (a, b) => b.count - a.count,
  );
}

/**
 * Serialize rows to RFC-4180 CSV. Fields containing a comma, quote, or newline
 * are double-quoted with internal quotes doubled. Rows are CRLF-separated.
 */
export function toCsv(rows: (string | number)[][]): string {
  const escape = (v: string | number) => {
    const s = String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return rows.map((row) => row.map(escape).join(",")).join("\r\n");
}

export type Device = "mobile" | "tablet" | "desktop";

/** Coarse device class from a User-Agent string. Defaults to "desktop". */
export function classifyDevice(ua: string | null | undefined): Device {
  const s = (ua ?? "").toLowerCase();
  // Tablets first — many tablet UAs also contain "android"/"mobile" tokens.
  if (/ipad|tablet|playbook|silk|kindle|(?:android(?!.*mobi))/.test(s)) return "tablet";
  if (/mobi|iphone|ipod|android|blackberry|iemobile|opera mini|windows phone/.test(s)) {
    return "mobile";
  }
  return "desktop";
}

/** True for obvious bots/crawlers/link-preview fetchers we don't want to count. */
export function isBot(ua: string | null | undefined): boolean {
  return /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|preview|headless|lighthouse|pingdom|uptime/i.test(
    ua ?? "",
  );
}

/**
 * Reduce a raw referrer URL to a host label, or null for direct/self traffic.
 * Our own domain (`selfHost`) counts as direct so internal navigation doesn't
 * pollute the traffic-source breakdown.
 */
export function referrerLabel(raw: string | null | undefined, selfHost: string): string | null {
  if (!raw) return null;
  let host: string;
  try {
    host = new URL(raw).hostname.toLowerCase();
  } catch {
    return null;
  }
  host = host.replace(/^www\./, "");
  const self = selfHost.toLowerCase().replace(/^www\./, "");
  if (!host || host === self || host.endsWith(`.${self}`)) return null;
  return host;
}
