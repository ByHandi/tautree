import Icon from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export type Stat = {
  label: string;
  value: number;
  icon: React.ComponentProps<typeof Icon>["name"];
};

/** Headline numbers in one card. Three share a row on every width; four wrap to 2 × 2 on mobile. */
function StatGroup({ stats, className }: { stats: Stat[]; className?: string }) {
  const wraps = stats.length > 3;

  return (
    <dl
      data-slot="stat-group"
      className={cn(
        "grid overflow-hidden rounded-lg border bg-card",
        wraps ? "grid-cols-2 md:grid-cols-4" : "grid-cols-3",
        className,
      )}
    >
      {stats.map((stat) => (
        // The 1px shadows draw the dividers, so they stay right however the grid wraps.
        <div
          key={stat.label}
          className="flex min-w-0 flex-col gap-1 p-4 shadow-[1px_0_0_var(--border),0_1px_0_var(--border)] md:px-5"
        >
          <dt className="flex items-center gap-2 text-small text-muted-foreground">
            <Icon
              name={stat.icon}
              className={cn("size-4.5 shrink-0", !wraps && "max-md:hidden")}
              aria-hidden
            />
            <span className="truncate">{stat.label}</span>
          </dt>
          <dd className="truncate text-stat font-semibold">{stat.value.toLocaleString("en-US")}</dd>
        </div>
      ))}
    </dl>
  );
}

export { StatGroup };
