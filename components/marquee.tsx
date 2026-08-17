"use client";

import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { useRef } from "react";

/** Keeps a value looping inside [min, max). */
function wrap(min: number, max: number, value: number) {
  const range = max - min;
  return ((((value - min) % range) + range) % range) + min;
}

/**
 * Infinite ticker whose speed and direction follow scroll velocity — scroll down
 * and it races along, scroll up and it reverses. Hovering slows it to a crawl so
 * the text is actually readable. The visible strip is decorative; the real list
 * is exposed to assistive tech separately.
 */
export function Marquee({
  items,
  label,
  baseVelocity = 2.2,
}: {
  items: readonly string[];
  label: string;
  baseVelocity?: number;
}) {
  const reduced = useReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smooth = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const direction = useRef(1);
  const hovering = useRef(false);
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    if (reduced) return;
    let moveBy = direction.current * baseVelocity * (delta / 1000);

    const velocity = factor.get();
    if (velocity < 0) direction.current = -1;
    else if (velocity > 0) direction.current = 1;

    moveBy += direction.current * moveBy * Math.abs(velocity);
    baseX.set(baseX.get() + (hovering.current ? moveBy * 0.15 : moveBy));
  });

  return (
    <section aria-label={label} className="border-t border-border py-[18px]">
      <ul className="sr-only">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <div
        aria-hidden="true"
        onPointerEnter={() => {
          hovering.current = true;
        }}
        onPointerLeave={() => {
          hovering.current = false;
        }}
        className="overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_9%,#000_91%,transparent)]"
      >
        <motion.div className="flex w-max whitespace-nowrap" style={{ x }}>
          {[0, 1].map((copy) => (
            <span key={copy} className="flex shrink-0">
              {items.map((item) => (
                <span
                  key={`${copy}-${item}`}
                  className="flex shrink-0 items-center font-mono text-[13px] tracking-[0.02em] text-secondary"
                >
                  <span className="px-[18px]">{item}</span>
                  <span className="size-1 rounded-full bg-accent/50" />
                </span>
              ))}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
