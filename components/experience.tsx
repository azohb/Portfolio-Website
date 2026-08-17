import { experience, sections } from "@/lib/content";
import { Reveal, RevealItem } from "./reveal";
import { SectionHeading } from "./section-heading";

const section = sections[1];

export function Experience() {
  return (
    <section
      id={section.id}
      aria-labelledby="experience-heading"
      className="flex flex-wrap gap-x-[clamp(24px,4vw,48px)] gap-y-[clamp(30px,4vw,48px)] border-t border-outline pt-sg"
    >
      <SectionHeading
        section={section}
        caption="Where the work was paid for and what it actually involved."
      />

      <Reveal
        as="ol"
        className="flex min-w-0 flex-[1_1_480px] list-none flex-col"
      >
        {experience.map((row, i) => (
          <RevealItem
            as="li"
            key={row.id}
            className={`group flex flex-wrap gap-x-6 gap-y-2 border-t border-border py-[clamp(20px,3vw,28px)] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:translate-x-2 focus-within:translate-x-2 motion-reduce:transform-none motion-reduce:transition-none ${
              i === experience.length - 1 ? "border-b" : ""
            }`}
          >
            <div className="flex-none basis-[132px] font-mono text-[12.5px] leading-[1.9] tabular-nums text-secondary transition-colors duration-200 group-hover:text-accent group-focus-within:text-accent">
              {row.dates}
            </div>
            <div className="min-w-0 flex-[1_1_320px]">
              <h3 className="mb-1.5 text-[clamp(19px,2.4vw,23px)] font-semibold tracking-[-0.02em] text-text">
                {row.role}
                {row.org ? (
                  <span className="text-secondary"> · {row.org}</span>
                ) : null}
              </h3>
              <p className="max-w-[54ch] text-[16px] leading-[1.65] text-pretty text-secondary">
                {row.description}
              </p>
            </div>
          </RevealItem>
        ))}
      </Reveal>
    </section>
  );
}
