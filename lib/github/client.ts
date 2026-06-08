export type GitHubSessionState = {
  configured: boolean;
  connected: boolean;
  login: string | null;
  repo: string | null;
};

export async function fetchGitHubSession(): Promise<GitHubSessionState> {
  const response = await fetch("/api/auth/github/session", { cache: "no-store" });
  return (await response.json()) as GitHubSessionState;
}

export async function logoutGitHub(): Promise<void> {
  await fetch("/api/auth/github/logout", { method: "POST" });
}

export type CreateIssueInput = {
  title: string;
  description: string;
  labels?: string[];
};

export type CreateIssueResult = {
  number: number;
  title: string;
  url: string;
};

export async function createGitHubIssueClient(
  input: CreateIssueInput,
): Promise<CreateIssueResult> {
  const response = await fetch("/api/github/issues", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  const data = (await response.json()) as CreateIssueResult & { error?: string };
  if (!response.ok) {
    if (data.error === "not_connected") {
      window.location.href = "/api/auth/github";
      throw new Error("GitHub 연결이 필요합니다");
    }
    throw new Error(data.error ?? "이슈 생성에 실패했습니다");
  }

  return data;
}

export type ListedIssue = {
  number: number;
  title: string;
  state: string;
  assignee?: string;
  url?: string;
};

export type WorkReportPayload = {
  kind: "git_work_report";
  commits: number;
  prs: number;
  issuesClosed: number;
  highlights: string[];
  entries: {
    commits: Array<{ id: string; title: string; meta?: string; url: string }>;
    prs: Array<{ id: string; title: string; meta?: string; url: string }>;
    issues: Array<{ id: string; title: string; meta?: string; url: string }>;
  };
  repo: string;
  repoUrl: string;
  isLive: boolean;
};

export async function fetchWorkReportClient(): Promise<WorkReportPayload> {
  const response = await fetch("/api/github/work-report", { cache: "no-store" });
  return (await response.json()) as WorkReportPayload;
}

export async function listGitHubIssuesClient(): Promise<ListedIssue[]> {
  const response = await fetch("/api/github/issues", { cache: "no-store" });
  const data = (await response.json()) as { issues?: ListedIssue[]; error?: string };
  if (!response.ok) {
    return [];
  }
  return data.issues ?? [];
}
