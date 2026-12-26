import type { Metadata } from "next";

import { customDomainsEnabled } from "@/lib/custom-domain";
import { db } from "@/lib/db";
import type { Prisma } from "@/lib/generated/prisma/client";
import { liveScheduleWhere } from "@/lib/links";
import { isProfilePublic } from "@/lib/profile";
import { normalizeUsername, validateUsername } from "@/lib/username";

/** Everything the public page renders. Shared by `/[username]` and custom domains. */
function profileSelect() {
  return {
    id: true,
    name: true,
    username: true,
    bio: true,
    image: true,
    avatarUrl: true,
    theme: true,
    customTheme: true,
    buttonShape: true,
    buttonFill: true,
    font: true,
    suspended: true,
    // Only the flag: the contact details themselves are served by /api/vcard
    // and must never end up in this page's HTML.
    contactEnabled: true,
    socials: { orderBy: { order: "asc" }, select: { id: true, url: true } },
    links: {
      // Only links that are active AND inside their scheduling window. Mirrors
      // `isLinkLive`; suspended-owner gating is handled by `isProfilePublic`.
      where: { isActive: true, ...liveScheduleWhere(new Date()) },
      orderBy: { order: "asc" },
      select: { id: true, type: true, title: true, url: true, thumbnail: true, featured: true },
      // (url is the source for embeds; getEmbed runs at render time below)
    },
  } satisfies Prisma.UserSelect;
}

/** The public profile behind a username, or null when unknown or suspended. */
export async function getProfileByUsername(rawUsername: string) {
  const username = normalizeUsername(decodeURIComponent(rawUsername));
  if (!validateUsername(username).ok) return null;

  const user = await db.user.findUnique({ where: { username }, select: profileSelect() });

  // A suspended account is invisible to the public — treat it as not found.
  return user && isProfilePublic(user) ? user : null;
}

export type PublicProfile = NonNullable<Awaited<ReturnType<typeof getProfileByUsername>>>;

/** The public profile served on a custom domain. Only verified domains match. */
export async function getProfileByDomain(domain: string): Promise<PublicProfile | null> {
  if (!customDomainsEnabled()) return null;

  const match = await db.customDomain.findUnique({
    where: { verifiedDomain: domain },
    select: { user: { select: profileSelect() } },
  });
  return match && isProfilePublic(match.user) ? match.user : null;
}

export function profileMetadata(user: PublicProfile | null): Metadata {
  if (!user) return { title: "Not found — Tautree" };

  const name = user.name ?? `@${user.username}`;
  const title = `${name} — Tautree`;
  const description = user.bio ?? `All of ${name}'s links on one page.`;

  return {
    title,
    description,
    openGraph: { title, description, type: "profile" },
    twitter: { card: "summary_large_image", title, description },
  };
}
