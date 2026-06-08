"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { CommandComposer } from "@/components/command-composer";
import { GitHubConnectChip } from "@/components/github-connect-chip";
import { MessageBubble } from "@/components/message-bubble";
import { GIT_MANUAL_ROWS } from "@/lib/commands/registry";
import { listFriends } from "@/lib/friends/store";
import { useCommandThread } from "@/hooks/use-command-thread";
import { useGitHubIssueActions } from "@/hooks/use-github-issue-actions";
import { useGitHubSession } from "@/hooks/use-github-session";
import { cn } from "@/lib/utils";

const DEMOS = {
  issue: ["민수: 로그인 느림", "캐시 문제 같은데"],
  work: ["민수: 로그인 UX 개선 필요", "철수: 다음주까지 하겠습니다"],
} as const;

export function MvpScreen() {
  const threadRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const {
    messages,
    sending,
    hydrated,
    sendText,
    appendAssistantNote,
    loadDemo,
    clearThread,
  } = useCommandThread();
  const { session, loading: sessionLoading, refresh, connect, disconnect } =
    useGitHubSession();
  const { creating, createIssue } = useGitHubIssueActions();

  const friendCount = useMemo(() => {
    if (!hydrated) {
      return 0;
    }
    return listFriends().length;
  }, [hydrated, messages]);

  const isEmpty = hydrated && messages.length === 0;

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const status = params.get("github");
    if (!status) {
      return;
    }
    if (status === "connected") {
      setToast("GitHub 연결됨");
      void refresh();
    } else if (status === "error") {
      setToast("GitHub 연결 실패 — env와 OAuth callback URL을 확인해 주세요");
    } else if (status === "state") {
      setToast("OAuth state 불일치 — 다시 시도해 주세요");
    }
    window.history.replaceState({}, "", "/");
  }, [refresh]);

  useEffect(() => {
    if (!toast) {
      return;
    }
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const scrollToBottom = () => {
    requestAnimationFrame(() => {
      const node = threadRef.current;
      if (node) {
        node.scrollTop = node.scrollHeight;
      }
    });
  };

  const handleSend = async (text: string) => {
    const sent = await sendText(text);
    if (sent) {
      scrollToBottom();
    }
  };

  const handleCreateIssue = async (payload: {
    title: string;
    description: string;
    labels?: string[];
  }) => {
    if (!session.configured) {
      setToast(".env.local에 GitHub OAuth 설정이 필요합니다");
      return;
    }
    if (!session.connected) {
      connect();
      return;
    }

    try {
      const issue = await createIssue(payload);
      appendAssistantNote(
        `✓ GitHub 이슈 #${issue.number} 생성됨\n${issue.title}\n${issue.url}`,
      );
      scrollToBottom();
    } catch (error) {
      setToast(error instanceof Error ? error.message : "이슈 생성 실패");
    }
  };

  return (
    <div className="mx-auto flex h-[100dvh] w-full max-w-lg flex-col bg-[#0E1117] text-white">
      <header className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/35">
            MVP
          </p>
          <h1 className="text-[17px] font-semibold text-white/92">채팅 → Git</h1>
        </div>
        <div className="flex items-center gap-2">
          <GitHubConnectChip
            session={session}
            loading={sessionLoading}
            onConnect={connect}
            onDisconnect={() => void disconnect()}
          />
          <span className="rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] text-white/55">
            친구 {friendCount}
          </span>
          {messages.length > 0 ? (
            <button
              type="button"
              onClick={clearThread}
              className="rounded-full px-2.5 py-1 text-[11px] font-medium text-white/45 hover:bg-white/[0.06]"
            >
              초기화
            </button>
          ) : null}
        </div>
      </header>

      <div className="border-b border-white/[0.05] px-4 py-2">
        <p className="truncate text-[11px] text-white/40">
          {session.repo ?? "paulop9504-dotcom/MVP"} · main
        </p>
      </div>

      {toast ? (
        <div className="mx-4 mt-2 rounded-xl bg-white/[0.08] px-3 py-2 text-[12px] text-white/80 ring-1 ring-white/10">
          {toast}
        </div>
      ) : null}

      <div
        ref={threadRef}
        className="min-h-0 flex-1 overflow-y-auto overscroll-y-contain px-4 py-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {isEmpty ? (
          <div className="flex flex-col items-center pt-8 text-center">
            <p className="text-[22px] font-semibold leading-snug text-white/90">
              대화가 곧
              <br />
              GitHub 이슈
            </p>
            <p className="mt-2 max-w-[18rem] text-[13px] leading-relaxed text-white/45">
              GitHub 연결 → 팀 대화 → @git → 이슈 생성
            </p>

            <div className="mt-6 w-full max-w-[20rem] space-y-2 text-left">
              <p className="text-[11px] font-medium uppercase tracking-wide text-white/35">
                @git 호출어
              </p>
              {GIT_MANUAL_ROWS.map((row) => (
                <button
                  key={row.example}
                  type="button"
                  onClick={() => setDraft(`${row.example} `)}
                  className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.04] px-4 py-3 text-left ring-1 ring-white/8 transition hover:bg-white/[0.07] active:scale-[0.99]"
                >
                  <span className="text-lg">{row.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-semibold text-[#8EC5FF]">
                      {row.example}
                    </span>
                    <span className="block text-[11px] text-white/45">{row.description}</span>
                  </span>
                </button>
              ))}
            </div>

            <div className="mt-6 grid w-full max-w-[20rem] gap-2">
              <p className="text-[11px] font-medium uppercase tracking-wide text-white/35">
                데모 대화 불러오기
              </p>
              <button
                type="button"
                onClick={() => {
                  loadDemo([...DEMOS.issue]);
                  setDraft("@git ");
                }}
                className={cn(
                  "rounded-2xl bg-[#4ECDC4]/10 px-4 py-3 text-left text-[13px] font-medium text-[#8EF0E8] ring-1 ring-[#4ECDC4]/20",
                )}
              >
                ① 로그인 느림 → @git 이슈 생성
              </button>
              <button
                type="button"
                onClick={() => {
                  loadDemo([...DEMOS.work]);
                }}
                className="rounded-2xl bg-white/[0.04] px-4 py-3 text-left text-[13px] font-medium text-white/75 ring-1 ring-white/8"
              >
                ② UX 개선 + 다음주 → 업무 발견 카드
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                onPickCommand={(example) => setDraft(example)}
                onFriendAdded={(name) => {
                  appendAssistantNote(`${name}님을 친구로 추가했어요.`);
                  scrollToBottom();
                }}
                githubConnected={session.connected}
                creatingIssue={creating}
                onCreateIssue={(payload) => void handleCreateIssue(payload)}
              />
            ))}
          </div>
        )}
      </div>

      <CommandComposer
        draft={draft}
        onDraftChange={setDraft}
        onSend={handleSend}
        sending={sending}
      />
    </div>
  );
}
