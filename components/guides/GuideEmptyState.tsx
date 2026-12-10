/** 无结果时的空状态：一句提示 + 清除筛选按钮（比死胡同好得多） */
export function GuideEmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="mt-16 text-center">
      <p className="text-base text-foreground-secondary">没有匹配的攻略，试试放宽条件？</p>
      <button
        type="button"
        onClick={onReset}
        className="focus-ring mt-4 rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface"
      >
        清除筛选
      </button>
    </div>
  );
}
