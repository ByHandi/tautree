import Link from "next/link";
import { redirect } from "next/navigation";

import { ContactCardForm } from "./contact-card-form";
import { SettingsForm } from "./settings-form";
import { SocialLinksManager } from "./social-links-manager";

import { auth } from "@/auth";
import { PageHeader } from "@/components/page-header";
import { db } from "@/lib/db";
import { APP_DOMAIN } from "@/lib/site";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      username: true,
      name: true,
      bio: true,
      avatarUrl: true,
      contactEnabled: true,
      contactPhone: true,
      contactEmail: true,
      contactOrg: true,
      contactTitle: true,
      socials: { orderBy: { order: "asc" }, select: { id: true, url: true } },
    },
  });
  if (!user?.username) redirect("/login");

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <PageHeader
        title="Settings"
        description={
          <>
            Your public profile at{" "}
            <Link
              href={`/${user.username}`}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-brand hover:underline"
            >
              {APP_DOMAIN}/{user.username}
            </Link>
            .
          </>
        }
      />

      <SettingsForm
        username={user.username}
        name={user.name}
        bio={user.bio}
        avatarUrl={user.avatarUrl}
      />

      <SocialLinksManager socials={user.socials} />

      <ContactCardForm
        contactEnabled={user.contactEnabled}
        contactPhone={user.contactPhone}
        contactEmail={user.contactEmail}
        contactOrg={user.contactOrg}
        contactTitle={user.contactTitle}
      />
    </div>
  );
}
