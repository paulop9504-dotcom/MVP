"use client";

import type { ManualRow } from "@/lib/commands/types";
import { cn } from "@/lib/utils";

type CommandManualPanelProps = {
  rows: ManualRow[];
  onPick: (example: string) => void;
  className?: string;
};

export function CommandManualPanel({
  rows,
  onPick,
  className,
}: CommandManualPanelProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <p className="text-[12px] text-white/55">탭하면 입력창에 넣어요</p>
      <ul className="space-y-2">
        {rows.map((row) => (
          <li key={row.token}>
            <button
              type="button"
              onClick={() => onPick(row.example.endsWith(" ") ? row.example : `${row.example} `)}
              className="flex w-full items-start gap-3 rounded-2xl bg-white/[0.05] px-3.5 py-3 text-left transition hover:bg-white/[0.09] active:scale-[0.99]"
            >
              <span className="text-lg" aria-hidden>
                {row.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-baseline gap-2">
                  <span className="text-[14px] font-semibold text-[#8EC5FF]">
                    @{row.token}
                  </span>
                  <span className="text-[13px] text-white/82">{row.title}</span>
                </span>
                <span className="mt-1 block text-[12px] text-white/45">{row.description}</span>
                <span className="mt-1 block font-mono text-[11px] text-white/35">
                  {row.example}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
