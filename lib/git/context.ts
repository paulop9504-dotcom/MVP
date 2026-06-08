import type { ThreadMessage } from "@/lib/commands/types";

export type ChatContextLine = {
  speaker: string;
  text: string;
};

export function collectTeamContext(messages: readonly ThreadMessage[]): ChatContextLine[] {
  return messages
    .filter((message) => message.role === "member" || message.role === "user")
    .slice(-8)
    .map((message) => ({
      speaker: message.speaker ?? (message.role === "user" ? "나" : "팀원"),
      text: message.text,
    }));
}

export function summarizeIssueFromContext(lines: ChatContextLine[]): {
  title: string;
  description: string;
  labels: string[];
} {
  const joined = lines.map((line) => `${line.speaker}: ${line.text}`).join("\n");
  const lower = joined.toLowerCase();

  let title = "팀 대화 기반 작업";
  if (lower.includes("로그인") && (lower.includes("느림") || lower.includes("성능") || lower.includes("ux"))) {
    title = "로그인 성능 개선";
  } else if (lower.includes("로그인")) {
    title = "로그인 UX 개선";
  } else if (lower.includes("캐시")) {
    title = "캐시 관련 버그 수정";
  }

  const description = [
    "## 대화 요약",
    ...lines.map((line) => `- **${line.speaker}**: ${line.text}`),
    "",
    "_@git 이슈 생성으로 자동 작성됨_",
  ].join("\n");

  const labels = ["from-chat"];
  if (lower.includes("로그인")) {
    labels.push("login");
  }
  if (lower.includes("캐시")) {
    labels.push("cache");
  }

  return { title, description, labels };
}
