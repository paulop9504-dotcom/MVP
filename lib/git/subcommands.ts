export type GitSubcommand =
  | "issue_create"
  | "issue_list"
  | "pr_summary"
  | "code_explain"
  | "work_report";

export function parseGitSubcommand(query: string): {
  subcommand: GitSubcommand;
  topic: string;
} {
  const q = query.trim().toLowerCase();

  if (!q || q === "이슈 생성" || q.includes("이슈 생성")) {
    return { subcommand: "issue_create", topic: "" };
  }
  if (q.includes("이슈 조회") || q === "이슈") {
    return { subcommand: "issue_list", topic: "" };
  }
  if (q.includes("pr") || q.includes("풀리퀘") || q.includes("최근 pr")) {
    return { subcommand: "pr_summary", topic: query.replace(/pr\s*요약|최근\s*pr\s*설명해줘?/giu, "").trim() };
  }
  if (
    q.includes("코드") ||
    q.includes("구조") ||
    q.includes("설명") ||
    q.includes("질문")
  ) {
    const topic = query
      .replace(/@?git\s*/giu, "")
      .replace(/코드\s*(설명|질문)?/giu, "")
      .replace(/구조\s*설명해줘?/giu, "")
      .trim();
    return { subcommand: "code_explain", topic: topic || "auth" };
  }
  if (q.includes("오늘") || q.includes("작업 보고") || q.includes("뭐했")) {
    return { subcommand: "work_report", topic: "" };
  }

  return { subcommand: "issue_create", topic: query };
}
