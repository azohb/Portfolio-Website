"use client";

import { useEffect, useRef } from "react";

import { profile } from "@/lib/content";
import { useFx } from "./fx-provider";

const KONAMI = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
];

/** Konami code, a devtools greeting, and a nudge in the tab title. No UI. */
export function EasterEggs() {
  const { burst, toast } = useFx();
  const progress = useRef(0);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === KONAMI[progress.current]) {
        progress.current += 1;
      } else {
        progress.current = key === KONAMI[0] ? 1 : 0;
      }

      if (progress.current !== KONAMI.length) return;
      progress.current = 0;

      toast("↑↑↓↓←→←→BA · you found it");
      const w = window.innerWidth;
      const h = window.innerHeight;
      burst(w * 0.5, h * 0.45);
      window.setTimeout(() => burst(w * 0.2, h * 0.55), 160);
      window.setTimeout(() => burst(w * 0.8, h * 0.55), 320);
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [burst, toast]);

  useEffect(() => {
    console.log(
      `%c${profile.name}%c · software engineer`,
      "color:#4ade80;font-weight:600;font-size:13px",
      "color:#8a9691;font-size:13px",
    );
    console.log(
      "%cSince you're in here: ⌘K / Ctrl+K opens the command palette, and there's a Konami code.",
      "color:#8a9691",
    );
    console.log(`%cHiring? ${profile.linkedinUrl}`, "color:#e8edea");
  }, []);

  useEffect(() => {
    const original = document.title;
    const onVisibility = () => {
      document.title = document.hidden ? "← still here when you are" : original;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      document.title = original;
    };
  }, []);

  return null;
}
