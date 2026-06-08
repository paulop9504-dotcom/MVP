import type { FriendProfile } from "@/lib/friends/types";

/** 데모용 프로필 디렉터리 — 실서비스 시 API로 교체 */
export const DEMO_DIRECTORY: readonly FriendProfile[] = [
  {
    userId: "u-sypark",
    mvpId: "sypark",
    displayName: "박서연",
    statusMessage: "오늘도 화이팅",
    avatarColor: "#FEE500",
    emailLower: "sypark@gmail.com",
    phone: "010-1111-2222",
  },
  {
    userId: "u-minsu",
    mvpId: "minsu",
    displayName: "김민수",
    statusMessage: "운동 갈 사람",
    avatarColor: "#4A90E2",
    emailLower: "minsu@kakao.com",
    phone: "010-2222-3333",
  },
  {
    userId: "u-jiyeon",
    mvpId: "jiyeon",
    displayName: "이지연",
    statusMessage: "여행 계획 중 ✈️",
    avatarColor: "#E94B8C",
    emailLower: "friend@gmail.com",
    phone: "010-3333-4444",
  },
];
