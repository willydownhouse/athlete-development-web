import { cache } from "react";

import { fetchChatThreads } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import type { ChatThread } from "@/lib/types";

export const loadActiveChatThreadsFirstPage = cache(
  async (): Promise<{ items: ChatThread[]; hasMore: boolean }> => {
    const token = await getAuthBearerToken();

    if (!token) {
      return { items: [], hasMore: false };
    }

    try {
      const result = await fetchChatThreads(token);
      return { items: result.items, hasMore: result.pagination.hasMore };
    } catch {
      return { items: [], hasMore: false };
    }
  },
);
