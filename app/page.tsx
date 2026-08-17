import { About } from "@/components/about";
import { BugHunt } from "@/components/bug-hunt";
import { CommandPalette } from "@/components/command-palette";
import { Cursor } from "@/components/cursor";
import { EasterEggs } from "@/components/easter-eggs";
import { Experience } from "@/components/experience";
import { Hero } from "@/components/hero";
import { Marquee } from "@/components/marquee";
import { Projects } from "@/components/projects";
import { Samurai } from "@/components/samurai";
import { ScrollProgress } from "@/components/scroll-progress";
import { SectionRail } from "@/components/section-rail";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { stack } from "@/lib/content";

export default function Home() {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[80] focus:bg-text focus:px-[14px] focus:py-[10px] focus:font-mono focus:text-[12px] focus:text-bg"
      >
        Skip to content
      </a>

      <ScrollProgress />
      <Cursor />
      <CommandPalette />
      <EasterEggs />
      <BugHunt />
      <div className="grain" aria-hidden="true" />
      <SiteHeader />
      <SectionRail />
      <Samurai />

      <div className="mx-auto max-w-page px-gutter">
        <Hero />
        <Marquee items={stack} label="Tools I work with" />
        <main id="main">
          <Projects />
          <Experience />
          <About />
        </main>
        <SiteFooter />
      </div>
    </>
  );
}
