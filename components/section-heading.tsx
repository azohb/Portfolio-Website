import type { Section } from "@/lib/content";
import { ScrambleText } from "./scramble-text";

/**
 * Sticky left-hand column on wide screens; a full-width block that stacks above
 * the content below 900px, where a 140px column left no room for a real heading.
 */
const COLUMN =
  "w-full flex-none self-start min-[900px]:sticky min-[900px]:top-[88px] min-[900px]:w-[clamp(168px,19vw,232px)]";

/**
 * The index number and title that open every section. Large accent numeral so
 * the boundaries are scannable — section indices are solid accent, project
 * indices stay outlined, which keeps the two levels distinct.
 */
export function SectionHeading({
  section,
  caption,
  className = COLUMN,
}: {
  section: Section;
  caption?: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <span
        aria-hidden="true"
        className="block font-mono text-[clamp(30px,3.6vw,42px)] font-medium leading-none tabular-nums text-accent"
      >
        {section.index}
      </span>
      <h2
        id={`${section.id}-heading`}
        aria-label={section.label}
        className="mt-[14px] text-[clamp(23px,2.7vw,29px)] font-semibold leading-[1.12] tracking-[-0.03em] text-text"
      >
        <ScrambleText text={section.label} />
      </h2>
      {caption ? (
        <p className="mt-3 max-w-[38ch] font-mono text-[11.5px] leading-[1.7] text-secondary">
          {caption}
        </p>
      ) : null}
    </div>
  );
}
