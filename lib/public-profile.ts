import { db } from "@/lib/db";
import { liveScheduleWhere } from "@/lib/links";
import { isProfilePublic } from "@/lib/profile";

/**
 * Everything a visitor sees on a public page, or null when they'd see nothing. The page itself
 * and the preview in the dashboard both load it here, so they can't disagree about which links
 * are live.
 */
export async function getPublicProfile(where: { username: string } | { id: string }) {
  const user = await db.user.findUnique({
    where,
    select: {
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
    },
  });

  // A suspended account is invisible to the public — treat it as not found.
  if (!user || !isProfilePublic(user)) return null;
  return user;
}

export type PublicProfile = NonNullable<Awaited<ReturnType<typeof getPublicProfile>>>;
