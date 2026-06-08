export type CommandId = "manual" | "friend_add" | "git";

export type CommandDefinition = {
  id: CommandId;
  token: string;
  aliases: readonly string[];
  title: string;
  icon: string;
  hint: string;
  example: string;
};

export type ManualRow = {
  token: string;
  title: string;
  icon: string;
  example: string;
  description: string;
};

export type MessageRole = "user" | "assistant" | "member";

export type ThreadMessage = {
  id: string;
  role: MessageRole;
  text: string;
  createdAt: string;
  speaker?: string;
  wire?: CommandWire;
};

export type FriendAddWire = {
  kind: "friend_add";
  contact: string;
};

export type ManualWire = {
  kind: "manual";
  query: string;
  rows: ManualRow[];
};

export type GitIssueDraftWire = {
  kind: "git_issue_draft";
  title: string;
  description: string;
  labels: string[];
  sourceLines: string[];
};

export type GitIssueListWire = {
  kind: "git_issue_list";
  issues: Array<{ number: number; title: string; state: string; assignee?: string }>;
};

export type GitPrSummaryWire = {
  kind: "git_pr_summary";
  items: Array<{ number: number; title: string; bullets: string[] }>;
};

export type GitCodeExplainWire = {
  kind: "git_code_explain";
  topic: string;
  summary: string;
  sections: Array<{ title: string; body: string }>;
};

export type WorkReportEntry = {
  id: string;
  title: string;
  meta?: string;
  url: string;
};

export type GitWorkReportWire = {
  kind: "git_work_report";
  commits: number;
  prs: number;
  issuesClosed: number;
  highlights: string[];
  entries: {
    commits: WorkReportEntry[];
    prs: WorkReportEntry[];
    issues: WorkReportEntry[];
  };
  repo: string;
  repoUrl: string;
  isLive: boolean;
};

export type WorkDiscoveryWire = {
  kind: "work_discovery";
  title: string;
  assignee: string;
  dueLabel: string;
  project: string;
  sourceLines: string[];
};

export type CommandWire =
  | FriendAddWire
  | ManualWire
  | GitIssueDraftWire
  | GitIssueListWire
  | GitPrSummaryWire
  | GitCodeExplainWire
  | GitWorkReportWire
  | WorkDiscoveryWire;
