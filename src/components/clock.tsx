"use client";

import { useFormatter, useNow } from "next-intl";

/** Large wall clock; re-renders every 10 seconds, which is enough for minutes. */
export function Clock() {
  const now = useNow({ updateInterval: 10_000 });
  const format = useFormatter();
  return (
    <div>
      <p className="text-6xl font-semibold tabular-nums tracking-tight sm:text-7xl" suppressHydrationWarning>
        {format.dateTime(now, { hour: "2-digit", minute: "2-digit" })}
      </p>
      <p className="mt-1 text-lg text-muted capitalize" suppressHydrationWarning>
        {format.dateTime(now, { weekday: "long", day: "numeric", month: "long" })}
      </p>
    </div>
  );
}
