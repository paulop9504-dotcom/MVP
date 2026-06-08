export function hasGitHubPat(): boolean {
  return Boolean(process.env.GITHUB_PAT?.trim());
}

export function hasGitHubOAuth(): boolean {
  return Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
}

export function githubConfigured(): boolean {
  return Boolean(getDefaultRepoOptional()) && (hasGitHubOAuth() || hasGitHubPat());
}

/** @deprecated use githubConfigured */
export function githubOAuthConfigured(): boolean {
  return githubConfigured();
}

export function getGitHubPat(): string | null {
  const pat = process.env.GITHUB_PAT?.trim();
  return pat || null;
}

export function getGitHubClientId(): string {
  const id = process.env.GITHUB_CLIENT_ID;
  if (!id) {
    throw new Error("GITHUB_CLIENT_ID is not set");
  }
  return id;
}

export function getGitHubClientSecret(): string {
  const secret = process.env.GITHUB_CLIENT_SECRET;
  if (!secret) {
    throw new Error("GITHUB_CLIENT_SECRET is not set");
  }
  return secret;
}

function getDefaultRepoOptional(): string | null {
  const repo = process.env.GITHUB_DEFAULT_REPO?.trim();
  return repo || null;
}

export function getDefaultRepo(): string {
  const repo = getDefaultRepoOptional();
  if (!repo) {
    throw new Error("GITHUB_DEFAULT_REPO is not set (format: owner/repo)");
  }
  return repo;
}

export function getOAuthRedirectUri(origin: string): string {
  return process.env.GITHUB_OAUTH_REDIRECT_URI ?? `${origin}/api/auth/github/callback`;
}

export function parseRepo(full: string): { owner: string; repo: string } {
  const [owner, repo] = full.split("/");
  if (!owner || !repo) {
    throw new Error(`Invalid GITHUB_DEFAULT_REPO: ${full}`);
  }
  return { owner, repo };
}
