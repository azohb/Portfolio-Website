"use client";

import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { ProjectMedia } from "@/lib/content";
import { EASE } from "@/lib/motion";

const COVER_SIZES = "(max-width: 900px) 92vw, 620px";

function posterOf(item: ProjectMedia) {
  return item.kind === "video" ? item.poster : item.src;
}

/**
 * Card cover for a project's screenshots, and the gallery modal behind it.
 * Only rendered when the project actually has media — the empty-state frame
 * stays in the server-rendered card so it costs no JavaScript.
 */
export function ProjectGallery({
  title,
  media,
}: {
  title: string;
  media: readonly ProjectMedia[];
}) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const restoreTo = useRef<HTMLElement | null>(null);

  const isOpen = index !== null;
  const cover = media[0];
  const current = index === null ? null : media[index];

  // Lock the page behind the overlay, take focus, and hand it back on close.
  useEffect(() => {
    if (!isOpen) return;
    restoreTo.current = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.body.style.overflow = overflow;
      restoreTo.current?.focus?.();
    };
  }, [isOpen]);

  const step = (delta: number) =>
    setIndex((i) =>
      i === null ? i : (i + delta + media.length) % media.length,
    );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      setIndex(null);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      step(1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      step(-1);
    }
  };

  return (
    <>
      <button
        type="button"
        data-cursor="View"
        onClick={() => setIndex(0)}
        aria-haspopup="dialog"
        aria-label={`${title}: open gallery, ${media.length} ${
          media.length === 1 ? "item" : "items"
        }`}
        className="group/cover relative mb-[26px] block w-full overflow-hidden border border-border transition-colors duration-200 hover:border-accent/45"
      >
        <span className="relative block aspect-[16/10] overflow-hidden bg-surface">
          <Image
            src={posterOf(cover)}
            alt=""
            fill
            sizes={COVER_SIZES}
            className="object-cover object-top transition-transform duration-[520ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cover:scale-[1.035] motion-reduce:transform-none motion-reduce:transition-none"
          />
        </span>
        <span className="flex items-center justify-between gap-3 border-t border-border px-3 py-[9px] font-mono text-[11px] tracking-[0.06em] text-secondary">
          <span className="tabular-nums">
            {media.length} {media.length === 1 ? "ITEM" : "ITEMS"}
          </span>
          <span className="text-accent">VIEW ↗</span>
        </span>
      </button>

      <AnimatePresence>
        {current ? (
          <motion.div
            className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <button
              type="button"
              aria-label={`Close ${title} gallery`}
              tabIndex={-1}
              onClick={() => setIndex(null)}
              className="absolute inset-0 cursor-default bg-bg/85 backdrop-blur-[3px]"
            />

            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${title} gallery`}
              tabIndex={-1}
              onKeyDown={onKeyDown}
              initial={{ opacity: 0, y: 10, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.99 }}
              transition={{ duration: 0.24, ease: EASE }}
              className="relative flex max-h-[92vh] w-full max-w-[1060px] flex-col border border-outline bg-surface outline-none"
            >
              <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-[11px]">
                <h2 className="truncate text-[15px] font-semibold tracking-[-0.01em] text-text">
                  {title}
                </h2>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="font-mono text-[11px] tabular-nums text-secondary">
                    {(index ?? 0) + 1} / {media.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIndex(null)}
                    className="border border-border px-[7px] py-[3px] font-mono text-[10px] text-secondary transition-colors duration-150 hover:border-outline hover:text-text"
                  >
                    ESC
                  </button>
                </div>
              </div>

              <div className="relative flex min-h-0 flex-1 items-center justify-center bg-bg p-3">
                {current.kind === "video" ? (
                  <video
                    key={current.src}
                    src={current.src}
                    poster={current.poster}
                    controls
                    playsInline
                    aria-label={current.alt}
                    className="max-h-[74vh] w-auto max-w-full"
                  />
                ) : (
                  <Image
                    key={current.src}
                    src={current.src}
                    alt={current.alt}
                    width={current.width}
                    height={current.height}
                    className="max-h-[74vh] w-auto max-w-full object-contain"
                  />
                )}

                {media.length > 1 ? (
                  <>
                    <button
                      type="button"
                      aria-label="Previous item"
                      onClick={() => step(-1)}
                      className="absolute left-3 border border-border bg-bg/80 px-[10px] py-2 font-mono text-[13px] text-secondary transition-colors duration-150 hover:border-accent/45 hover:text-accent"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      aria-label="Next item"
                      onClick={() => step(1)}
                      className="absolute right-3 border border-border bg-bg/80 px-[10px] py-2 font-mono text-[13px] text-secondary transition-colors duration-150 hover:border-accent/45 hover:text-accent"
                    >
                      →
                    </button>
                  </>
                ) : null}
              </div>

              {media.length > 1 ? (
                <div className="flex gap-2 overflow-x-auto border-t border-border p-3">
                  {media.map((item, i) => (
                    <button
                      key={item.src}
                      type="button"
                      onClick={() => setIndex(i)}
                      aria-label={`Show item ${i + 1}`}
                      aria-current={i === index}
                      className={`relative h-[54px] w-[86px] shrink-0 overflow-hidden border transition-colors duration-150 ${
                        i === index
                          ? "border-accent"
                          : "border-border opacity-60 hover:opacity-100"
                      }`}
                    >
                      <Image
                        src={posterOf(item)}
                        alt=""
                        fill
                        sizes="86px"
                        className="object-cover"
                      />
                      {item.kind === "video" ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 flex items-center justify-center bg-bg/40 font-mono text-[11px] text-text"
                        >
                          ▶
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              ) : null}
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
