import { NextResponse } from "next/server";
import { githubConfigured } from "@/lib/github/env";
import { getGitHubAccessToken, getGitHubLogin } from "@/lib/github/session";
import { buildGitHubWorkReport, emptyWorkReportShell } from "@/lib/github/work-report";

export async function GET() {
  if (!githubConfigured()) {
    return NextResponse.json(emptyWorkReportShell());
  }

  const token = await getGitHubAccessToken();
  const login = await getGitHubLogin();

  if (!token || !login) {
    return NextResponse.json(emptyWorkReportShell(), { status: 401 });
  }

  try {
    const report = await buildGitHubWorkReport({
      accessToken: token,
      login,
    });
    return NextResponse.json(report);
  } catch (error) {
    return NextResponse.json(
      {
        ...emptyWorkReportShell(),
        error: error instanceof Error ? error.message : "work_report_failed",
      },
      { status: 500 },
    );
  }
}
