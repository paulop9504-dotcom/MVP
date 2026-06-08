import assert from "node:assert/strict";
import { dispatchMentionTurn, dispatchPlainText } from "../lib/commands/dispatch";
import { parseMentionInput } from "../lib/commands/parse";
import { detectWorkDiscovery } from "../lib/git/work-discovery";

const history = [
  {
    id: "1",
    role: "member" as const,
    speaker: "민수",
    text: "로그인 느림",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    role: "user" as const,
    text: "캐시 문제 같은데",
    createdAt: new Date().toISOString(),
  },
];

const git = parseMentionInput("@git");
assert.ok(git);
const gitTurn = dispatchMentionTurn(git!, history);
assert.equal(gitTurn[1]!.wire?.kind, "git_issue_draft");

const pr = parseMentionInput("@git PR 요약");
assert.ok(pr);
assert.equal(dispatchMentionTurn(pr!, history)[1]!.wire?.kind, "git_pr_summary");

const team = dispatchPlainText("민수: 로그인 UX 개선 필요");
assert.equal(team[0]!.role, "member");
assert.equal(team[0]!.speaker, "민수");

const discoveryHistory = [
  ...team,
  {
    id: "3",
    role: "member" as const,
    speaker: "철수",
    text: "다음주까지 하겠습니다",
    createdAt: new Date().toISOString(),
  },
];
const discovery = detectWorkDiscovery(discoveryHistory);
assert.ok(discovery);
assert.equal(discovery!.assignee, "철수");

console.log("MVP git cycle test: PASS");
