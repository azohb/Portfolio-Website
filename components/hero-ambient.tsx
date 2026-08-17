"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

import { GRID_SPRING } from "@/lib/motion";

/** How far the dot grid drifts, in px, at the edges of the hero. */
const GRID_RANGE = 10;

/**
 * The decorative hero backdrop: a dot grid that drifts against the pointer.
 * Pointer position feeds two motion values; Framer's springs do the smoothing,
 * so there is no rAF loop or lerp here.
 */
export function HeroAmbient() {
  const reduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  // Pointer offset from the hero centre, normalised to the drift range.
  const driftX = useMotionValue(0);
  const driftY = useMotionValue(0);

  const gridX = useSpring(driftX, GRID_SPRING);
  const gridY = useSpring(driftY, GRID_SPRING);

  useEffect(() => {
    if (reduced) return;

    const onMove = (event: PointerEvent) => {
      const el = ref.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      driftX.set((0.5 - (event.clientX - rect.left) / rect.width) * 2 * GRID_RANGE);
      driftY.set((0.5 - (event.clientY - rect.top) / rect.height) * 2 * GRID_RANGE);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [driftX, driftY, reduced]);

  /*
   * The grid's neutral drift is zero and the listener above bails out, so under
   * reduced motion this same tree simply holds still. Returning null instead
   * would hand the server one shape and the client another.
   */
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      <motion.div
        data-grid
        className="absolute inset-[-90px] z-0 bg-[radial-gradient(circle_at_center,rgba(232,237,234,0.08)_1px,transparent_1.2px)] bg-[size:26px_26px] [mask-image:radial-gradient(100%_78%_at_12%_26%,#000_0%,rgba(0,0,0,0.3)_50%,transparent_76%)]"
        style={{ x: gridX, y: gridY }}
      />
    </div>
  );
}
