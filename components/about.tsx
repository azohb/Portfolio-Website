import { profile, sections } from "@/lib/content";
import { Reveal, RevealItem } from "./reveal";
import { SectionHeading } from "./section-heading";

const section = sections[2];

export function About() {
  return (
    <section
      id={section.id}
      aria-labelledby="about-heading"
      className="flex flex-wrap gap-x-[clamp(24px,4vw,48px)] gap-y-[clamp(30px,4vw,48px)] border-t border-outline pt-sg"
    >
      <SectionHeading section={section} />

      <Reveal className="min-w-0 flex-[1_1_480px]">
        <RevealItem
          as="p"
          className="max-w-[26ch] text-[clamp(20px,2.9vw,30px)] leading-[1.45] tracking-[-0.02em] text-pretty text-text"
        >
          {profile.aboutLede}
        </RevealItem>
        <RevealItem
          as="p"
          className="mt-6 max-w-[56ch] text-[17px] leading-[1.7] text-pretty text-secondary"
        >
          {profile.aboutBody}
        </RevealItem>
      </Reveal>
    </section>
  );
}
