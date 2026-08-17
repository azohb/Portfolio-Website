"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useEffect, useState } from "react";

const RING = 34;
const DOT = 6;

/** Elements that should make the ring react even without an explicit label. */
const INTERACTIVE = "a, button, input, [role='button'], [data-cursor]";

/**
 * Two-part pointer: a dot that tracks tightly and a ring that trails and swells
 * over anything interactive. Any element can set `data-cursor="Label"` to print
 * a caption inside the ring. Fine pointers only — never on touch or reduced motion.
 */
export function Cursor() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [label, setLabel] = useState<string | null>(null);
  const [hot, setHot] = useState(false);
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const ringX = useSpring(x, { stiffness: 340, damping: 30, mass: 0.55 });
  const ringY = useSpring(y, { stiffness: 340, damping: 30, mass: 0.55 });
  const dotX = useSpring(x, { stiffness: 1400, damping: 60, mass: 0.3 });
  const dotY = useSpring(y, { stiffness: 1400, damping: 60, mass: 0.3 });

  useEffect(() => {
    if (reduced) return;
    const mq = window.matchMedia("(pointer: fine)");
    const sync = () => setEnabled(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, [reduced]);

  // Hides the native cursor via a body attribute, so the CSS stays in globals.
  // Deliberately NOT `data-cursor` — that name is the per-element label, and a
  // matching attribute on <body> would make every closest() lookup hit it.
  useEffect(() => {
    if (!enabled) return;
    document.body.dataset.customCursor = "true";
    return () => {
      delete document.body.dataset.customCursor;
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const move = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };

    const over = (event: PointerEvent) => {
      const target = event.target as Element | null;
      const hit = target?.closest?.(INTERACTIVE) as HTMLElement | null;
      setHot(Boolean(hit));
      setLabel(hit?.dataset.cursor ?? null);
    };

    const leave = () => {
      setHot(false);
      setLabel(null);
    };

    const down = () => setPressed(true);
    const up = () => setPressed(false);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    window.addEventListener("pointerdown", down, { passive: true });
    window.addEventListener("pointerup", up, { passive: true });
    document.addEventListener("pointerleave", leave);

    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("pointerup", up);
      document.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;

  const ringScale = label ? 2.5 : hot ? 1.75 : 1;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[100]"
    >
      <motion.div
        data-cursor-ring
        className="absolute top-0 left-0 flex items-center justify-center rounded-full border border-accent"
        style={{
          width: RING,
          height: RING,
          marginLeft: -RING / 2,
          marginTop: -RING / 2,
          x: ringX,
          y: ringY,
        }}
        animate={{
          scale: pressed ? ringScale * 0.82 : ringScale,
          opacity: hot ? 1 : 0.55,
        }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* The fill is its own layer because motion cannot interpolate a
            color-mix() value. Animating opacity over a plain `bg-accent`
            keeps the swappable accent token live. */}
        <motion.span
          className="absolute inset-0 rounded-full bg-accent"
          animate={{ opacity: hot ? 0.12 : 0 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        />
      </motion.div>

      <motion.div
        className="absolute top-0 left-0 rounded-full bg-accent"
        style={{
          width: DOT,
          height: DOT,
          marginLeft: -DOT / 2,
          marginTop: -DOT / 2,
          x: dotX,
          y: dotY,
        }}
        animate={{ scale: label ? 0 : pressed ? 0.6 : 1 }}
        transition={{ duration: 0.2 }}
      />

      <motion.div
        className="absolute top-0 left-0 flex items-center justify-center"
        style={{ x: ringX, y: ringY }}
      >
        <AnimatePresence>
          {label ? (
            <motion.span
              key={label}
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.7 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="-translate-x-1/2 -translate-y-1/2 font-mono text-[9px] font-medium tracking-[0.14em] whitespace-nowrap text-accent uppercase"
            >
              {label}
            </motion.span>
          ) : null}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
