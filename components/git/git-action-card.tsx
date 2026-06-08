"use client";

import { cn } from "@/lib/utils";

type GitActionCardProps = {
  title: string;
  icon?: string;
  badge?: string;
  children: React.ReactNode;
  primaryLabel?: string;
  primaryLoading?: boolean;
  primaryDisabled?: boolean;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  className?: string;
};

export function GitActionCard({
  title,
  icon = "🔀",
  badge,
  children,
  primaryLabel,
  primaryLoading = false,
  primaryDisabled = false,
  onPrimary,
  secondaryLabel,
  onSecondary,
  className,
}: GitActionCardProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl bg-[#151B24] ring-1 ring-[#4ECDC4]/25 shadow-[0_8px_24px_rgba(0,0,0,0.28)]",
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-white/[0.06] px-3.5 py-2.5">
        <span aria-hidden>{icon}</span>
        <span className="text-[13px] font-semibold text-white/90">{title}</span>
        {badge ? (
          <span className="ml-auto rounded-full bg-[#4ECDC4]/15 px-2 py-0.5 text-[10px] font-medium text-[#8EF0E8]">
            {badge}
          </span>
        ) : null}
      </div>
      <div className="space-y-3 px-3.5 py-3.5">{children}</div>
      {primaryLabel ? (
        <div className="grid grid-cols-1 gap-2 border-t border-white/[0.06] px-3.5 py-3.5">
          <button
            type="button"
            onClick={onPrimary}
            disabled={primaryDisabled || primaryLoading}
            className="min-h-11 rounded-xl bg-[#238636] text-[14px] font-bold text-white transition active:scale-[0.99] disabled:opacity-60"
          >
            {primaryLoading ? "GitHub에 생성 중…" : primaryLabel}
          </button>
          {secondaryLabel ? (
            <button
              type="button"
              onClick={onSecondary}
              className="min-h-10 rounded-xl bg-white/[0.05] text-[13px] font-semibold text-white/75"
            >
              {secondaryLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
