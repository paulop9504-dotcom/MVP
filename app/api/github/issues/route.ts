import { NextResponse } from "next/server";
import { createGitHubIssue, listGitHubIssues } from "@/lib/github/api";
import { githubOAuthConfigured } from "@/lib/github/env";
import { getGitHubAccessToken } from "@/lib/github/session";

export async function GET() {
  if (!githubOAuthConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const token = await getGitHubAccessToken();
  if (!token) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }

  try {
    const issues = await listGitHubIssues({ accessToken: token });
    return NextResponse.json({
      issues: issues.map((issue) => ({
        number: issue.number,
        title: issue.title,
        state: issue.state,
        assignee: issue.assignees[0]?.login,
        url: issue.html_url,
      })),
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "list_failed" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!githubOAuthConfigured()) {
    return NextResponse.json({ error: "not_configured" }, { status: 503 });
  }

  const token = await getGitHubAccessToken();
  if (!token) {
    return NextResponse.json({ error: "not_connected" }, { status: 401 });
  }

  const body = (await request.json()) as {
    title?: string;
    description?: string;
    labels?: string[];
  };

  if (!body.title?.trim() || !body.description?.trim()) {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }

  try {
    const issue = await createGitHubIssue({
      accessToken: token,
      title: body.title.trim(),
      body: body.description.trim(),
      labels: body.labels,
    });

    return NextResponse.json({
      number: issue.number,
      title: issue.title,
      url: issue.html_url,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "create_failed" },
      { status: 500 },
    );
  }
}
