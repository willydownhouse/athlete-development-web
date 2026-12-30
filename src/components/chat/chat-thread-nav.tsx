import { ChatThreadNavClient } from "@/components/chat/chat-thread-nav-client";
import { fetchChatThreads } from "@/lib/api";
import { getAuthBearerToken } from "@/lib/auth-token";
import { getRequestTimeZone } from "@/lib/time-zone-server";
import type { ChatThread } from "@/lib/types";

export async function ChatThreadNav() {
  const [token, timeZone] = await Promise.all([getAuthBearerToken(), getRequestTimeZone()]);
  let items: ChatThread[] = [];
  let hasMore = false;

  if (token) {
    try {
      const result = await fetchChatThreads(token);
      items = result.items;
      hasMore = result.pagination.hasMore;
    } catch {
      items = [];
      hasMore = false;
    }
  }

  return <ChatThreadNavClient initialItems={items} initialHasMore={hasMore} timeZone={timeZone} />;
}
