import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import {
  getGitHubClientId,
  getOAuthRedirectUri,
  hasGitHubOAuth,
  hasGitHubPat,
} from "@/lib/github/env";
import { setOAuthState } from "@/lib/github/session";

export async function GET(request: Request) {
  const origin = new URL(request.url).origin;

  if (hasGitHubPat()) {
    return NextResponse.redirect(`${origin}/api/auth/github/bootstrap`);
  }

  if (!hasGitHubOAuth()) {
    return NextResponse.json(
      {
        error:
          "GitHub not configured. Set GITHUB_PAT or GITHUB_CLIENT_ID + GITHUB_CLIENT_SECRET + GITHUB_DEFAULT_REPO.",
      },
      { status: 503 },
    );
  }

  const state = randomBytes(16).toString("hex");
  await setOAuthState(state);

  const params = new URLSearchParams({
    client_id: getGitHubClientId(),
    redirect_uri: getOAuthRedirectUri(origin),
    scope: "repo",
    state,
  });

  return NextResponse.redirect(`https://github.com/login/oauth/authorize?${params.toString()}`);
}
