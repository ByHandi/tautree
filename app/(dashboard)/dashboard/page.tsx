import Link from "next/link";
import { redirect } from "next/navigation";

import QRCode from "qrcode";

import { auth } from "@/auth";
import { PageHeader } from "@/components/page-header";
import { PreviewLayout } from "@/components/page-preview";
import { ShareCard } from "@/components/share-card";
import { BarRow } from "@/components/ui/bar-row";
import { buttonVariants } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { SectionCard } from "@/components/ui/section-card";
import { StatGroup } from "@/components/ui/stat-group";
import { db } from "@/lib/db";
import { getPreview } from "@/lib/preview";
import { APP_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

const TOP_LINKS = 4;

/** The page's QR code as a PNG data URI, made here so the browser needs no QR library. */
function pageQr(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    width: 512,
    margin: 1,
    // High EC so the centered logo punch-out stays scannable.
    errorCorrectionLevel: "H",
    color: { dark: "#0f172a", light: "#ffffff" },
  });
}

function TopLinks({ links }: { links: { id: string; title: string; clicks: number }[] }) {
  return (
    <SectionCard
      title="Most clicked links"
      action={
        <Link
          href="/dashboard/analytics"
          className="relative shrink-0 rounded-sm text-sm font-medium text-brand outline-none after:absolute after:-inset-3 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
        >
          See analytics
        </Link>
      }
    >
      {links.length === 0 ? (
        <p className="py-6 text-center text-body text-balance text-muted-foreground">
          No clicks yet. Copy your link above and put it in your bio to get the first ones.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {links.map((link) => (
            <BarRow
              key={link.id}
              label={link.title}
              value={link.clicks}
              share={link.clicks / links[0].clicks}
            />
          ))}
        </ul>
      )}
    </SectionCard>
  );
}

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const userId = session.user.id;
  // Headers only label a group, so they don't count as links.
  const links = { userId, type: { not: "HEADER" as const } };
  const [user, preview, totalLinks, activeLinks, sum, topLinks] = await Promise.all([
    db.user.findUnique({ where: { id: userId }, select: { username: true, name: true } }),
    getPreview(userId),
    db.link.count({ where: links }),
    db.link.count({ where: { ...links, isActive: true } }),
    db.link.aggregate({ where: { userId }, _sum: { clicks: true } }),
    db.link.findMany({
      where: { userId, type: "LINK", clicks: { gt: 0 } },
      orderBy: [{ clicks: "desc" }, { order: "asc" }],
      take: TOP_LINKS,
      select: { id: true, title: true, clicks: true },
    }),
  ]);

  const username = user?.username;
  const url = `${APP_URL}/${username ?? ""}`;
  const stats = [
    { label: "Total links", value: totalLinks, icon: "link" as const },
    { label: "Active links", value: activeLinks, icon: "eye" as const },
    { label: "Total clicks", value: sum._sum.clicks ?? 0, icon: "mouse-pointer-click" as const },
  ];

  return (
    <PreviewLayout
      header={
        <PageHeader
          title={user?.name ? `Hi, ${user.name}` : "Hi"}
          description="Here is how your page is doing."
          actions={
            <Link href="/dashboard/links?add=link" className={cn(buttonVariants())}>
              <Icon name="plus" />
              Add link
            </Link>
          }
        />
      }
      preview={preview}
    >
      <div className="flex flex-col gap-6">
        {username && <ShareCard url={url} username={username} qr={await pageQr(url)} />}
        <StatGroup stats={stats} />
        <TopLinks links={topLinks} />
      </div>
    </PreviewLayout>
  );
}
