"use client";

import { useState } from "react";

/** 复制链接按钮：唯一职责是把 location.href 放进剪贴板并给反馈 */
export function CopyLinkButton() {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        navigator.clipboard.writeText(window.location.href).then(() => {
          setCopied(true);
          // 2 秒后恢复原文字，避免界面停在"已复制"
          window.setTimeout(() => setCopied(false), 2000);
        });
      }}
      className="focus-ring rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-surface"
    >
      {copied ? "已复制" : "复制链接"}
    </button>
  );
}
