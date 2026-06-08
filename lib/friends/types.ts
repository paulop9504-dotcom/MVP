export type FriendProfile = {
  userId: string;
  mvpId: string;
  displayName: string;
  statusMessage: string;
  avatarColor: string;
  emailLower?: string;
  phone?: string;
};

export type FriendLookupResult = {
  profile: FriendProfile;
  matchedBy: "mvp_id" | "phone" | "email";
};

export type StoredFriend = {
  userId: string;
  mvpId: string;
  displayName: string;
  addedAt: string;
};
