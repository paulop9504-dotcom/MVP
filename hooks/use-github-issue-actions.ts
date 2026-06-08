"use client";

import { useCallback, useState } from "react";
import { createGitHubIssueClient } from "@/lib/github/client";

export function useGitHubIssueActions() {
  const [creating, setCreating] = useState(false);

  const createIssue = useCallback(
    async (input: { title: string; description: string; labels?: string[] }) => {
      setCreating(true);
      try {
        return await createGitHubIssueClient(input);
      } finally {
        setCreating(false);
      }
    },
    [],
  );

  return { creating, createIssue };
}
