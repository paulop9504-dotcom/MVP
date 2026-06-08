import assert from "node:assert/strict";
import {
  formatWorkDiscoveryIssueBody,
  labelsForDiscovery,
} from "../lib/github/format-issue";

const body = formatWorkDiscoveryIssueBody({
  kind: "work_discovery",
  title: "로그인 UX 개선",
  assignee: "철수",
  dueLabel: "다음 주",
  project: "로그인",
  sourceLines: ["민수: 로그인 UX 개선 필요", "철수: 다음주까지 하겠습니다"],
});

assert.match(body, /철수/);
assert.match(body, /다음 주/);
assert.ok(labelsForDiscovery({
  kind: "work_discovery",
  title: "t",
  assignee: "a",
  dueLabel: "d",
  project: "로그인",
  sourceLines: [],
}).includes("work-discovery"));

console.log("MVP github format test: PASS");
