import { profile, sections } from "@/lib/content";
import { PaletteTrigger } from "./palette-trigger";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg">
      <div className="mx-auto flex h-14 max-w-page items-center justify-between gap-4 px-gutter">
        <a
          href="#top"
          className="shrink-0 whitespace-nowrap font-mono text-[12.5px] font-medium tracking-[0.02em] text-text"
        >
          {profile.name}
        </a>
        <nav aria-label="Sections">
          <ul className="flex list-none items-center gap-[clamp(12px,3vw,26px)]">
            {sections.map((section) => (
              <li key={section.id}>
                <a
                  href={`#${section.id}`}
                  className="font-mono text-[11px] uppercase tracking-[0.12em] text-secondary transition-colors duration-200 hover:text-accent"
                >
                  {section.navLabel}
                </a>
              </li>
            ))}
            <li>
              <PaletteTrigger />
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
