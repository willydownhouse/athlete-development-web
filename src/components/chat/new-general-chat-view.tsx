"use client";

import { useEffect } from "react";

import { ChatView } from "@/components/chat/chat-view";
import { CHAT_HREF, chatThreadIdFromPath } from "@/components/dashboard/dashboard-nav";
import { useChatThreadList } from "@/lib/chat-thread-list-context";

export function NewGeneralChatView({ timeZone, nowIso }: { timeZone: string; nowIso: string }) {
  const { newChatGeneration } = useChatThreadList();

  useEffect(() => {
    if (chatThreadIdFromPath(window.location.pathname)) {
      window.history.replaceState(null, "", CHAT_HREF);
    }
  }, [newChatGeneration]);

  return (
    <ChatView
      key={newChatGeneration}
      threadId={null}
      thread={null}
      messages={[]}
      hasMore={false}
      timeZone={timeZone}
      nowIso={nowIso}
      replaceUrlOnFirstMessage
    />
  );
}
