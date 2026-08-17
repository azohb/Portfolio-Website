"use client";

import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";

import { sections } from "@/lib/content";

/**
 * Fixed left rail of 01–04 anchors, >=1240px only. Unlike the section reveals
 * this must re-fire on scroll-up, so it tracks scroll continuously rather than
 * using a once-only viewport trigger. Visibility is a CSS media query so there
 * is no wide/narrow state to mismatch during hydration.
 */
export function SectionRail() {
  const { scrollY } = useScroll();
  const [active, setActive] = useState(sections[0].id);

  useMotionValueEvent(scrollY, "change", () => {
    const line = window.innerHeight * 0.4;
    let current = sections[0].id;

    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (el && el.getBoundingClientRect().top <= line) current = section.id;
    }

    if (current !== active) setActive(current);
  });

  return (
    <nav
      aria-label="Progress"
      className="fixed top-1/2 left-[clamp(20px,3.2vw,46px)] z-40 hidden -translate-y-1/2 flex-col gap-[22px] min-[1240px]:flex"
    >
      {sections.map((section) => {
        const isActive = section.id === active;
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={isActive ? "true" : undefined}
            className={`flex items-center gap-[10px] font-mono text-[11px] tracking-[0.1em] tabular-nums transition-colors duration-300 ${
              isActive ? "text-accent" : "text-secondary hover:text-text"
            }`}
          >
            <span
              aria-hidden="true"
              className={`block h-px bg-current transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isActive ? "w-7" : "w-3"
              }`}
            />
            {section.index}
          </a>
        );
      })}
    </nav>
  );
}
