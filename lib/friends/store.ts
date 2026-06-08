"use client";

import type { FriendProfile, StoredFriend } from "@/lib/friends/types";

const STORAGE_KEY = "mvp-friends-v1";

function readRaw(): StoredFriend[] {
  if (typeof window === "undefined") {
    return [];
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as StoredFriend[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function listFriends(): StoredFriend[] {
  return readRaw();
}

export function isAlreadyFriend(userId: string): boolean {
  return readRaw().some((friend) => friend.userId === userId);
}

export function addFriend(profile: FriendProfile): StoredFriend {
  const next: StoredFriend = {
    userId: profile.userId,
    mvpId: profile.mvpId,
    displayName: profile.displayName,
    addedAt: new Date().toISOString(),
  };

  const current = readRaw().filter((friend) => friend.userId !== profile.userId);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify([next, ...current]));
  return next;
}
