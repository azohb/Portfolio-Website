"use client";

import { useEffect, useState } from "react";

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/**
 * Live UK clock. Renders a stable placeholder on the server and fills in
 * after mount, otherwise the markup would never match on hydration.
 */
export function LocalClock() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div
      className="font-mono text-[13px] tabular-nums text-text"
      suppressHydrationWarning
    >
      UK {time ?? "--:--:--"}
    </div>
  );
}
