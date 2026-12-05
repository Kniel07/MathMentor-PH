"use client";

import { useState } from "react";

/**
 * Single-series bar chart of study minutes per day (last 14 days).
 * One hue (primary), thin bars with rounded data-ends anchored to the
 * baseline, per-bar hover tooltip, and a data table view (the accessible
 * path for keyboard and screen-reader users).
 */
export function ActivityChart({ data }: { data: { day: string; minutes: number; answers: number }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(10, ...data.map((d) => d.minutes));
  const fmt = (day: string) =>
    new Intl.DateTimeFormat("en-PH", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

  return (
    <div>
      <div className="relative">
        {data.every((d) => d.minutes === 0) && (
          <p className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
            No study time recorded in the last 14 days.
          </p>
        )}
        <div className="flex h-40 items-end gap-[2px] border-b border-border" aria-hidden>
          {data.map((d, i) => (
            <div
              key={d.day}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              className="group flex h-full flex-1 items-end justify-center"
            >
              <span
                className="block w-full max-w-6 rounded-t-[4px] bg-primary transition-opacity group-hover:opacity-80"
                style={{ height: d.minutes > 0 ? `${Math.max(3, (d.minutes / max) * 100)}%` : "0" }}
              />
            </div>
          ))}
        </div>
        {active !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg border bg-card px-3 py-2 text-xs shadow-md"
            style={{ left: `${((active + 0.5) / data.length) * 100}%` }}
          >
            <p className="font-medium">{fmt(data[active].day)}</p>
            <p className="text-muted-foreground">{data[active].minutes} min studied</p>
            <p className="text-muted-foreground">{data[active].answers} questions answered</p>
          </div>
        )}
      </div>
      <div className="mt-1 flex justify-between text-xs text-muted-foreground" aria-hidden>
        <span>{fmt(data[0].day)}</span>
        <span>Today</span>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-muted-foreground hover:text-foreground">Show as table</summary>
        <table className="mt-2 w-full text-left text-sm">
          <caption className="sr-only">Study minutes and questions answered per day, last 14 days</caption>
          <thead>
            <tr className="border-b text-muted-foreground">
              <th className="py-1 font-medium">Date</th>
              <th className="py-1 text-right font-medium">Minutes</th>
              <th className="py-1 text-right font-medium">Questions</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.day} className="border-b last:border-0">
                <td className="py-1">{fmt(d.day)}</td>
                <td className="py-1 text-right tabular-nums">{d.minutes}</td>
                <td className="py-1 text-right tabular-nums">{d.answers}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  );
}
