import { cookies } from "next/headers";
import { fetchGitHubUser } from "@/lib/github/api";
import { getGitHubPat } from "@/lib/github/env";

const TOKEN_COOKIE = "mvp_gh_token";
const LOGIN_COOKIE = "mvp_gh_login";
const STATE_COOKIE = "mvp_gh_oauth_state";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

export async function getGitHubAccessToken(): Promise<string | null> {
  const jar = await cookies();
  const fromCookie = jar.get(TOKEN_COOKIE)?.value;
  if (fromCookie) {
    return fromCookie;
  }
  return getGitHubPat();
}

export async function getGitHubLogin(): Promise<string | null> {
  const jar = await cookies();
  const fromCookie = jar.get(LOGIN_COOKIE)?.value;
  if (fromCookie) {
    return fromCookie;
  }

  const envLogin = process.env.GITHUB_LOGIN?.trim();
  if (envLogin) {
    return envLogin;
  }

  const pat = getGitHubPat();
  if (!pat) {
    return null;
  }

  try {
    const user = await fetchGitHubUser(pat);
    return user.login;
  } catch {
    return null;
  }
}

export async function setGitHubSession(input: {
  accessToken: string;
  login: string;
}) {
  const jar = await cookies();
  jar.set(TOKEN_COOKIE, input.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
  jar.set(LOGIN_COOKIE, input.login, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export async function clearGitHubSession() {
  const jar = await cookies();
  jar.delete(TOKEN_COOKIE);
  jar.delete(LOGIN_COOKIE);
}

export async function setOAuthState(state: string) {
  const jar = await cookies();
  jar.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
}

export async function consumeOAuthState(candidate: string): Promise<boolean> {
  const jar = await cookies();
  const stored = jar.get(STATE_COOKIE)?.value;
  jar.delete(STATE_COOKIE);
  return Boolean(stored && stored === candidate);
}
