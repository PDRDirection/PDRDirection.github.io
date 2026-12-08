import { Button } from "@/components/ui/Button";
import type { Profile } from "@/content/types";

/**
 * 首屏：眉标 + 大标题 + 导语 + 双按钮 + 头像。
 * headline 用 \n 分行渲染——多行主标题的排版由内容文件控制，不由组件硬编码。
 */
export function Hero({ profile }: { profile: Profile }) {
  return (
    <section className="py-16 md:py-24">
      <div className="mx-auto flex max-w-[1120px] items-start justify-between gap-8 px-6 md:px-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent">{profile.title}</p>
          <h1 className="mt-3 text-[2rem] font-heading font-extrabold tracking-tight md:text-5xl">
            {/* 按换行拆分：内容里写几行就渲染几行 */}
            {profile.headline.split("\n").map((line, index) => (
              <span key={index} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-4 max-w-xl text-base text-foreground-secondary">{profile.summary}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="primary" href={profile.resumeUrl}>
              下载简历
            </Button>
            <Button variant="secondary" href="/guides">
              看看我的攻略
            </Button>
          </div>
        </div>
        {/* 空串或 undefined 都不渲染头像（示例数据可能没有头像文件） */}
        {profile.avatar ? (
          // 静态导出不走 next/image 优化，直接用 img（eslint 已对全站关闭 no-img-element）
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profile.avatar}
            alt={`${profile.name}的头像`}
            width={160}
            height={160}
            className="rounded-lg border border-border"
          />
        ) : null}
      </div>
    </section>
  );
}
