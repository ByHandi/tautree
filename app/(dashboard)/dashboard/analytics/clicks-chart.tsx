"use client";

import { useState } from "react";

import {
  ChartBars,
  ChartScale,
  DateLabels,
  type Day,
  formatDay,
  placeAt,
} from "@/components/chart-parts";
import { axisSteps } from "@/lib/analytics";
import { formatCount } from "@/lib/format";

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
    clicks: formatCount(count, "click"),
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
      <ChartScale steps={steps} />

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
        <ChartBars data={data} steps={steps} selected={selected} />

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
