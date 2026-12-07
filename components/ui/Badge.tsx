import type { GuideType } from "@/content/types";
import { GUIDE_TYPE_LABEL } from "@/lib/guides/labels";

/** 攻略类型徽标：教程 / 资源 */
export function Badge({ type }: { type: GuideType }) {
  return (
    <span className="font-mono text-xs uppercase tracking-widest rounded-lg bg-accent-soft text-accent px-2 py-0.5">
      {GUIDE_TYPE_LABEL[type]}
    </span>
  );
}
