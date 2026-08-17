import type { Variants } from "motion/react";

/**
 * The one easing curve used across the whole site: cubic-bezier(0.16, 1, 0.3, 1).
 * Import this rather than retyping the tuple.
 */
export const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/* ---------------------------------------------------------------------------
   Section reveal
   Parent staggers its direct children; children fade and lift. Reduced-motion
   counterparts drop the transform and keep the fade.
   --------------------------------------------------------------------------- */

export const revealContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

export const revealChild: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } },
};

export const revealContainerReduced: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};

export const revealChildReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.3 } },
};

/* ---------------------------------------------------------------------------
   Hero intro
   Display lines rise out of an overflow mask; body and chips fade up after.
   --------------------------------------------------------------------------- */

export const heroLineContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.095 } },
};

export const heroLine: Variants = {
  hidden: { y: "108%" },
  visible: { y: "0%", transition: { duration: 0.76, ease: EASE } },
};

export const heroLineReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.45 } },
};

export const heroBodyContainer: Variants = {
  hidden: {},
  visible: { transition: { delayChildren: 0.3, staggerChildren: 0.09 } },
};

export const heroBody: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.62, ease: EASE } },
};

export const heroBodyReduced: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.45 } },
};

/* ---------------------------------------------------------------------------
   Technical note disclosure
   The one place a height animation is allowed.
   --------------------------------------------------------------------------- */

export const disclosure: Variants = {
  collapsed: { height: 0, opacity: 0 },
  open: { height: "auto", opacity: 1 },
};

export const DISCLOSURE_TRANSITION = {
  height: { duration: 0.42, ease: EASE },
  opacity: { duration: 0.3 },
} as const;

/* ---------------------------------------------------------------------------
   Spring presets for pointer-driven motion.
   --------------------------------------------------------------------------- */

/** Dot grid — drifts behind the pointer, but not so slowly it reads as static. */
export const GRID_SPRING = { stiffness: 70, damping: 30 } as const;

/** Magnetic chips — snappier, springs back to rest. */
export const MAGNET_SPRING = { stiffness: 260, damping: 20 } as const;
