"use client";

import { useEffect, useRef, useState } from "react";
import { COMMANDS, GIT_MANUAL_ROWS } from "@/lib/commands/registry";
import { isMentionDraft } from "@/lib/commands/parse";
import { cn } from "@/lib/utils";

type CommandComposerProps = {
  disabled?: boolean;
  sending?: boolean;
  draft: string;
  onDraftChange: (value: string) => void;
  onSend: (text: string) => void | Promise<void>;
};

export function CommandComposer({
  disabled = false,
  sending = false,
  draft,
  onDraftChange,
  onSend,
}: CommandComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const node = textareaRef.current;
    if (!node) {
      return;
    }
    node.style.height = "auto";
    node.style.height = `${Math.min(node.scrollHeight, 120)}px`;
  }, [draft]);

  const showSuggestions = focused && isMentionDraft(draft) && draft.length <= 32;
  const showGitSuggestions =
    showSuggestions && (draft.toLowerCase().startsWith("@git") || draft === "@");

  const submit = async () => {
    const value = draft.trim();
    if (!value || disabled || sending) {
      return;
    }
    await onSend(value);
    onDraftChange("");
  };

  return (
    <div className="border-t border-white/[0.08] bg-[#11151C]/95 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-md">
      {showSuggestions ? (
        <div className="mb-2 flex flex-wrap gap-2">
          {(showGitSuggestions
            ? GIT_MANUAL_ROWS.slice(0, 4).map((row) => ({
                key: row.example,
                icon: row.icon,
                label: row.example,
              }))
            : COMMANDS.map((command) => ({
                key: command.id,
                icon: command.icon,
                label: command.example,
              }))
          ).map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => {
                onDraftChange(`${chip.label} `);
                textareaRef.current?.focus();
              }}
              className="rounded-full bg-white/[0.06] px-3 py-1.5 text-[12px] font-medium text-white/78 ring-1 ring-white/10 transition hover:bg-white/[0.1]"
            >
              {chip.icon} {chip.label}
            </button>
          ))}
        </div>
      ) : null}

      <div
        className={cn(
          "flex items-end gap-2 rounded-[22px] bg-white/[0.06] px-3 py-2 ring-1 ring-white/10",
          focused && "ring-[#8EC5FF]/40",
        )}
      >
        <textarea
          ref={textareaRef}
          rows={1}
          value={draft}
          disabled={disabled || sending}
          placeholder="민수: … · @git · @친추"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void submit();
            }
          }}
          className="max-h-[120px] min-h-[28px] flex-1 resize-none bg-transparent text-[15px] leading-snug text-white outline-none placeholder:text-white/35"
        />
        <button
          type="button"
          disabled={disabled || sending || !draft.trim()}
          onClick={() => void submit()}
          className="mb-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-[#FEE500] text-[#191919] transition active:scale-95 disabled:opacity-40"
          aria-label="보내기"
        >
          {sending ? (
            <span className="size-4 animate-pulse rounded-full bg-[#191919]/40" />
          ) : (
            <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
              <path d="M3.4 20.6 21 12 3.4 3.4l1.8 7.2L17 12l-11.8 1.4-1.8 7.2z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
