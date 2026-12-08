import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Card } from "@/components/ui/Card";
import { Tag } from "@/components/ui/Tag";
import { Button } from "@/components/ui/Button";
import { selectProjects } from "@/lib/projects";
import type { Project } from "@/content/types";

/** 项目板块：卡片网格。items 直接传时自行做 featured 优先 + 截断。 */
export function Projects({ items, limit }: { items: Project[]; limit?: number }) {
  const visible = typeof limit === "number" ? selectProjects(items, limit) : items;
  return (
    <section id="projects" className="border-t border-border py-16 md:py-24">
      <Container>
        <SectionHeader label="Projects" title="项目" titleId="projects-title" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <Card key={project.name} className="flex flex-col gap-3">
              <h3 className="text-lg font-heading font-bold">{project.name}</h3>
              <p className="flex-1 text-sm leading-relaxed text-foreground-secondary">
                {project.description}
              </p>
              <ul className="flex flex-wrap gap-2">
                {project.tech.map((tech) => (
                  <li key={tech}>
                    <Tag>{tech}</Tag>
                  </li>
                ))}
              </ul>
              {project.links.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {project.links.map((link) => (
                    <Button key={link.href} variant="secondary" href={link.href} external>
                      {link.label}
                    </Button>
                  ))}
                </div>
              ) : null}
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
