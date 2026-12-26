import { notFound } from "next/navigation";

import type { Metadata } from "next";

import { ProfilePage } from "@/components/profile-page";
import { hostnameOf } from "@/lib/custom-domain";
import { getProfileByDomain, profileMetadata } from "@/lib/public-profile";
import { APP_URL } from "@/lib/site";

type Params = { params: Promise<{ host: string }> };

async function loadProfile(params: Params["params"]) {
  const domain = hostnameOf(decodeURIComponent((await params).host));
  return { user: await getProfileByDomain(domain), url: `https://${domain}` };
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { user, url } = await loadProfile(params);
  const metadata = profileMetadata(user);
  if (!user) return metadata;

  // The image route lives on the instance's own host, next to `/[username]`.
  const images = [`${APP_URL}/${user.username}/opengraph-image`];
  return {
    ...metadata,
    alternates: { canonical: url },
    openGraph: { ...metadata.openGraph, url, images },
    twitter: { ...metadata.twitter, images },
  };
}

/**
 * Public page on a user's own domain. Visitors never see this path:
 * `middleware.ts` rewrites `/` on a custom domain to it.
 */
export default async function CustomDomainPage({ params }: Params) {
  const { user, url } = await loadProfile(params);
  if (!user) notFound();

  return <ProfilePage user={user} url={url} homeHref={APP_URL} />;
}
