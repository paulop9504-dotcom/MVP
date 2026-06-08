import { listManualRows } from "@/lib/commands/registry";
import type { ParsedMention } from "@/lib/commands/parse";
import type { ThreadMessage } from "@/lib/commands/types";
import { collectTeamContext, summarizeIssueFromContext } from "@/lib/git/context";
import {
  buildCodeExplain,
  DEMO_ISSUE_LIST,
  DEMO_PR_SUMMARY,
} from "@/lib/git/demo";
import { emptyWorkReportShell } from "@/lib/github/work-report";
import { parseGitSubcommand } from "@/lib/git/subcommands";

const TEAM_PREFIX = /^(민수|철수|지연):\s*(.+)$/u;

function createMessage(
  role: ThreadMessage["role"],
  text: string,
  extra?: Partial<ThreadMessage>,
): ThreadMessage {
  return {
    id: crypto.randomUUID(),
    role,
    text,
    createdAt: new Date().toISOString(),
    ...extra,
  };
}

function dispatchGit(
  parsed: ParsedMention,
  history: readonly ThreadMessage[],
): ThreadMessage {
  const { subcommand, topic } = parseGitSubcommand(parsed.query);
  const contextLines = collectTeamContext(history);

  switch (subcommand) {
    case "issue_list":
      return createMessage("assistant", "", { wire: DEMO_ISSUE_LIST });

    case "pr_summary":
      return createMessage("assistant", "", { wire: DEMO_PR_SUMMARY });

    case "code_explain":
      return createMessage("assistant", "", { wire: buildCodeExplain(topic) });

    case "work_report":
      return createMessage("assistant", "", { wire: emptyWorkReportShell() });

    case "issue_create":
    default: {
      const summary = summarizeIssueFromContext(contextLines);
      return createMessage("assistant", "최근 대화를 바탕으로 이슈 초안을 만들었어요.", {
        wire: {
          kind: "git_issue_draft",
          title: summary.title,
          description: summary.description,
          labels: summary.labels,
          sourceLines: contextLines.map((line) => `${line.speaker}: ${line.text}`),
        },
      });
    }
  }
}

export function dispatchMentionTurn(
  parsed: ParsedMention,
  history: readonly ThreadMessage[] = [],
): ThreadMessage[] {
  const userText = parsed.query
    ? `@${parsed.token} ${parsed.query}`
    : `@${parsed.token}`;

  const userMessage = createMessage("user", userText);

  switch (parsed.commandId) {
    case "manual":
      return [
        userMessage,
        createMessage("assistant", "", {
          wire: {
            kind: "manual",
            query: parsed.query,
            rows: listManualRows(),
          },
        }),
      ];

    case "friend_add":
      if (!parsed.query) {
        return [
          userMessage,
          createMessage(
            "assistant",
            "전화번호, 이메일, MVP ID 중 하나를 적어 주세요.\n예: @친추 sypark",
          ),
        ];
      }
      return [
        userMessage,
        createMessage("assistant", "", {
          wire: {
            kind: "friend_add",
            contact: parsed.query,
          },
        }),
      ];

    case "git":
      return [userMessage, dispatchGit(parsed, history)];

    default:
      return [
        userMessage,
        createMessage("assistant", "@설명서 로 호출어를 확인해 주세요."),
      ];
  }
}

export function dispatchPlainText(
  text: string,
  history: readonly ThreadMessage[] = [],
): ThreadMessage[] {
  const teamMatch = text.trim().match(TEAM_PREFIX);
  if (teamMatch) {
    return [
      createMessage("member", teamMatch[2]!.trim(), {
        speaker: teamMatch[1],
      }),
    ];
  }

  const userMessage = createMessage("user", text);
  return [
    userMessage,
    createMessage(
      "assistant",
      "팀 대화는 `민수: …` `철수: …` 형식으로 입력해 보세요.\nGit 작업은 @git",
    ),
  ];
}

export function dispatchWorkDiscovery(wire: import("@/lib/commands/types").WorkDiscoveryWire): ThreadMessage {
  return createMessage("assistant", "💡 대화에서 업무를 발견했어요", { wire });
}
