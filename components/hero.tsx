import { profile } from "@/lib/content";
import { HeroAmbient } from "./hero-ambient";
import { HeroFade, HeroFadeItem, HeroLines } from "./hero-intro";
import { LocalClock } from "./local-clock";
import { MagneticLink } from "./magnetic-link";

const chipClass =
  "inline-block rounded-[2px] border border-border px-[15px] py-[9px] font-mono text-[12.5px] text-text transition-colors duration-200 hover:border-accent/45 hover:bg-accent/5 hover:text-accent";

/** Stroke treatment per hero line: solid, outline grey, then accent. */
const lineClassNames = [
  "",
  "outlined outlined-outline",
  "outlined outlined-accent",
];

const cellLabel =
  "mb-[5px] font-mono text-[10px] tracking-[0.18em] text-secondary";
const cell = "flex-[1_1_200px] bg-bg pt-[14px]";

export function Hero() {
  const links = [
    { label: "GitHub", href: profile.githubUrl },
    { label: "LinkedIn", href: profile.linkedinUrl },
    ...(profile.cvUrl ? [{ label: "CV (PDF)", href: profile.cvUrl }] : []),
  ];

  return (
    <section
      id="top"
      className="relative flex min-h-[min(calc(100svh-56px),800px)] flex-col overflow-hidden pt-[clamp(40px,9vh,88px)] pb-7"
    >
      <HeroAmbient />

      <div className="relative z-[1] my-auto">
        <h1 className="mb-[clamp(24px,4vw,40px)] text-[clamp(42px,12.2vw,132px)] font-semibold uppercase leading-[0.92] tracking-[-0.045em] text-text">
          <HeroLines
            lines={profile.heroLines}
            lineClassNames={lineClassNames}
          />
        </h1>

        <HeroFade>
          <HeroFadeItem className="mb-[clamp(26px,4vw,38px)] ml-[clamp(0px,24vw,340px)] max-w-[44ch] text-[clamp(17px,2vw,20px)] leading-[1.6] text-pretty text-text">
            {profile.heroSentence}
          </HeroFadeItem>

          <HeroFadeItem className="ml-[clamp(0px,24vw,340px)]">
            <ul className="flex list-none flex-wrap gap-[10px]">
              {links.map((link) => (
                <li key={link.label}>
                  <MagneticLink href={link.href} className={chipClass}>
                    {link.label}
                  </MagneticLink>
                </li>
              ))}
            </ul>
          </HeroFadeItem>
        </HeroFade>
      </div>

      <HeroFade className="relative z-[1] mt-[clamp(32px,6vh,56px)]">
        <HeroFadeItem className="flex flex-wrap gap-px border-t border-border bg-border">
          <div className={cell}>
            <div className={cellLabel}>STATUS</div>
            <div className="flex items-center gap-2 font-mono text-[13px] tabular-nums text-text">
              <span
                aria-hidden="true"
                data-dot
                className="size-1.5 shrink-0 rounded-full bg-accent [animation:dotPulse_2.8s_ease-in-out_infinite]"
              />
              {profile.status}
            </div>
          </div>

          <div className={`${cell} pl-[clamp(0px,3vw,24px)]`}>
            <div className={cellLabel}>FOCUS</div>
            <div className="font-mono text-[13px] text-text">
              Full-stack · Cloud
            </div>
          </div>

          <div className={`${cell} pl-[clamp(0px,3vw,24px)]`}>
            <div className={cellLabel}>LOCAL TIME</div>
            <LocalClock />
          </div>
        </HeroFadeItem>
      </HeroFade>
    </section>
  );
}
