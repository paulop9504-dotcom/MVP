import { DEMO_DIRECTORY } from "@/lib/friends/demo-directory";
import type { FriendLookupResult } from "@/lib/friends/types";

function normalizePhone(value: string): string {
  return value.replace(/\D/g, "");
}

function normalizeContact(raw: string): string {
  return raw.trim().toLowerCase();
}

export async function lookupFriendContact(
  rawContact: string,
): Promise<FriendLookupResult | null> {
  const contact = normalizeContact(rawContact);
  if (!contact) {
    return null;
  }

  await new Promise((resolve) => setTimeout(resolve, 420));

  const byId = DEMO_DIRECTORY.find(
    (profile) => profile.mvpId.toLowerCase() === contact,
  );
  if (byId) {
    return { profile: byId, matchedBy: "mvp_id" };
  }

  const byEmail = DEMO_DIRECTORY.find(
    (profile) => profile.emailLower?.toLowerCase() === contact,
  );
  if (byEmail) {
    return { profile: byEmail, matchedBy: "email" };
  }

  const phoneDigits = normalizePhone(contact);
  if (phoneDigits.length >= 10) {
    const byPhone = DEMO_DIRECTORY.find(
      (profile) => normalizePhone(profile.phone ?? "") === phoneDigits,
    );
    if (byPhone) {
      return { profile: byPhone, matchedBy: "phone" };
    }
  }

  return null;
}

export function friendLookupErrorMessage(): string {
  return "등록된 사용자를 찾지 못했어요. MVP ID · 전화 · 이메일을 다시 확인해 주세요.";
}
