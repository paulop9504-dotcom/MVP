import { NextResponse } from "next/server";
import {
  exchangeCodeForToken,
  fetchGitHubUser,
} from "@/lib/github/api";
import {
  getGitHubClientId,
  getGitHubClientSecret,
  getOAuthRedirectUri,
  githubOAuthConfigured,
} from "@/lib/github/env";
import { consumeOAuthState, setGitHubSession } from "@/lib/github/session";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const origin = url.origin;

  if (!githubOAuthConfigured() || !code || !state) {
    return NextResponse.redirect(`${origin}/?github=error`);
  }

  const validState = await consumeOAuthState(state);
  if (!validState) {
    return NextResponse.redirect(`${origin}/?github=state`);
  }

  try {
    const accessToken = await exchangeCodeForToken({
      code,
      redirectUri: getOAuthRedirectUri(origin),
      clientId: getGitHubClientId(),
      clientSecret: getGitHubClientSecret(),
    });
    const user = await fetchGitHubUser(accessToken);
    await setGitHubSession({ accessToken, login: user.login });
    return NextResponse.redirect(`${origin}/?github=connected`);
  } catch {
    return NextResponse.redirect(`${origin}/?github=error`);
  }
}
