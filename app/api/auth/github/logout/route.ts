import { NextResponse } from "next/server";
import { clearGitHubSession } from "@/lib/github/session";

export async function POST() {
  await clearGitHubSession();
  return NextResponse.json({ ok: true });
}
