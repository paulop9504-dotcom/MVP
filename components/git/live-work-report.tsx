"use client";

import { useEffect, useState } from "react";
import { GitActionCard } from "@/components/git/git-action-card";
import type { GitWorkReportWire, WorkReportEntry } from "@/lib/commands/types";
import { fetchWorkReportClient } from "@/lib/github/client";
import { cn } from "@/lib/utils";

type ReportTab = "commits" | "prs" | "issues";

type LiveWorkReportProps = {
  fallback: GitWorkReportWire;
  githubConnected: boolean;
};

function EntryList({
  items,
  emptyLabel,
}: {
  items: WorkReportEntry[];
  emptyLabel: string;
}) {
  if (items.length === 0) {
    return (
      <p className="rounded-xl bg-white/[0.04] px-3 py-3 text-center text-[12px] text-white/45">
        {emptyLabel}
      </p>
    );
  }

  return (
    <ul className="max-h-48 space-y-1.5 overflow-y-auto overscroll-contain">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="flex items-start justify-between gap-2 rounded-xl bg-white/[0.05] px-3 py-2.5 transition hover:bg-white/[0.09]"
          >
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium text-white/88">
                {item.title}
              </span>
              {item.meta ? (
                <span className="mt-0.5 block text-[11px] text-white/40">{item.meta}</span>
              ) : null}
            </span>
            <span className="shrink-0 text-[10px] font-medium text-[#8EC5FF]">GitHub →</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export function LiveWorkReport({ fallback, githubConnected }: LiveWorkReportProps) {
  const [report, setReport] = useState<GitWorkReportWire>(fallback);
  const [loading, setLoading] = useState(githubConnected);
  const [activeTab, setActiveTab] = useState<ReportTab | null>(null);

  useEffect(() => {
    if (!githubConnected) {
      setReport(fallback);
      setLoading(false);
      return;
    }

    setLoading(true);
    void fetchWorkReportClient()
      .then((live) => setReport(live as GitWorkReportWire))
      .catch(() => setReport(fallback))
      .finally(() => setLoading(false));
  }, [githubConnected, fallback]);

  const stats: Array<{ tab: ReportTab; label: string; value: number }> = [
    { tab: "commits", label: "커밋", value: report.commits },
    { tab: "prs", label: "PR", value: report.prs },
    { tab: "issues", label: "이슈 해결", value: report.issuesClosed },
  ];

  const tabLabels: Record<ReportTab, string> = {
    commits: "오늘 커밋",
    prs: "오늘 PR",
    issues: "오늘 해결한 이슈",
  };

  const tabItems: Record<ReportTab, WorkReportEntry[]> = {
    commits: report.entries.commits,
    prs: report.entries.prs,
    issues: report.entries.issues,
  };

  const emptyLabels: Record<ReportTab, string> = {
    commits: "오늘 커밋 없음",
    prs: "오늘 PR 활동 없음",
    issues: "오늘 닫은 이슈 없음",
  };

  return (
    <GitActionCard
      title="오늘 작업 보고서"
      icon="📊"
      badge={loading ? "불러오는 중…" : report.isLive ? "실시간" : "연결 필요"}
    >
      <a
        href={report.repoUrl}
        target="_blank"
        rel="noreferrer"
        className="block text-[11px] text-[#8EC5FF] underline-offset-2 hover:underline"
      >
        {report.repo}
      </a>

      <div className="grid grid-cols-3 gap-2">
        {stats.map((stat) => {
          const selected = activeTab === stat.tab;
          return (
            <button
              key={stat.tab}
              type="button"
              onClick={() => setActiveTab(selected ? null : stat.tab)}
              className={cn(
                "rounded-xl px-2 py-3 text-center transition active:scale-[0.98]",
                selected
                  ? "bg-[#4ECDC4]/20 ring-1 ring-[#4ECDC4]/50"
                  : "bg-white/[0.05] hover:bg-white/[0.09]",
              )}
            >
              <p className="text-[18px] font-bold text-white">{stat.value}</p>
              <p className="text-[10px] text-white/45">{stat.label}</p>
            </button>
          );
        })}
      </div>

      {activeTab ? (
        <div className="space-y-2">
          <p className="text-[12px] font-semibold text-white/70">{tabLabels[activeTab]}</p>
          <EntryList items={tabItems[activeTab]} emptyLabel={emptyLabels[activeTab]} />
        </div>
      ) : (
        <p className="text-[11px] text-white/35">숫자를 탭하면 목록이 열려요</p>
      )}

      <ul className="space-y-1 border-t border-white/[0.06] pt-2">
        {report.highlights.map((line) => (
          <li key={line} className="text-[12px] text-white/68">
            · {line}
          </li>
        ))}
      </ul>
    </GitActionCard>
  );
}
