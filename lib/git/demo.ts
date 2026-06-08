import type {
  GitCodeExplainWire,
  GitIssueListWire,
  GitPrSummaryWire,
  GitWorkReportWire,
} from "@/lib/commands/types";

export const DEMO_ISSUE_LIST: GitIssueListWire = {
  kind: "git_issue_list",
  issues: [
    { number: 18, title: "로그인 성능 개선", state: "open", assignee: "철수" },
    { number: 12, title: "JWT refresh 만료 처리", state: "open", assignee: "민수" },
    { number: 9, title: "캐시 무효화 정책", state: "closed", assignee: "나" },
  ],
};

export const DEMO_PR_SUMMARY: GitPrSummaryWire = {
  kind: "git_pr_summary",
  items: [
    {
      number: 42,
      title: "fix: login refresh pipeline",
      bullets: ["로그인 로직 개선", "API 중복 제거", "테스트 12개 추가"],
    },
    {
      number: 39,
      title: "chore: auth middleware cleanup",
      bullets: ["auth 미들웨어 정리", "타입 안전성 보강"],
    },
  ],
};

/** @deprecated use emptyWorkReportShell — UI fetches live report */
export const DEMO_WORK_REPORT: GitWorkReportWire = {
  kind: "git_work_report",
  commits: 0,
  prs: 0,
  issuesClosed: 0,
  highlights: ["GitHub 연결 후 실제 데이터를 불러옵니다."],
  entries: { commits: [], prs: [], issues: [] },
  repo: "paulop9504-dotcom/MVP",
  repoUrl: "https://github.com/paulop9504-dotcom/MVP",
  isLive: false,
};

export function buildCodeExplain(topic: string): GitCodeExplainWire {
  const key = topic.toLowerCase();
  if (key.includes("auth") || key.includes("로그인")) {
    return {
      kind: "git_code_explain",
      topic: "auth",
      summary: "레포 기준 auth는 middleware → session → refresh 3층으로 나뉩니다.",
      sections: [
        {
          title: "middleware.ts",
          body: "요청마다 JWT 검증. 만료 시 refresh 큐로 넘깁니다.",
        },
        {
          title: "lib/auth/session.ts",
          body: "세션 쿠키 + user context. SSR/Route Handler 공용.",
        },
        {
          title: "lib/auth/refresh.ts",
          body: "refresh token rotation. 중복 API 호출 방지 큐 포함.",
        },
      ],
    };
  }

  return {
    kind: "git_code_explain",
    topic: topic || "repo",
    summary: `"${topic}" 관련 파일을 레포에서 찾아 요약했습니다.`,
    sections: [
      { title: "탐색 결과", body: "연관 모듈 4개 · 최근 변경 2일 전" },
      { title: "다음 질문", body: "@git auth 구조 설명해줘 처럼 범위를 좁혀 주세요." },
    ],
  };
}
