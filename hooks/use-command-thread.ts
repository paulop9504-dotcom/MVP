"use client";

import { useCallback, useEffect, useState } from "react";
import {
  dispatchMentionTurn,
  dispatchPlainText,
  dispatchWorkDiscovery,
} from "@/lib/commands/dispatch";
import { parseMentionInput } from "@/lib/commands/parse";
import type { ThreadMessage } from "@/lib/commands/types";
import { detectWorkDiscovery } from "@/lib/git/work-discovery";

const STORAGE_KEY = "mvp-thread-v2";

function readThread(): ThreadMessage[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as ThreadMessage[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeThread(messages: ThreadMessage[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
}

function hasRecentDiscovery(messages: ThreadMessage[]): boolean {
  return messages
    .slice(-3)
    .some((message) => message.wire?.kind === "work_discovery");
}

export function useCommandThread() {
  const [messages, setMessages] = useState<ThreadMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setMessages(readThread());
    setHydrated(true);
  }, []);

  const persist = useCallback((next: ThreadMessage[]) => {
    setMessages(next);
    writeThread(next);
  }, []);

  const appendMessages = useCallback((extra: ThreadMessage[]) => {
    setMessages((current) => {
      const next = [...current, ...extra];
      writeThread(next);
      return next;
    });
  }, []);

  const sendText = useCallback(async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      return false;
    }

    setSending(true);
    try {
      let nextBatch: ThreadMessage[] = [];

      setMessages((current) => {
        const parsed = parseMentionInput(trimmed);
        const turn = parsed
          ? dispatchMentionTurn(parsed, current)
          : dispatchPlainText(trimmed, current);

        nextBatch = [...turn];
        let next = [...current, ...turn];

        if (!parsed) {
          const discovery = detectWorkDiscovery(next);
          if (discovery && !hasRecentDiscovery(next)) {
            const discoveryMessage = dispatchWorkDiscovery(discovery);
            next = [...next, discoveryMessage];
            nextBatch = [...nextBatch, discoveryMessage];
          }
        }

        writeThread(next);
        return next;
      });

      return nextBatch.length > 0;
    } finally {
      setSending(false);
    }
  }, []);

  const appendAssistantNote = useCallback((text: string) => {
    appendMessages([
      {
        id: crypto.randomUUID(),
        role: "assistant",
        text,
        createdAt: new Date().toISOString(),
      },
    ]);
  }, [appendMessages]);

  const loadDemo = useCallback((lines: string[]) => {
    const seeded: ThreadMessage[] = lines.map((line) => {
      const teamMatch = line.match(/^(민수|철수|지연):\s*(.+)$/u);
      if (teamMatch) {
        return {
          id: crypto.randomUUID(),
          role: "member" as const,
          speaker: teamMatch[1],
          text: teamMatch[2]!.trim(),
          createdAt: new Date().toISOString(),
        };
      }
      return {
        id: crypto.randomUUID(),
        role: "user" as const,
        text: line,
        createdAt: new Date().toISOString(),
      };
    });
    persist(seeded);
  }, [persist]);

  const clearThread = useCallback(() => {
    persist([]);
  }, [persist]);

  return {
    messages,
    sending,
    hydrated,
    sendText,
    appendAssistantNote,
    loadDemo,
    clearThread,
  };
}
