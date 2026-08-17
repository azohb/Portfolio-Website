"use client";

import { useId, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { DISCLOSURE_TRANSITION, disclosure } from "@/lib/motion";

/**
 * Collapsible project write-up: what it was, then how it was built. Open by
 * default; the `+` rotates to `×`. This is the one place a height animation is
 * permitted.
 */
export function ProjectDetail({
  paragraphs,
  muted = false,
}: {
  paragraphs: readonly string[];
  muted?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const reduced = useReducedMotion();
  const id = useId();

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={id}
        className="mb-[14px] inline-flex cursor-pointer items-center gap-[9px] font-mono text-[10.5px] uppercase tracking-[0.18em] text-secondary transition-colors duration-200 hover:text-text"
      >
        <motion.span
          aria-hidden="true"
          className="inline-block text-[14px] leading-none"
          animate={{ rotate: open ? 45 : 0 }}
          transition={
            reduced
              ? { duration: 0 }
              : { duration: 0.34, ease: [0.16, 1, 0.3, 1] }
          }
        >
          +
        </motion.span>
        About this project
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            key="note"
            className="overflow-hidden"
            variants={disclosure}
            initial="collapsed"
            animate="open"
            exit="collapsed"
            transition={reduced ? { duration: 0.15 } : DISCLOSURE_TRANSITION}
          >
            <div className="mb-[22px] max-w-[58ch] space-y-[14px]">
              {paragraphs.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 40)}
                  className={`text-[16.5px] leading-[1.7] text-pretty ${
                    muted ? "text-secondary" : "text-text"
                  }`}
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
