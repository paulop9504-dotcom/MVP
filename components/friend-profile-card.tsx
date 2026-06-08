"use client";

import { useCallback, useEffect, useState } from "react";
import {
  addFriend,
  isAlreadyFriend,
} from "@/lib/friends/store";
import {
  friendLookupErrorMessage,
  lookupFriendContact,
} from "@/lib/friends/lookup";
import type { FriendLookupResult } from "@/lib/friends/types";
import { cn } from "@/lib/utils";

const MATCHED_LABEL = {
  mvp_id: "MVP ID",
  phone: "전화번호",
  email: "이메일",
} as const;

type FriendProfileCardProps = {
  contact: string;
  onAdded: (displayName: string) => void;
  className?: string;
};

export function FriendProfileCard({
  contact,
  onAdded,
  className,
}: FriendProfileCardProps) {
  const [loading, setLoading] = useState(true);
  const [lookup, setLookup] = useState<FriendLookupResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [added, setAdded] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    setLookup(null);
    setAdded(false);

    const result = await lookupFriendContact(contact);
    if (!result) {
      setError(friendLookupErrorMessage());
      setLoading(false);
      return;
    }

    setLookup(result);
    setAdded(isAlreadyFriend(result.profile.userId));
    setLoading(false);
  }, [contact]);

  useEffect(() => {
    void load();
  }, [load]);

  const confirmAdd = () => {
    if (!lookup || added) {
      return;
    }
    setSubmitting(true);
    addFriend(lookup.profile);
    setAdded(true);
    onAdded(lookup.profile.displayName);
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div
        className={cn(
          "rounded-2xl bg-white/[0.04] px-4 py-5 text-[13px] text-white/55",
          className,
        )}
      >
        프로필 확인 중…
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn("space-y-2", className)}>
        <p className="text-[13px] text-amber-200/90">{error}</p>
        <button
          type="button"
          onClick={() => void load()}
          className="text-[12px] font-medium text-[#8EC5FF] underline-offset-2 hover:underline"
        >
          다시 확인
        </button>
      </div>
    );
  }

  if (!lookup) {
    return null;
  }

  const { profile, matchedBy } = lookup;
  const initial = profile.displayName.slice(0, 1);

  return (
    <div
      className={cn(
        "overflow-hidden rounded-3xl bg-[#1B1F27] shadow-[0_8px_32px_rgba(0,0,0,0.35)] ring-1 ring-white/10",
        className,
      )}
    >
      <div
        className="flex flex-col items-center px-5 pb-5 pt-8"
        style={{
          background: `linear-gradient(180deg, ${profile.avatarColor}22 0%, transparent 70%)`,
        }}
      >
        <div
          className="flex size-24 items-center justify-center rounded-full text-[32px] font-bold text-[#111]"
          style={{ backgroundColor: profile.avatarColor }}
        >
          {initial}
        </div>
        <p className="mt-4 text-[20px] font-semibold text-white">{profile.displayName}</p>
        <p className="mt-1 text-[13px] text-white/45">@{profile.mvpId}</p>
        {profile.statusMessage ? (
          <p className="mt-3 max-w-[16rem] text-center text-[13px] leading-relaxed text-white/62">
            {profile.statusMessage}
          </p>
        ) : null}
        <p className="mt-3 text-[11px] text-white/35">
          {MATCHED_LABEL[matchedBy]}로 찾음
        </p>
      </div>

      <div className="border-t border-white/[0.06] px-4 py-4">
        {added ? (
          <p className="text-center text-[14px] font-semibold text-[#8EC5FF]">
            이미 친구예요 ✓
          </p>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={confirmAdd}
            className="flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#FEE500] text-[15px] font-bold text-[#191919] transition active:scale-[0.99] disabled:opacity-60"
          >
            {submitting ? "추가 중…" : "친구 추가"}
          </button>
        )}
      </div>
    </div>
  );
}
