import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { ProfileView } from "@/components/profile-view";
import { ShareButton } from "@/components/share-button";
import { ViewTracker } from "@/components/view-tracker";
import { getPublicProfile } from "@/lib/public-profile";
import { APP_URL } from "@/lib/site";
import { getTheme } from "@/lib/themes";
import { normalizeUsername, validateUsername } from "@/lib/username";

type Params = { params: Promise<{ username: string }> };

async function getProfile(rawUsername: string) {
  const username = normalizeUsername(decodeURIComponent(rawUsername));
  if (!validateUsername(username).ok) return null;
  return getPublicProfile({ username });
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  const user = await getProfile(username);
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

export default async function PublicProfilePage({ params }: Params) {
  const { username } = await params;
  const user = await getProfile(username);
  if (!user) notFound();

  return (
    <ProfileView profile={user}>
      <ViewTracker userId={user.id} />
      <ShareButton
        url={`${APP_URL}/${user.username}`}
        username={user.username ?? ""}
        color={getTheme(user.theme, user.customTheme).text}
      />
    </ProfileView>
  );
}
