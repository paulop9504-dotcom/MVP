"use client";

import type { GitHubSessionState } from "@/lib/github/client";
import { cn } from "@/lib/utils";

type GitHubConnectChipProps = {
  session: GitHubSessionState;
  loading?: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  className?: string;
};

export function GitHubConnectChip({
  session,
  loading = false,
  onConnect,
  onDisconnect,
  className,
}: GitHubConnectChipProps) {
  if (loading) {
    return (
      <span className={cn("text-[11px] text-white/35", className)}>GitHub…</span>
    );
  }

  if (!session.configured) {
    return (
      <span
        className={cn(
          "rounded-full bg-amber-500/10 px-2.5 py-1 text-[10px] font-medium text-amber-200/90",
          className,
        )}
        title="GITHUB_PAT + GITHUB_DEFAULT_REPO 또는 OAuth env 설정 필요"
      >
        GitHub 미설정
      </span>
    );
  }

  if (!session.connected) {
    return (
      <button
        type="button"
        onClick={onConnect}
        className={cn(
          "rounded-full bg-[#238636]/20 px-2.5 py-1 text-[11px] font-semibold text-[#7DEDA8] ring-1 ring-[#238636]/30",
          className,
        )}
      >
        GitHub 연결
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onDisconnect}
      className={cn(
        "rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white/65",
        className,
      )}
      title={`${session.repo} · 탭하면 연결 해제`}
    >
      @{session.login}
    </button>
  );
}
