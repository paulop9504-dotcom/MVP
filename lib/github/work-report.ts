import { getDefaultRepo, parseRepo } from "@/lib/github/env";
import type { GitWorkReportWire, WorkReportEntry } from "@/lib/commands/types";

function startOfTodayIso(): string {
  const day = new Date();
  day.setHours(0, 0, 0, 0);
  return day.toISOString();
}

function isToday(iso: string | null | undefined): boolean {
  if (!iso) {
    return false;
  }
  return new Date(iso).getTime() >= new Date(startOfTodayIso()).getTime();
}

function ghHeaders(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function firstLine(message: string): string {
  return message.split("\n")[0]?.trim() || message.trim();
}

export async function buildGitHubWorkReport(input: {
  accessToken: string;
  login: string;
  repo?: string;
}): Promise<GitWorkReportWire> {
  const fullRepo = input.repo ?? getDefaultRepo();
  const { owner, repo } = parseRepo(fullRepo);
  const since = startOfTodayIso();
  const base = `https://api.github.com/repos/${owner}/${repo}`;
  const repoUrl = `https://github.com/${owner}/${repo}`;

  const [commitsRes, pullsRes, issuesRes] = await Promise.all([
    fetch(`${base}/commits?since=${encodeURIComponent(since)}&author=${input.login}&per_page=50`, {
      headers: ghHeaders(input.accessToken),
    }),
    fetch(`${base}/pulls?state=all&sort=updated&direction=desc&per_page=50`, {
      headers: ghHeaders(input.accessToken),
    }),
    fetch(`${base}/issues?state=closed&sort=updated&direction=desc&per_page=50`, {
      headers: ghHeaders(input.accessToken),
    }),
  ]);

  const commitRows =
    commitsRes.ok
      ? ((await commitsRes.json()) as Array<{
          sha: string;
          html_url: string;
          commit: { message: string; author: { date: string } };
        }>)
      : [];

  const pullRows =
    pullsRes.ok
      ? ((await pullsRes.json()) as Array<{
          number: number;
          title: string;
          html_url: string;
          updated_at: string;
          merged_at: string | null;
          user: { login: string };
        }>)
      : [];

  const issueRows =
    issuesRes.ok
      ? ((await issuesRes.json()) as Array<{
          number: number;
          title: string;
          html_url: string;
          closed_at: string | null;
          pull_request?: unknown;
        }>)
      : [];

  const commitEntries: WorkReportEntry[] = commitRows.map((row) => ({
    id: row.sha,
    title: firstLine(row.commit.message),
    meta: row.sha.slice(0, 7),
    url: row.html_url,
  }));

  const prEntries: WorkReportEntry[] = pullRows
    .filter((row) => isToday(row.merged_at ?? row.updated_at))
    .map((row) => ({
      id: String(row.number),
      title: row.title,
      meta: `#${row.number} · @${row.user.login}`,
      url: row.html_url,
    }));

  const issueEntries: WorkReportEntry[] = issueRows
    .filter((row) => !row.pull_request && isToday(row.closed_at))
    .map((row) => ({
      id: String(row.number),
      title: row.title,
      meta: `#${row.number} closed`,
      url: row.html_url,
    }));

  const highlights = [
    ...commitEntries.slice(0, 2).map((row) => row.title),
    ...prEntries.slice(0, 1).map((row) => `PR ${row.meta} ${row.title}`),
    ...issueEntries.slice(0, 1).map((row) => `이슈 ${row.meta}`),
  ].slice(0, 3);

  if (highlights.length === 0) {
    highlights.push(`오늘 ${fullRepo} 활동 없음 — 레포에서 첫 커밋을 시작해 보세요.`);
  }

  return {
    kind: "git_work_report",
    commits: commitEntries.length,
    prs: prEntries.length,
    issuesClosed: issueEntries.length,
    highlights,
    entries: {
      commits: commitEntries,
      prs: prEntries,
      issues: issueEntries,
    },
    repo: fullRepo,
    repoUrl,
    isLive: true,
  };
}

export function emptyWorkReportShell(repo?: string): GitWorkReportWire {
  const fullRepo = repo ?? "paulop9504-dotcom/MVP";
  const { owner, name } = fullRepo.includes("/")
    ? { owner: fullRepo.split("/")[0]!, name: fullRepo.split("/")[1]! }
    : { owner: "paulop9504-dotcom", name: "MVP" };

  return {
    kind: "git_work_report",
    commits: 0,
    prs: 0,
    issuesClosed: 0,
    highlights: ["GitHub 연결 후 오늘 실제 활동을 불러옵니다."],
    entries: { commits: [], prs: [], issues: [] },
    repo: fullRepo,
    repoUrl: `https://github.com/${owner}/${name}`,
    isLive: false,
  };
}
