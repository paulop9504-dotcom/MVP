import { COMMANDS } from "@/lib/commands/registry";
import type { CommandId } from "@/lib/commands/types";

const MENTION_PATTERN = /^@(\S+)(?:\s+([\s\S]*))?$/u;

export type ParsedMention = {
  commandId: CommandId;
  token: string;
  query: string;
};

export function parseMentionInput(text: string): ParsedMention | null {
  const trimmed = text.trim();
  const match = trimmed.match(MENTION_PATTERN);
  if (!match) {
    return null;
  }

  const rawToken = match[1]!.toLowerCase();
  const query = (match[2] ?? "").trim();

  for (const command of COMMANDS) {
    if (
      command.token.toLowerCase() === rawToken ||
      command.aliases.some((alias) => alias.toLowerCase() === rawToken)
    ) {
      return {
        commandId: command.id,
        token: command.token,
        query,
      };
    }
  }

  return null;
}

export function isMentionDraft(text: string): boolean {
  return text.trimStart().startsWith("@");
}
