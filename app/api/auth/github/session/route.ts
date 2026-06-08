import { NextResponse } from "next/server";
import {
  getDefaultRepo,
  githubConfigured,
  hasGitHubOAuth,
  hasGitHubPat,
} from "@/lib/github/env";
import { getGitHubAccessToken, getGitHubLogin } from "@/lib/github/session";

export async function GET() {
  const configured = githubConfigured();
  const token = configured ? await getGitHubAccessToken() : null;
  const login = configured ? await getGitHubLogin() : null;

  return NextResponse.json({
    configured,
    connected: Boolean(token),
    login,
    repo: configured ? getDefaultRepo() : null,
    mode: hasGitHubPat() ? "pat" : hasGitHubOAuth() ? "oauth" : null,
  });
}
