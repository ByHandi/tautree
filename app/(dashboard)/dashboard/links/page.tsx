import { redirect } from "next/navigation";

import { LinksManager } from "./links-manager";

import { auth } from "@/auth";
import { db } from "@/lib/db";

export default async function LinksPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const rows = await db.link.findMany({
    where: { userId: session.user.id },
    orderBy: { order: "asc" },
    select: {
      id: true,
      type: true,
      title: true,
      url: true,
      thumbnail: true,
      featured: true,
      isActive: true,
      clicks: true,
      startsAt: true,
      endsAt: true,
    },
  });

  // Serialize the schedule timestamps to ISO strings for the client component.
  const links = rows.map((link) => ({
    ...link,
    startsAt: link.startsAt?.toISOString() ?? null,
    endsAt: link.endsAt?.toISOString() ?? null,
  }));

  return <LinksManager links={links} />;
}
