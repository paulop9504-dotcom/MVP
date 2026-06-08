import type { GitIssueDraftWire, WorkDiscoveryWire } from "@/lib/commands/types";

export function formatWorkDiscoveryIssueBody(wire: WorkDiscoveryWire): string {
  return [
    "## 업무 발견",
    `- **담당**: ${wire.assignee}`,
    `- **마감**: ${wire.dueLabel}`,
    `- **프로젝트**: ${wire.project}`,
    "",
    "## 근거 대화",
    ...wire.sourceLines.map((line) => `- ${line}`),
    "",
    "_MVP 채팅 → Git 자동 변환_",
  ].join("\n");
}

export function labelsForDraft(wire: GitIssueDraftWire): string[] {
  return wire.labels.length > 0 ? wire.labels : ["from-chat"];
}

export function labelsForDiscovery(wire: WorkDiscoveryWire): string[] {
  const labels = ["from-chat", "work-discovery"];
  if (wire.project) {
    labels.push(wire.project.toLowerCase().replace(/\s+/g, "-"));
  }
  return labels;
}
