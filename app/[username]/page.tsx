import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { ProfilePage } from "@/components/profile-page";
import { getProfileByUsername, profileMetadata } from "@/lib/public-profile";
import { APP_URL } from "@/lib/site";

type Params = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { username } = await params;
  return profileMetadata(await getProfileByUsername(username));
}

export default async function PublicProfilePage({ params }: Params) {
  const { username } = await params;
  const user = await getProfileByUsername(username);
  if (!user) notFound();

  return <ProfilePage user={user} url={`${APP_URL}/${user.username}`} />;
}
