import Link from "next/link";
import { redirect } from "next/navigation";

import QRCode from "qrcode";

import { auth } from "@/auth";
import { PageHeader } from "@/components/page-header";
import { PreviewLayout } from "@/components/page-preview";
import { QrCard } from "@/components/qr-card";
import { buttonVariants } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { StatGroup } from "@/components/ui/stat-group";
import { db } from "@/lib/db";
import { getPreview } from "@/lib/preview";
import { APP_DOMAIN, APP_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

/**
 * QR for the public page — handy for print/offline sharing. Generated as a PNG
 * data URI (qrcode is pure-JS, safe in the standalone server bundle); null until
 * the user has picked a username.
 */
async function profileQr(username: string | null | undefined) {
  const profileUrl = `${APP_URL}/${username ?? ""}`;
  const qrDataUri = username
    ? await QRCode.toDataURL(profileUrl, {
        width: 512,
        margin: 1,
        // High EC so the centered logo punch-out stays scannable.
        errorCorrectionLevel: "H",
        color: { dark: "#0f172a", light: "#ffffff" },
      })
    : null;
  return { profileUrl, qrDataUri };
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const [user, preview, totalLinks, activeLinks, sum] = await Promise.all([
    db.user.findUnique({
      where: { id: session.user.id },
      select: { username: true, name: true },
    }),
    getPreview(session.user.id),
    db.link.count({ where: { userId: session.user.id } }),
    db.link.count({ where: { userId: session.user.id, isActive: true } }),
    db.link.aggregate({ where: { userId: session.user.id }, _sum: { clicks: true } }),
  ]);

  const totalClicks = sum._sum.clicks ?? 0;
  const publicHref = user?.username ? `/${user.username}` : "/";

  const { profileUrl, qrDataUri } = await profileQr(user?.username);

  const stats = [
    { label: "Total links", value: totalLinks, icon: "link" as const },
    { label: "Active links", value: activeLinks, icon: "eye" as const },
    { label: "Total clicks", value: totalClicks, icon: "mouse-pointer-click" as const },
  ];

  return (
    <PreviewLayout
      header={
        <PageHeader
          title={`Hi${user?.name ? `, ${user.name}` : ""}`}
          description={
            <>
              Your public page:{" "}
              <Link
                href={publicHref}
                target="_blank"
                rel="noreferrer"
                className="font-medium text-brand hover:underline"
              >
                {APP_DOMAIN}/{user?.username}
              </Link>
            </>
          }
        />
      }
      preview={preview}
    >
      <div className="flex max-w-3xl flex-col gap-6">
        <StatGroup stats={stats} />

        <div className="flex flex-col gap-3 rounded-lg border border-dashed p-6">
          <div className="flex flex-col gap-1">
            <p className="font-medium">Manage your links</p>
            <p className="text-sm text-muted-foreground">
              Add, reorder, and organize the links shown on your public page.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/dashboard/links" className={cn(buttonVariants())}>
              <Icon name="link" />
              Manage links
            </Link>
            <Link
              href={publicHref}
              target="_blank"
              rel="noreferrer"
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <Icon name="external-link" />
              View public page
            </Link>
          </div>
        </div>

        {qrDataUri && (
          <QrCard dataUri={qrDataUri} url={profileUrl} filename={`tautree-${user?.username}.png`} />
        )}
      </div>
    </PreviewLayout>
  );
}
