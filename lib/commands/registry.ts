import type { CommandDefinition, ManualRow } from "@/lib/commands/types";

export const COMMANDS: readonly CommandDefinition[] = [
  {
    id: "git",
    token: "git",
    aliases: ["git"],
    title: "Git 협업",
    icon: "🔀",
    hint: "대화 → 이슈·PR·코드·보고서",
    example: "@git 이슈 생성",
  },
  {
    id: "manual",
    token: "설명서",
    aliases: ["설명서", "manual", "help", "도움말"],
    title: "호출어 설명서",
    icon: "📖",
    hint: "쓸 수 있는 @ 호출어 보기",
    example: "@설명서",
  },
  {
    id: "friend_add",
    token: "친추",
    aliases: ["친추", "친구추가", "친구", "friend"],
    title: "친구 추가",
    icon: "👤",
    hint: "프로필 확인 후 친구 추가",
    example: "@친추 sypark",
  },
] as const;

export const GIT_MANUAL_ROWS: ManualRow[] = [
  {
    token: "git 이슈 생성",
    title: "대화 → GitHub 이슈",
    icon: "📌",
    example: "@git",
    description: "최근 팀 대화를 요약해 이슈 초안 생성",
  },
  {
    token: "git 이슈 조회",
    title: "열린 이슈 보기",
    icon: "📋",
    example: "@git 이슈 조회",
    description: "연결된 레포 이슈 목록",
  },
  {
    token: "git PR 요약",
    title: "최근 PR 요약",
    icon: "🔀",
    example: "@git PR 요약",
    description: "머지·리뷰 중인 PR bullet 요약",
  },
  {
    token: "git 코드 설명",
    title: "레포 코드 설명",
    icon: "🧠",
    example: "@git auth 구조 설명해줘",
    description: "레포 분석 후 구조 설명",
  },
  {
    token: "git 오늘 작업 보고서",
    title: "오늘 한 일",
    icon: "📊",
    example: "@git 오늘 뭐했지?",
    description: "커밋·PR·이슈 집계",
  },
];

export function listManualRows(): ManualRow[] {
  return [
    ...GIT_MANUAL_ROWS,
    ...COMMANDS.filter((command) => command.id !== "manual" && command.id !== "git").map(
      (command) => ({
        token: command.token,
        title: command.title,
        icon: command.icon,
        example: command.example,
        description: command.hint,
      }),
    ),
  ];
}
