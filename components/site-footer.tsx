import { profile, sections } from "@/lib/content";
import { AccentPicker } from "./accent-picker";
import { MagneticLink } from "./magnetic-link";
import { Reveal, RevealItem } from "./reveal";
import { SectionHeading } from "./section-heading";

const section = sections[3];

const chipClass =
  "inline-block border border-border px-[15px] py-[9px] font-mono text-[12.5px] text-text transition-colors duration-200 hover:border-accent/45 hover:bg-accent/5 hover:text-accent";

// Mirrors the hero status strip, so the page opens and closes on the same grid.
const cellLabel =
  "mb-[5px] font-mono text-[10px] tracking-[0.18em] text-secondary";
const cell = "flex-[1_1_200px] bg-bg py-[14px]";
const cellValue = "font-mono text-[13px] text-text";

export function SiteFooter() {
  const links = [
    { label: "GitHub", href: profile.githubUrl },
    { label: "LinkedIn", href: profile.linkedinUrl },
    ...(profile.cvUrl ? [{ label: "CV (PDF)", href: profile.cvUrl }] : []),
  ];

  return (
    <footer
      id={section.id}
      aria-labelledby="contact-heading"
      className="relative overflow-hidden border-t border-outline pt-sg"
    >
      <Reveal>
        <RevealItem>
          <SectionHeading
            section={section}
            className="mb-[clamp(28px,4vw,44px)]"
          />
        </RevealItem>

        <RevealItem
          as="p"
          className="mb-[clamp(24px,4vw,36px)] text-[clamp(26px,6.4vw,68px)] font-semibold leading-[1.05] tracking-[-0.04em]"
        >
          <a
            href={profile.linkedinUrl}
            className="link-draw link-draw-thick text-text hover:text-accent"
          >
            {profile.linkedinHandle}
          </a>
        </RevealItem>

        <RevealItem className="mb-[clamp(30px,5vw,52px)] flex flex-wrap gap-[10px]">
          {links.map((link) => (
            <MagneticLink
              key={link.label}
              href={link.href}
              className={chipClass}
            >
              {link.label}
            </MagneticLink>
          ))}
          <MagneticLink
            href="#top"
            className="inline-block border border-border px-[15px] py-[9px] font-mono text-[12.5px] text-secondary transition-colors duration-200 hover:border-outline hover:text-text"
          >
            ↑ Top
          </MagneticLink>
        </RevealItem>

        <RevealItem className="mb-[clamp(48px,8vw,88px)] flex flex-wrap gap-px border-y border-border bg-border">
          <div className={cell}>
            <div className={cellLabel}>BUILD</div>
            <div className={`${cellValue} flex items-center gap-2`}>
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-accent [animation:dotPulse_2.8s_ease-in-out_infinite]"
              />
              Work in progress
            </div>
          </div>

          <div className={`${cell} pl-[clamp(0px,3vw,24px)]`}>
            <div className={cellLabel}>DESIGNED WITH</div>
            <div className={cellValue}>Claude Design</div>
          </div>

          <div className={`${cell} pl-[clamp(0px,3vw,24px)]`}>
            <div className={cellLabel}>BUILT WITH</div>
            <div className={cellValue}>Claude Opus 5</div>
          </div>
        </RevealItem>
      </Reveal>

      <div aria-hidden="true" className="mb-[-0.18em] overflow-hidden">
        <span className="outlined outlined-watermark block whitespace-nowrap text-[clamp(56px,17vw,200px)] font-semibold uppercase leading-[0.9] tracking-[-0.05em]">
          {profile.name}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-border pt-[18px] pb-7 font-mono text-[11px] tracking-[0.04em] tabular-nums text-secondary">
        <AccentPicker />
        <span>{profile.updated}</span>
      </div>
    </footer>
  );
}
