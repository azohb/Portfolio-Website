"use client";

import { useSyncExternalStore } from "react";

import { PALETTE_EVENT } from "./command-palette";

/** Platform never changes, so there is nothing to subscribe to. */
const noSubscribe = () => () => {};

/** Header affordance so the palette is discoverable without knowing the shortcut. */
export function PaletteTrigger() {
  // Read after hydration: the server has no idea which platform is asking.
  const isApple = useSyncExternalStore(
    noSubscribe,
    () => /Mac|iPhone|iPad/.test(navigator.userAgent),
    () => true,
  );

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(PALETTE_EVENT))}
      data-cursor="Open"
      aria-label="Open command palette"
      aria-keyshortcuts="Meta+K Control+K"
      className="hidden items-center gap-[6px] border border-border px-[9px] py-[5px] font-mono text-[11px] text-secondary transition-colors duration-200 hover:border-accent/45 hover:text-accent sm:flex"
    >
      <span aria-hidden="true">{isApple ? "⌘" : "Ctrl "}K</span>
    </button>
  );
}
