import type { ThreadMessage } from "@/lib/commands/types";
import type { WorkDiscoveryWire } from "@/lib/commands/types";

export function detectWorkDiscovery(
  messages: readonly ThreadMessage[],
): WorkDiscoveryWire | null {
  const recent = messages
    .filter((message) => message.role === "member" || message.role === "user")
    .slice(-6);

  const minsu = recent.find(
    (message) =>
      message.speaker === "민수" &&
      /로그인|ux|개선|필요|버그|느림/iu.test(message.text),
  );
  const cheolsu = recent.find(
    (message) =>
      message.speaker === "철수" &&
      /다음\s*주|까지|하겠|담당|진행/iu.test(message.text),
  );

  if (!minsu) {
    return null;
  }

  const title = /ux|개선/iu.test(minsu.text)
    ? "로그인 UX 개선"
    : /느림|성능/iu.test(minsu.text)
      ? "로그인 성능 개선"
      : "로그인 관련 작업";

  return {
    kind: "work_discovery",
    title,
    assignee: cheolsu ? "철수" : "미정",
    dueLabel: cheolsu && /다음\s*주/iu.test(cheolsu.text) ? "다음 주" : "미정",
    project: "로그인",
    sourceLines: recent.map(
      (message) => `${message.speaker ?? "나"}: ${message.text}`,
    ),
  };
}
