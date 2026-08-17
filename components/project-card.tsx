import type { Project } from "@/lib/content";
import { ProjectGallery } from "./project-gallery";
import { ProjectDetail } from "./project-detail";

export function ProjectCard({ project }: { project: Project }) {
  const dashed = project.placeholder;

  return (
    <article
      className={`group relative ${
        dashed ? "pb-[clamp(20px,3vw,32px)]" : "pb-[clamp(44px,6vw,64px)]"
      }`}
    >
      <div
        aria-hidden="true"
        className="mb-[26px] h-px origin-left scale-x-0 bg-accent transition-transform duration-[520ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-focus-within:scale-x-100 motion-reduce:transition-none"
      />

      <div className="flex flex-wrap gap-[clamp(14px,3vw,28px)]">
        <div className="flex-none">
          <span
            aria-hidden="true"
            className="outlined outlined-outline numeral block font-mono text-[clamp(40px,7vw,78px)] font-medium leading-[0.9] tabular-nums"
          >
            {project.index}
          </span>
        </div>

        <div className="min-w-0 flex-[1_1_340px]">
          <h3 className="mb-[10px] text-[clamp(28px,4.6vw,46px)] font-semibold leading-[1.02] tracking-[-0.035em] text-text transition-transform duration-[320ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2 group-focus-within:translate-x-2 motion-reduce:transform-none motion-reduce:transition-none">
            {project.title}
          </h3>

          <p className="mb-[22px] max-w-[52ch] text-[clamp(16.5px,1.8vw,19px)] leading-[1.55] text-pretty text-secondary">
            {project.summary}
          </p>

          {project.media?.length ? (
            <ProjectGallery title={project.title} media={project.media} />
          ) : (
            <div
              aria-hidden="true"
              className="mb-[26px] flex aspect-[16/10] w-full items-center justify-center border border-dashed border-outline"
            >
              <span className="font-mono text-[10px] tracking-[0.18em] text-secondary">
                SCREENSHOT PENDING
              </span>
            </div>
          )}

          <div
            className={`mb-6 flex flex-wrap gap-px bg-border border ${
              dashed ? "border-dashed border-outline" : "border-border"
            }`}
          >
            {project.specs.map((spec) => (
              <div
                key={spec.label}
                className="flex-[1_1_130px] bg-bg px-[13px] py-[11px]"
              >
                <div className="mb-1 font-mono text-[9.5px] tracking-[0.18em] text-secondary">
                  {spec.label}
                </div>
                <div
                  className={`font-mono text-[12.5px] ${
                    spec.tabular ? "tabular-nums " : ""
                  }${dashed ? "text-secondary" : "text-text"}`}
                >
                  {spec.value}
                </div>
              </div>
            ))}
          </div>

          <ProjectDetail muted={dashed} paragraphs={project.detail} />

          <ul className="mb-5 flex list-none flex-wrap gap-[7px]">
            {project.stack.map((tag, i) => (
              <li
                key={`${tag}-${i}`}
                className={`border px-[9px] py-1 font-mono text-[11px] tracking-[0.02em] text-secondary ${
                  dashed
                    ? "border-dashed border-outline"
                    : "border-border transition-colors duration-150 hover:bg-text/6 hover:text-text"
                }`}
              >
                {tag}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-x-5 gap-y-[10px] font-mono text-[12.5px]">
            {project.repoUrl ? (
              <a
                href={project.repoUrl}
                data-cursor="Open"
                className="link-draw text-accent"
              >
                Repository ↗
              </a>
            ) : null}
            {project.demoUrl ? (
              <a
                href={project.demoUrl}
                data-cursor="Open"
                className="link-draw text-accent"
              >
                Live demo ↗
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
