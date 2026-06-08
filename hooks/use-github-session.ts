"use client";

import { useCallback, useEffect, useState } from "react";
import {
  fetchGitHubSession,
  logoutGitHub,
  type GitHubSessionState,
} from "@/lib/github/client";

export function useGitHubSession() {
  const [session, setSession] = useState<GitHubSessionState>({
    configured: false,
    connected: false,
    login: null,
    repo: null,
  });
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setSession(await fetchGitHubSession());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const connect = useCallback(() => {
    window.location.href = "/api/auth/github";
  }, []);

  const disconnect = useCallback(async () => {
    await logoutGitHub();
    await refresh();
  }, [refresh]);

  return {
    session,
    loading,
    refresh,
    connect,
    disconnect,
  };
}
