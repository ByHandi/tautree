"use client";

import { useRouter } from "next/navigation";

import { format, parseISO } from "date-fns";
import type { DateRange } from "react-day-picker";

import { DateRangePicker } from "@/components/ui/date-range-picker";

/**
 * Drives the analytics window via the URL (`?from=&to=`). The server component
 * reads those params, so picking a range just navigates — no client data fetch.
 */
export function AnalyticsRangePicker({ from, to }: { from: string; to: string }) {
  const router = useRouter();
  // `parseISO` reads a plain date as a day in the visitor's time zone, which is what the calendar
  // shows; `new Date` would read it as UTC and could land on the day before.
  const value: DateRange = { from: parseISO(from), to: parseISO(to) };

  function onValueChange(range: DateRange | undefined) {
    if (!range?.from || !range?.to) return;
    const params = new URLSearchParams({
      from: format(range.from, "yyyy-MM-dd"),
      to: format(range.to, "yyyy-MM-dd"),
    });
    router.push(`/dashboard/analytics?${params.toString()}`);
  }

  return (
    <DateRangePicker
      popoverAlign="end"
      dateFormat="MMM d, y"
      className="md:max-w-xs"
      value={value}
      onValueChange={onValueChange}
      numberOfMonths={2}
    />
  );
}
