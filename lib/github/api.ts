import { getDefaultRepo, parseRepo } from "@/lib/github/env";

type GitHubIssue = {
  number: number;
  title: string;
  state: string;
  html_url: string;
  assignees: Array<{ login: string }>;
};

export async function exchangeCodeForToken(input: {
  code: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
}): Promise<string> {
  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      client_id: input.clientId,
      client_secret: input.clientSecret,
      code: input.code,
      redirect_uri: input.redirectUri,
    }),
  });

  const data = (await response.json()) as {
    access_token?: string;
    error?: string;
    error_description?: string;
  };

  if (!response.ok || !data.access_token) {
    throw new Error(data.error_description ?? data.error ?? "GitHub token exchange failed");
  }

  return data.access_token;
}

export async function fetchGitHubUser(accessToken: string): Promise<{ login: string }> {
  const response = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load GitHub user profile");
  }

  return (await response.json()) as { login: string };
}

export async function createGitHubIssue(input: {
  accessToken: string;
  title: string;
  body: string;
  labels?: string[];
  repo?: string;
}): Promise<GitHubIssue> {
  const fullRepo = input.repo ?? getDefaultRepo();
  const { owner, repo } = parseRepo(fullRepo);

  const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/issues`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${input.accessToken}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      title: input.title,
      body: input.body,
      labels: input.labels ?? ["from-chat"],
    }),
  });

  const data = (await response.json()) as GitHubIssue & { message?: string };
  if (!response.ok) {
    throw new Error(data.message ?? "Failed to create GitHub issue");
  }

  return data;
}

export async function listGitHubIssues(input: {
  accessToken: string;
  repo?: string;
  state?: "open" | "closed" | "all";
}): Promise<GitHubIssue[]> {
  const fullRepo = input.repo ?? getDefaultRepo();
  const { owner, repo } = parseRepo(fullRepo);
  const state = input.state ?? "open";

  const response = await fetch(
    `https://api.github.com/repos/${owner}/${repo}/issues?state=${state}&per_page=10`,
    {
      headers: {
        Authorization: `Bearer ${input.accessToken}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    },
  );

  if (!response.ok) {
    const data = (await response.json()) as { message?: string };
    throw new Error(data.message ?? "Failed to list GitHub issues");
  }

  const rows = (await response.json()) as Array<GitHubIssue & { pull_request?: unknown }>;
  return rows.filter((row) => !row.pull_request);
}
