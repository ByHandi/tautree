import Link from "next/link";
import { notFound } from "next/navigation";

import { AdminUserLinks } from "./admin-user-links";
import { UserActions } from "./user-actions";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import Icon from "@/components/ui/icon";
import { SectionCard } from "@/components/ui/section-card";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";
import { APP_DOMAIN } from "@/lib/site";

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <dt className="text-small text-muted-foreground">{label}</dt>
      <dd className="text-body wrap-anywhere">{children}</dd>
    </div>
  );
}

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const adminId = await requireAdmin();
  const { id } = await params;

  const user = await db.user.findUnique({
    where: { id },
    select: {
      id: true,
      username: true,
      email: true,
      name: true,
      bio: true,
      role: true,
      suspended: true,
      createdAt: true,
      links: {
        orderBy: { order: "asc" },
        select: { id: true, type: true, title: true, url: true, isActive: true, clicks: true },
      },
    },
  });
  if (!user) notFound();

  const joined = user.createdAt.toLocaleDateString("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
  });

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Link
          href="/admin"
          className="flex w-fit items-center gap-1.5 rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Icon name="arrow-left" className="size-4" />
          All users
        </Link>
        <PageHeader
          title={user.username ? `@${user.username}` : "No username"}
          description={`Joined ${joined}`}
          actions={
            <UserActions
              user={{
                id: user.id,
                username: user.username,
                email: user.email,
                suspended: user.suspended,
                linkCount: user.links.length,
              }}
              isSelf={user.id === adminId}
            />
          }
        />
      </div>

      <SectionCard
        title="Account"
        action={
          <div className="flex gap-2">
            {user.role === "ADMIN" && <Badge>Admin</Badge>}
            <Badge tone={user.suspended ? "danger" : "brand"}>
              {user.suspended ? "Suspended" : "Active"}
            </Badge>
          </div>
        }
      >
        <dl className="grid gap-4 sm:grid-cols-2">
          <Detail label="Name">{user.name ?? "—"}</Detail>
          <Detail label="Email">{user.email}</Detail>
          <Detail label="Bio">{user.bio ?? "—"}</Detail>
          <Detail label="Public page">
            {user.username && !user.suspended ? (
              <Link
                href={`/${user.username}`}
                target="_blank"
                rel="noreferrer"
                className="text-brand hover:underline"
              >
                {APP_DOMAIN}/{user.username}
              </Link>
            ) : (
              "Not visible to visitors"
            )}
          </Detail>
        </dl>
      </SectionCard>

      <AdminUserLinks links={user.links} />
    </div>
  );
}
