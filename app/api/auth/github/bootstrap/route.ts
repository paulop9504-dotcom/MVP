import { NextResponse } from "next/server";
import { fetchGitHubUser } from "@/lib/github/api";
import { getGitHubPat, githubConfigured } from "@/lib/github/env";
import { getGitHubAccessToken, setGitHubSession } from "@/lib/github/session";

/** PAT 또는 기존 토큰으로 세션 쿠키 발급 — 로컬 개발용 */
export async function GET(request: Request) {
  const origin = new URL(request.url).origin;

  if (!githubConfigured()) {
    return NextResponse.redirect(`${origin}/?github=error`);
  }

  const existing = await getGitHubAccessToken();
  if (existing) {
    try {
      const user = await fetchGitHubUser(existing);
      await setGitHubSession({ accessToken: existing, login: user.login });
      return NextResponse.redirect(`${origin}/?github=connected`);
    } catch {
      /* fall through to PAT */
    }
  }

  const pat = getGitHubPat();
  if (!pat) {
    return NextResponse.redirect(`${origin}/?github=error`);
  }

  try {
    const user = await fetchGitHubUser(pat);
    await setGitHubSession({ accessToken: pat, login: user.login });
    return NextResponse.redirect(`${origin}/?github=connected`);
  } catch {
    return NextResponse.redirect(`${origin}/?github=error`);
  }
}
