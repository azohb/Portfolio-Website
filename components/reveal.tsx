"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

import {
  revealChild,
  revealChildReduced,
  revealContainer,
  revealContainerReduced,
} from "@/lib/motion";

import { useSoftMotion } from "./fx-provider";

const CONTAINERS = { div: motion.div, ol: motion.ol, ul: motion.ul } as const;
const ITEMS = {
  div: motion.div,
  li: motion.li,
  p: motion.p,
  article: motion.article,
} as const;

/**
 * Fades and lifts its direct children as the group scrolls into view.
 * Fires once — reveals must never replay on scroll-up.
 */
export function Reveal({
  as = "div",
  className,
  children,
}: {
  as?: keyof typeof CONTAINERS;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useSoftMotion();
  const Tag = CONTAINERS[as];

  return (
    <Tag
      className={className}
      variants={reduced ? revealContainerReduced : revealContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08, margin: "0px 0px -5% 0px" }}
    >
      {children}
    </Tag>
  );
}

/** A direct child of `Reveal`. Inherits the parent's stagger. */
export function RevealItem({
  as = "div",
  className,
  children,
}: {
  as?: keyof typeof ITEMS;
  className?: string;
  children: ReactNode;
}) {
  const reduced = useSoftMotion();
  const Tag = ITEMS[as];

  return (
    <Tag
      className={className}
      variants={reduced ? revealChildReduced : revealChild}
    >
      {children}
    </Tag>
  );
}
