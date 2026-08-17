import { projects, sections } from "@/lib/content";
import { ProjectCard } from "./project-card";
import { Reveal, RevealItem } from "./reveal";
import { SectionHeading } from "./section-heading";

const section = sections[0];

export function Projects() {
  return (
    <section
      id={section.id}
      aria-labelledby="projects-heading"
      className="flex flex-wrap gap-x-[clamp(24px,4vw,48px)] gap-y-[clamp(30px,4vw,48px)] border-t border-outline pt-sg"
    >
      <SectionHeading
        section={section}
        caption="Two builds, and the decision inside each one worth defending."
      />

      <Reveal className="flex min-w-0 flex-[1_1_480px] flex-col">
        {projects.map((project) => (
          <RevealItem key={project.id}>
            <ProjectCard project={project} />
          </RevealItem>
        ))}
      </Reveal>
    </section>
  );
}
