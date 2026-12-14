import { Hero } from "@/components/home/Hero";
import { About } from "@/components/home/About";
import { Skills } from "@/components/home/Skills";
import { Experience } from "@/components/home/Experience";
import { Projects } from "@/components/home/Projects";
import { LatestGuides } from "@/components/home/LatestGuides";
import { HobbyTeaser } from "@/components/home/HobbyTeaser";
import { Contact } from "@/components/home/Contact";
import { loadAllGuides, toGuideMeta } from "@/lib/guides/loader";
import { personJsonLd } from "@/lib/seo";
import site from "@/content/site";
import profile from "@/content/profile";
import skillGroups from "@/content/skills";
import experiences from "@/content/experience";
import educations from "@/content/education";
import projects from "@/content/projects";
import hobbies from "@/content/hobbies";

export default async function Home() {
  // 构建期读全部攻略，取最新的 3 篇做首页展示
  const guides = (await loadAllGuides()).map(toGuideMeta);
  return (
    <main id="main">
      <Hero profile={profile} />
      <About profile={profile} />
      <Skills groups={skillGroups} />
      <Experience
        items={experiences}
        education={educations}
        title={site.experienceHeading ?? "项目经历"}
      />
      <Projects items={projects} />
      <LatestGuides guides={guides.slice(0, 3)} title={site.guidesHeading} />
      <HobbyTeaser hobbies={hobbies} title={site.hobbiesHeading} />
      <Contact site={site} profile={profile} />
      {/* Person 结构化数据：首屏身份信息一并发给搜索引擎 */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(site, profile)) }}
      />
    </main>
  );
}
