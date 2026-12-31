import { ChatThreadNavClient } from "@/components/chat/chat-thread-nav-client";
import { loadActiveChatThreadsFirstPage } from "@/lib/chat-threads-data";
import { getRequestTimeZone } from "@/lib/time-zone-server";

export async function ChatThreadNav() {
  const [timeZone, firstPage] = await Promise.all([
    getRequestTimeZone(),
    loadActiveChatThreadsFirstPage(),
  ]);

  return (
    <ChatThreadNavClient
      initialItems={firstPage.items}
      initialHasMore={firstPage.hasMore}
      timeZone={timeZone}
    />
  );
}
