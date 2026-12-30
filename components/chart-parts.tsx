import { labelPositions } from "@/lib/analytics";
import { cn } from "@/lib/utils";

/*
 * The drawing of the clicks chart: no state and no client code, so the landing page can show it too.
 * All of it is hidden from screen readers; the chart around it says what it shows.
 */

export type Day = { day: string; count: number };

/** Bars touch once a period is so long that the gaps would be thinner than a pixel. */
const MAX_DAYS_WITH_GAPS = 100;
const MAX_DATE_LABELS = 7;

/** Days are UTC days, so they're formatted in UTC too. */
export function formatDay(day: string, options: Intl.DateTimeFormatOptions) {
  return new Date(day).toLocaleDateString("en-US", { timeZone: "UTC", ...options });
}

/** Center something on a bar, sliding it inward near the edges so it never sticks out. */
export function placeAt(index: number, length: number): React.CSSProperties {
  const center = ((index + 0.5) / length) * 100;
  return { left: `${center}%`, transform: `translateX(-${center}%)` };
}

export function DateLabels({ data, max = MAX_DATE_LABELS }: { data: Day[]; max?: number }) {
  const positions = labelPositions(data.length, max);

  return (
    <div className="relative h-4 text-xs text-muted-foreground" aria-hidden>
      {positions.map((index, i) => (
        <span
          key={index}
          className={cn(
            "absolute whitespace-nowrap",
            // Every other label on phones, where seven don't fit.
            positions.length > 4 && i % 2 === 1 && "max-md:hidden",
          )}
          style={placeAt(index, data.length)}
        >
          {formatDay(data[index].day, { month: "short", day: "numeric" })}
        </span>
      ))}
    </div>
  );
}

/** The numbers next to the gridlines. */
export function ChartScale({ steps }: { steps: number[] }) {
  return (
    <div
      className="flex h-50 flex-col-reverse justify-between text-right text-xs leading-none text-muted-foreground tabular-nums"
      aria-hidden
    >
      {steps.map((step) => (
        // No height of its own, so each number is centered on its gridline.
        <span key={step} className="flex h-0 items-center justify-end">
          {step.toLocaleString("en-US")}
        </span>
      ))}
    </div>
  );
}

/** Gridlines with one bar per day. The last step is the full height. */
export function ChartBars({
  data,
  steps,
  selected = null,
}: {
  data: Day[];
  steps: number[];
  selected?: number | null;
}) {
  const top = steps[steps.length - 1];

  return (
    <>
      <div className="absolute inset-0 flex flex-col justify-between" aria-hidden>
        {steps.map((step) => (
          <span key={step} className="h-px bg-border last:bg-input" />
        ))}
      </div>

      <div className="absolute inset-0 flex items-end" aria-hidden>
        {data.map((d, index) => (
          <span
            key={d.day}
            className={cn(
              "flex h-full flex-1 items-end justify-center",
              index === selected && "bg-foreground/8",
            )}
          >
            <span
              className={cn(
                "bg-brand",
                data.length > MAX_DAYS_WITH_GAPS ? "w-full" : "w-2/3 rounded-t-[3px]",
              )}
              style={{ height: `${(d.count / top) * 100}%`, minHeight: d.count > 0 ? 2 : 0 }}
            />
          </span>
        ))}
      </div>
    </>
  );
}
