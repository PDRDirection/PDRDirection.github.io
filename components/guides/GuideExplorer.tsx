"use client";

import { useCallback, useEffect, useState } from "react";
import { GuideFilters } from "./GuideFilters";
import { GuideEmptyState } from "./GuideEmptyState";
import { GuideCard } from "./GuideCard";
import {
  EMPTY_FILTER,
  type FilterCriteria,
  filterGuides,
  parseFilterCriteria,
  buildFilterQuery,
} from "@/lib/guides/filter";
import type { GuideMeta, GuideCategory } from "@/content/types";

/**
 * 攻略浏览器（客户端组件）：筛选状态 + URL 是唯一事实来源。
 * 挂载时从 URL 读初始条件，变更时 replaceState 同步回去——可分享、可刷新。
 */
export function GuideExplorer({
  guides,
  categories,
}: {
  guides: GuideMeta[];
  categories: GuideCategory[];
}) {
  // 初始条件从 URL 恢复（可刷新、可分享）。
  // 不在 effect 里同步 setState（React 19 lint 禁止）：用 lazy initializer，
  // SSR 阶段 window 不存在 → 全量列表，客户端首帧即收敛到 URL 条件。
  const [criteria, setCriteria] = useState<FilterCriteria>(() =>
    typeof window === "undefined" ? EMPTY_FILTER : parseFilterCriteria(window.location.search),
  );

  const change = useCallback((next: FilterCriteria) => {
    setCriteria(next);
    // URL 同步：有条件带 query，无条件去 query，保证刷新/分享结果一致
    const query = buildFilterQuery(next);
    const { pathname } = window.location;
    window.history.replaceState(null, "", query ? `${pathname}${query}` : pathname);
  }, []);

  const visible = filterGuides(guides, criteria);

  return (
    <div>
      <GuideFilters categories={categories} value={criteria} onChange={change} />
      {visible.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} />
          ))}
        </div>
      ) : (
        <GuideEmptyState onReset={() => change(EMPTY_FILTER)} />
      )}
    </div>
  );
}
