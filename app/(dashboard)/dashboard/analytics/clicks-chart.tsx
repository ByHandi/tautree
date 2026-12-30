"use client";

import { useState } from "react";

import { axisSteps, labelPositions } from "@/lib/analytics";
import { cn } from "@/lib/utils";

type Day = { day: string; count: number };

/** Bars touch once a period is so long that the gaps would be thinner than a pixel. */
const MAX_DAYS_WITH_GAPS = 100;
const MAX_DATE_LABELS = 7;

/** Days are UTC days, so they're formatted in UTC too. */
function formatDay(day: string, options: Intl.DateTimeFormatOptions) {
  return new Date(day).toLocaleDateString("en-US", { timeZone: "UTC", ...options });
}

function formatClicks(count: number) {
  return `${count.toLocaleString("en-US")} ${count === 1 ? "click" : "clicks"}`;
}

/** Where the keyboard moves to from the current day, or null for keys the chart doesn't use. */
function nextIndex(key: string, index: number, last: number): number | null {
  switch (key) {
    case "ArrowLeft":
    case "ArrowDown":
      return Math.max(0, index - 1);
    case "ArrowRight":
    case "ArrowUp":
      return Math.min(last, index + 1);
    case "PageDown":
      return Math.max(0, index - 7);
    case "PageUp":
      return Math.min(last, index + 7);
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return null;
  }
}

function DateLabels({ data }: { data: Day[] }) {
  const positions = labelPositions(data.length, MAX_DATE_LABELS);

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

/** Center something on a bar, sliding it inward near the edges so it never sticks out. */
function placeAt(index: number, length: number): React.CSSProperties {
  const center = ((index + 0.5) / length) * 100;
  return { left: `${center}%`, transform: `translateX(-${center}%)` };
}

/**
 * Clicks per day as bars. Pointing at, tapping, or moving to a day with the arrow keys shows its
 * count. Screen readers get the values as a table, and hear the day they move to.
 */
export function ClicksChart({ data }: { data: Day[] }) {
  const [active, setActive] = useState<number | null>(null);

  const last = data.length - 1;
  const steps = axisSteps(Math.max(...data.map((d) => d.count)));
  const top = steps[steps.length - 1];
  const spansYears = data[0].day.slice(0, 4) !== data[last].day.slice(0, 4);
  const describe = ({ day, count }: Day) => ({
    clicks: formatClicks(count),
    date: formatDay(day, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: spansYears ? "numeric" : undefined,
    }),
  });

  // Data for another period can arrive while a later day is still selected.
  const selected = active === null ? null : Math.min(active, last);
  const tooltip = selected === null ? null : describe(data[selected]);
  const current = describe(data[selected ?? last]);

  function pointAt(event: React.PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * data.length);
    setActive(Math.min(last, Math.max(0, index)));
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") return setActive(null);
    const next = nextIndex(event.key, selected ?? last, last);
    if (next === null) return;
    event.preventDefault();
    setActive(next);
  }

  return (
    <div className="relative grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-2 pt-2">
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

      <div
        role="slider"
        tabIndex={0}
        aria-label="Clicks per day"
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={data.length}
        aria-valuenow={(selected ?? last) + 1}
        aria-valuetext={`${current.date}: ${current.clicks}`}
        className="relative h-50 touch-pan-y rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
        onPointerMove={pointAt}
        onPointerDown={pointAt}
        // A finger always "leaves" when lifted; keep the tooltip then, until the next tap.
        onPointerLeave={(event) => event.pointerType === "mouse" && setActive(null)}
        onFocus={() => setActive((index) => index ?? last)}
        onBlur={() => setActive(null)}
        onKeyDown={handleKeyDown}
      >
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

        {selected !== null && tooltip && (
          <div
            className="pointer-events-none absolute z-10 rounded-md bg-foreground px-2.5 py-1.5 text-small whitespace-nowrap text-background"
            style={{
              ...placeAt(selected, data.length),
              bottom: `calc(${(data[selected].count / top) * 100}% + 0.5rem)`,
            }}
            aria-hidden
          >
            <p className="font-medium">{tooltip.clicks}</p>
            <p>{tooltip.date}</p>
          </div>
        )}
      </div>

      <div className="col-start-2">
        <DateLabels data={data} />
      </div>

      {/* On a wrapper, because browsers ignore a small width on the table itself. */}
      <div className="sr-only">
        <table>
          <caption>Clicks per day</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Clicks</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.day}>
                <th scope="row">{describe(d).date}</th>
                <td>{d.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
