import { redirect } from "next/navigation";

import { ClicksChart } from "./clicks-chart";

import { auth } from "@/auth";
import { AnalyticsRangePicker } from "@/components/analytics-range-picker";
import { PageHeader } from "@/components/page-header";
import { BarRow } from "@/components/ui/bar-row";
import { buttonVariants } from "@/components/ui/button";
import Icon from "@/components/ui/icon";
import { SectionCard } from "@/components/ui/section-card";
import { StatGroup } from "@/components/ui/stat-group";
import { dayKey, dayKeys, groupSources, resolveRange } from "@/lib/analytics";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

const SOURCES_SHOWN = 6;

function EmptyNote({ children }: { children: React.ReactNode }) {
  return <p className="py-6 text-center text-body text-muted-foreground">{children}</p>;
}

export default async function AnalyticsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");
  const userId = session.user.id;

  const { from, to } = await searchParams;
  const { since, until, days } = resolveRange(from, to);

  const viewWhere = { userId, createdAt: { gte: since, lte: until } };
  const [links, daily, totalViews, deviceRows, referrerRows] = await Promise.all([
    db.link.findMany({
      where: { userId },
      orderBy: { clicks: "desc" },
      select: { id: true, type: true, title: true, clicks: true, isActive: true },
    }),
    db.$queryRaw<{ day: Date; count: number }[]>`
      SELECT date_trunc('day', ce.created_at) AS day, count(*)::int AS count
      FROM click_events ce
      JOIN links l ON l.id = ce.link_id
      WHERE l.user_id = ${userId} AND ce.created_at >= ${since} AND ce.created_at <= ${until}
      GROUP BY day
      ORDER BY day
    `,
    db.profileView.count({ where: viewWhere }),
    db.profileView.groupBy({ by: ["device"], where: viewWhere, _count: { _all: true } }),
    db.profileView.groupBy({ by: ["referrer"], where: viewWhere, _count: { _all: true } }),
  ]);

  const totalClicks = links.reduce((sum, l) => sum + l.clicks, 0);
  const windowClicks = daily.reduce((sum, r) => sum + r.count, 0);

  // A continuous day-by-day series across the window, filling gaps with 0.
  const counts = new Map(daily.map((r) => [dayKey(new Date(r.day)), r.count]));
  const series = dayKeys(since, days).map((day) => ({ day, count: counts.get(day) ?? 0 }));
  // Headers and embeds can't be clicked.
  const clickable = links.filter((l) => l.type === "LINK");
  const maxLinkClicks = Math.max(1, ...clickable.map((l) => l.clicks));

  // Device split — always show all three buckets, ordered consistently.
  const deviceCount = (d: string) => deviceRows.find((r) => r.device === d)?._count._all ?? 0;
  const devices = (
    [
      { key: "mobile", label: "Mobile", icon: "smartphone" as const },
      { key: "desktop", label: "Desktop", icon: "monitor" as const },
      { key: "tablet", label: "Tablet", icon: "tablet" as const },
    ] as const
  ).map((d) => ({ ...d, count: deviceCount(d.key) }));

  // Group before cutting the list, or a platform's smaller hosts would be dropped from its total.
  const sources = groupSources(
    referrerRows.map((r) => ({ referrer: r.referrer, count: r._count._all })),
  ).slice(0, SOURCES_SHOWN);
  const maxSource = Math.max(1, ...sources.map((s) => s.count));

  const stats = [
    { label: "Views in period", value: totalViews, icon: "eye" as const },
    { label: "Clicks in period", value: windowClicks, icon: "mouse-pointer-click" as const },
    { label: "Total clicks", value: totalClicks, icon: "mouse-pointer-click" as const },
    {
      label: "Total links",
      value: links.filter((l) => l.type !== "HEADER").length,
      icon: "link" as const,
    },
  ];

  const range = { from: dayKey(since), to: dayKey(until) };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Analytics"
        description="Counted without cookies, IP addresses, or visitor profiles."
        actions={
          <>
            <AnalyticsRangePicker {...range} />
            <a
              href={`/dashboard/analytics/export?from=${range.from}&to=${range.to}`}
              className={cn(buttonVariants({ variant: "outline" }))}
            >
              <Icon name="download" />
              Export CSV
            </a>
          </>
        }
      />

      <StatGroup stats={stats} />

      <SectionCard title="Clicks per day">
        {windowClicks === 0 ? (
          <EmptyNote>No clicks in this period yet.</EmptyNote>
        ) : (
          <ClicksChart data={series} />
        )}
      </SectionCard>

      <div className="grid items-start gap-6 lg:grid-cols-2 xl:grid-cols-3">
        <SectionCard title="Top sources" description="Where visitors came from.">
          {sources.length === 0 ? (
            <EmptyNote>No views in this period yet.</EmptyNote>
          ) : (
            <ul className="flex flex-col gap-4">
              {sources.map((s) => (
                <BarRow key={s.label} label={s.label} value={s.count} share={s.count / maxSource} />
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard title="Devices" description="Share of views.">
          {totalViews === 0 ? (
            <EmptyNote>No views in this period yet.</EmptyNote>
          ) : (
            <ul className="flex flex-col gap-4">
              {devices.map((d) => (
                <BarRow
                  key={d.key}
                  label={d.label}
                  icon={d.icon}
                  value={`${Math.round((d.count / totalViews) * 100)}%`}
                  share={d.count / totalViews}
                />
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Clicks per link"
          description="All time."
          className="lg:max-xl:col-span-2"
        >
          {clickable.length === 0 ? (
            <EmptyNote>No links yet.</EmptyNote>
          ) : (
            <ul className="flex flex-col gap-4">
              {clickable.map((link) => (
                <BarRow
                  key={link.id}
                  label={link.isActive ? link.title : `${link.title} (inactive)`}
                  value={link.clicks}
                  share={link.clicks / maxLinkClicks}
                  muted={!link.isActive}
                />
              ))}
            </ul>
          )}
        </SectionCard>
      </div>
    </div>
  );
}
