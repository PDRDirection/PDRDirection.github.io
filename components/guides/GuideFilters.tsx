import { TYPE_TABS } from "@/lib/guides/labels";
import type { FilterCriteria } from "@/lib/guides/filter";
import type { GuideCategory } from "@/content/types";

/**
 * 筛选控件：类型 Tab + 分类胶囊 + 可移除的标签胶囊。
 * 纯受控组件（value/onChange），状态由 GuideExplorer 持有。
 */
export function GuideFilters({
  categories,
  value,
  onChange,
}: {
  categories: GuideCategory[];
  value: FilterCriteria;
  onChange: (next: FilterCriteria) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <div role="group" aria-label="按类型筛选" className="flex items-center gap-1">
        {TYPE_TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={value.type === tab.value}
            onClick={() => onChange({ ...value, type: tab.value })}
            className={`focus-ring rounded-lg px-3 py-1.5 text-sm transition-colors ${
              value.type === tab.value
                ? "bg-accent text-background"
                : "border border-border text-foreground-secondary hover:text-foreground"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div role="group" aria-label="按分类筛选" className="flex flex-wrap items-center gap-1">
        {categories.map((category) => (
          <button
            key={category.slug}
            type="button"
            aria-pressed={value.category === category.slug}
            onClick={() =>
              onChange({
                ...value,
                category: value.category === category.slug ? "" : category.slug,
              })
            }
            className={`focus-ring rounded-lg border border-border px-3 py-1.5 text-sm transition-colors ${
              value.category === category.slug
                ? "border-accent bg-accent-soft text-accent"
                : "text-foreground-secondary hover:text-foreground"
            }`}
          >
            {category.name}
          </button>
        ))}
      </div>

      {value.tag ? (
        <button
          type="button"
          onClick={() => onChange({ ...value, tag: "" })}
          className="focus-ring rounded-lg border border-accent bg-accent-soft px-3 py-1.5 text-sm text-accent"
          aria-label={`移除标签筛选 ${value.tag}`}
        >
          {value.tag} ✕
        </button>
      ) : null}
    </div>
  );
}
