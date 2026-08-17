"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

import {
  heroBody,
  heroBodyContainer,
  heroBodyReduced,
  heroLine,
  heroLineContainer,
  heroLineReduced,
} from "@/lib/motion";

import { useSoftMotion } from "./fx-provider";

/**
 * The masked display lines. Each line rises out of its own overflow mask on
 * mount; reduced motion swaps to a plain fade.
 */
export function HeroLines({
  lines,
  lineClassNames,
}: {
  lines: readonly string[];
  lineClassNames: readonly string[];
}) {
  const reduced = useSoftMotion();

  return (
    <motion.span
      className="block"
      variants={heroLineContainer}
      initial="hidden"
      animate="visible"
    >
      {lines.map((line, i) => (
        <span
          key={line}
          className="mb-[-0.09em] block overflow-hidden pb-[0.09em]"
        >
          <motion.span
            className={`block ${lineClassNames[i] ?? ""}`}
            variants={reduced ? heroLineReduced : heroLine}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
}

/** Staggered fade-up group for the hero sentence, chips and status strip. */
export function HeroFade({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      variants={heroBodyContainer}
      initial="hidden"
      animate="visible"
    >
      {children}
    </motion.div>
  );
}

/** A direct child of `HeroFade`. */
export function HeroFadeItem({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const reduced = useSoftMotion();

  return (
    <motion.div
      className={className}
      variants={reduced ? heroBodyReduced : heroBody}
    >
      {children}
    </motion.div>
  );
}
