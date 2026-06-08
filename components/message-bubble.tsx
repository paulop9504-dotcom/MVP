"use client";

import { CommandManualPanel } from "@/components/command-manual-panel";
import {
  GitWireCards,
  type CreateIssuePayload,
} from "@/components/git/git-wire-cards";
import { FriendProfileCard } from "@/components/friend-profile-card";
import type { ThreadMessage } from "@/lib/commands/types";
import { cn } from "@/lib/utils";

const MEMBER_COLORS: Record<string, string> = {
  민수: "bg-[#4A90E2]/20 text-[#9CC7FF]",
  철수: "bg-[#E94B8C]/20 text-[#F9A8D4]",
  지연: "bg-[#7C5CFC]/20 text-[#C4B5FD]",
};

type MessageBubbleProps = {
  message: ThreadMessage;
  onPickCommand: (example: string) => void;
  onFriendAdded: (displayName: string) => void;
  githubConnected: boolean;
  creatingIssue?: boolean;
  onCreateIssue?: (payload: CreateIssuePayload) => void;
};

export function MessageBubble({
  message,
  onPickCommand,
  onFriendAdded,
  githubConnected,
  creatingIssue,
  onCreateIssue,
}: MessageBubbleProps) {
  const isUser = message.role === "user";
  const isMember = message.role === "member";
  const isAssistant = message.role === "assistant";
  const hasGitWire =
    message.wire &&
    message.wire.kind !== "manual" &&
    message.wire.kind !== "friend_add";

  if (isMember) {
    const speaker = message.speaker ?? "팀원";
    return (
      <div className="flex justify-start" data-message-id={message.id}>
        <div className="max-w-[min(100%,20rem)]">
          <p className="mb-1 text-[11px] font-medium text-white/45">{speaker}</p>
          <p
            className={cn(
              "rounded-2xl rounded-bl-md px-3.5 py-2.5 text-[15px] leading-snug",
              MEMBER_COLORS[speaker] ?? "bg-white/[0.08] text-white/88",
            )}
          >
            {message.text}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("flex", isUser ? "justify-end" : "justify-start")}
      data-message-id={message.id}
    >
      <div
        className={cn(
          isAssistant && hasGitWire ? "w-full max-w-none" : "max-w-[min(100%,20rem)]",
          isUser && "max-w-[min(100%,20rem)]",
          isAssistant && !hasGitWire && "w-full max-w-none",
        )}
      >
        {isAssistant ? (
          <p className="mb-1 text-[11px] font-medium text-[#4ECDC4]/80">🤖 Git AI</p>
        ) : null}

        {isUser ? (
          <p className="rounded-2xl rounded-br-md bg-[#FEE500] px-3.5 py-2.5 text-[15px] font-medium leading-snug text-[#191919]">
            {message.text}
          </p>
        ) : (
          <div className="space-y-2">
            {message.text ? (
              <p className="whitespace-pre-wrap rounded-2xl rounded-bl-md bg-white/[0.06] px-3.5 py-2.5 text-[14px] leading-relaxed text-white/88">
                {message.text}
              </p>
            ) : null}

            {message.wire?.kind === "manual" ? (
              <CommandManualPanel rows={message.wire.rows} onPick={onPickCommand} />
            ) : null}

            {message.wire?.kind === "friend_add" ? (
              <FriendProfileCard
                contact={message.wire.contact}
                onAdded={onFriendAdded}
              />
            ) : null}

            {hasGitWire ? (
              <GitWireCards
                wire={message.wire!}
                githubConnected={githubConnected}
                creatingIssue={creatingIssue}
                onCreateIssue={onCreateIssue}
              />
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
