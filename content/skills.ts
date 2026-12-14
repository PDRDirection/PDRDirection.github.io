import type { SkillGroup } from "./types";

// 只列真实在项目里用过的技术栈；没写"精通"两个字，因为不敢。
const skillGroups: SkillGroup[] = [
  {
    name: "前端",
    items: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Next.js", "Tailwind CSS"],
  },
  {
    name: "后端",
    items: ["Java", "Spring Boot", "MyBatis", "MySQL", "REST API", "JWT"],
  },
  {
    name: "测试与工具",
    items: ["Vitest", "JUnit", "接口测试", "Git", "GitHub Actions", "Maven", "npm"],
  },
];

export default skillGroups;
