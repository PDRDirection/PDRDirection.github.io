import { Container } from "@/components/ui/Container";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Tag } from "@/components/ui/Tag";
import type { SkillGroup } from "@/content/types";

/** 技能矩阵：每组一个组名 + 技能标签列表；数据全部来自 content/skills.ts */
export function Skills({ groups }: { groups: SkillGroup[] }) {
  return (
    <section id="skills" className="border-t border-border py-16 md:py-24">
      <Container>
        <SectionHeader label="Skills" title="技术栈" titleId="skills-title" />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {groups.map((group) => (
            <div key={group.name} className="rounded-lg border border-border bg-surface p-4">
              <h3 className="font-mono text-xs uppercase tracking-widest text-foreground-muted">
                {group.name}
              </h3>
              <ul className="mt-3 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <li key={item}>
                    <Tag>{item}</Tag>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
