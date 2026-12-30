import Icon from "@/components/ui/icon";
import { cn } from "@/lib/utils";

/** One line of a ranked list: label, value, and a thin bar. Goes inside a `<ul>`. */
function BarRow({
  label,
  value,
  share,
  icon,
  muted = false,
}: {
  label: string;
  value: string | number;
  /** Bar length, from 0 to 1. */
  share: number;
  icon?: React.ComponentProps<typeof Icon>["name"];
  muted?: boolean;
}) {
  const width = Math.min(1, Math.max(0, share)) * 100;

  return (
    <li data-slot="bar-row" className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span
          className={cn(
            "flex min-w-0 items-center gap-2 text-body",
            muted && "text-muted-foreground",
          )}
        >
          {icon && <Icon name={icon} className="size-4.5 shrink-0 text-muted-foreground" />}
          <span className="truncate">{label}</span>
        </span>
        <span className="shrink-0 text-sm font-medium tabular-nums">
          {typeof value === "number" ? value.toLocaleString("en-US") : value}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
        <div className="h-full rounded-full bg-brand" style={{ width: `${width}%` }} />
      </div>
    </li>
  );
}

export { BarRow };
