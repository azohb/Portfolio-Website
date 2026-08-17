"use client";

import { useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#$%&/\\<>[]{}*+=_01";

/**
 * Decodes its text the first time it scrolls into view. The real string is what
 * renders on the server, so search engines and no-JS visitors get plain text —
 * the scramble only ever runs client-side, and never under reduced motion.
 */
export function ScrambleText({
  text,
  speed = 32,
}: {
  text: string;
  speed?: number;
}) {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const started = useRef(false);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (reduced || !inView || started.current) return;
    started.current = true;

    const scramble = (revealed: number) =>
      text
        .split("")
        .map((char, i) =>
          i < revealed || char === " "
            ? char
            : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
        )
        .join("");

    setDisplay(scramble(0));

    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      const revealed = Math.floor(frame / 2);
      if (revealed >= text.length) {
        setDisplay(text);
        window.clearInterval(id);
        return;
      }
      setDisplay(scramble(revealed));
    }, speed);

    return () => window.clearInterval(id);
  }, [inView, reduced, speed, text]);

  return (
    <span ref={ref} aria-hidden="true">
      {display}
    </span>
  );
}
