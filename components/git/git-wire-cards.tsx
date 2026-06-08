"use client";

import { useEffect, useState } from "react";
import { GitActionCard } from "@/components/git/git-action-card";
import type { CommandWire } from "@/lib/commands/types";
import {
  formatWorkDiscoveryIssueBody,
  labelsForDiscovery,
  labelsForDraft,
} from "@/lib/github/format-issue";
import { LiveWorkReport } from "@/components/git/live-work-report";
import { listGitHubIssuesClient, type ListedIssue } from "@/lib/github/client";

export type CreateIssuePayload = {
  title: string;
  description: string;
  labels?: string[];
};

type GitWireCardsProps = {
  wire: CommandWire;
  githubConnected: boolean;
  creatingIssue?: boolean;
  onCreateIssue?: (payload: CreateIssuePayload) => void;
};

function LiveIssueList({
  fallback,
  connected,
}: {
  fallback: ListedIssue[];
  connected: boolean;
}) {
  const [issues, setIssues] = useState<ListedIssue[]>(fallback);
  const [loading, setLoading] = useState(connected);

  useEffect(() => {
    if (!connected) {
      setIssues(fallback);
      return;
    }
    setLoading(true);
    void listGitHubIssuesClient()
      .then((rows) => {
        if (rows.length > 0) {
          setIssues(rows);
        }
      })
      .finally(() => setLoading(false));
  }, [connected, fallback]);

  return (
    <GitActionCard
      title="이슈 조회"
      icon="📋"
      badge={loading ? "불러오는 중…" : `${issues.length}건`}
    >
      <ul className="space-y-2">
        {issues.map((issue) => (
          <li
            key={issue.number}
            className="flex items-center justify-between rounded-xl bg-white/[0.04] px-3 py-2.5"
          >
            <div>
              <p className="text-[13px] font-medium text-white/88">
                #{issue.number} {issue.title}
              </p>
              <p className="text-[11px] text-white/45">
                {issue.assignee ? `담당 ${issue.assignee}` : "담당 미정"}
              </p>
            </div>
            <div className="text-right">
              <span
                className={
                  issue.state === "open"
                    ? "text-[11px] font-semibold text-[#8EF0E8]"
                    : "text-[11px] text-white/35"
                }
              >
                {issue.state}
              </span>
              {issue.url ? (
                <a
                  href={issue.url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block text-[10px] text-[#8EC5FF] underline-offset-2 hover:underline"
                >
                  GitHub
                </a>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </GitActionCard>
  );
}

export function GitWireCards({
  wire,
  githubConnected,
  creatingIssue = false,
  onCreateIssue,
}: GitWireCardsProps) {
  switch (wire.kind) {
    case "git_issue_draft":
      return (
        <GitActionCard
          title="이슈 초안"
          icon="📌"
          badge="자동 생성"
          primaryLabel={githubConnected ? "GitHub 이슈 생성" : "GitHub 연결 후 생성"}
          primaryLoading={creatingIssue}
          onPrimary={() =>
            onCreateIssue?.({
              title: wire.title,
              description: wire.description,
              labels: labelsForDraft(wire),
            })
          }
        >
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-white/40">제목</p>
            <p className="mt-1 text-[15px] font-semibold text-white">{wire.title}</p>
          </div>
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-white/40">설명</p>
            <pre className="mt-1 whitespace-pre-wrap font-sans text-[12px] leading-relaxed text-white/72">
              {wire.description}
            </pre>
          </div>
          {wire.sourceLines.length > 0 ? (
            <div className="rounded-xl bg-white/[0.04] px-3 py-2">
              <p className="text-[10px] text-white/40">근거 대화</p>
              {wire.sourceLines.map((line) => (
                <p key={line} className="text-[11px] text-white/55">
                  {line}
                </p>
              ))}
            </div>
          ) : null}
        </GitActionCard>
      );

    case "git_issue_list":
      return (
        <LiveIssueList
          connected={githubConnected}
          fallback={wire.issues.map((issue) => ({
            number: issue.number,
            title: issue.title,
            state: issue.state,
            assignee: issue.assignee,
          }))}
        />
      );

    case "git_pr_summary":
      return (
        <GitActionCard title="PR 요약" icon="🔀" badge={`PR ${wire.items.length}개`}>
          <ul className="space-y-3">
            {wire.items.map((pr) => (
              <li key={pr.number} className="rounded-xl bg-white/[0.04] px-3 py-2.5">
                <p className="text-[13px] font-semibold text-white/90">
                  #{pr.number} {pr.title}
                </p>
                <ul className="mt-2 space-y-1">
                  {pr.bullets.map((bullet) => (
                    <li key={bullet} className="text-[12px] text-white/68">
                      · {bullet}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </GitActionCard>
      );

    case "git_code_explain":
      return (
        <GitActionCard title="코드 설명" icon="🧠" badge={wire.topic}>
          <p className="text-[13px] leading-relaxed text-white/78">{wire.summary}</p>
          <ul className="space-y-2">
            {wire.sections.map((section) => (
              <li key={section.title} className="rounded-xl bg-white/[0.04] px-3 py-2.5">
                <p className="font-mono text-[12px] font-semibold text-[#8EC5FF]">
                  {section.title}
                </p>
                <p className="mt-1 text-[12px] leading-relaxed text-white/65">{section.body}</p>
              </li>
            ))}
          </ul>
        </GitActionCard>
      );

    case "git_work_report":
      return <LiveWorkReport fallback={wire} githubConnected={githubConnected} />;

    case "work_discovery":
      return (
        <GitActionCard
          title="업무 발견"
          icon="💡"
          badge="AI 자동 감지"
          primaryLabel={githubConnected ? "GitHub 이슈 생성" : "GitHub 연결 후 생성"}
          primaryLoading={creatingIssue}
          onPrimary={() =>
            onCreateIssue?.({
              title: wire.title,
              description: formatWorkDiscoveryIssueBody(wire),
              labels: labelsForDiscovery(wire),
            })
          }
        >
          <div className="grid grid-cols-2 gap-2 text-[12px]">
            <div className="rounded-xl bg-white/[0.04] px-3 py-2">
              <p className="text-white/40">담당</p>
              <p className="font-semibold text-white/88">{wire.assignee}</p>
            </div>
            <div className="rounded-xl bg-white/[0.04] px-3 py-2">
              <p className="text-white/40">마감</p>
              <p className="font-semibold text-white/88">{wire.dueLabel}</p>
            </div>
          </div>
          <div className="rounded-xl bg-white/[0.04] px-3 py-2">
            <p className="text-[11px] text-white/40">프로젝트</p>
            <p className="text-[14px] font-semibold text-white/90">{wire.project}</p>
            <p className="mt-1 text-[13px] text-[#8EF0E8]">{wire.title}</p>
          </div>
          <div className="space-y-1">
            {wire.sourceLines.map((line) => (
              <p key={line} className="text-[11px] text-white/50">
                {line}
              </p>
            ))}
          </div>
        </GitActionCard>
      );

    default:
      return null;
  }
}
