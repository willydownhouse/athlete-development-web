"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { ChatSectionSkeleton } from "@/components/chat/chat-section-skeleton";
import { ChatView } from "@/components/chat/chat-view";
import { chatThreadHref, chatThreadIdFromPath } from "@/components/dashboard/dashboard-nav";
import { useChatThreadList } from "@/lib/chat-thread-list-context";

export function NewGeneralChatView({
  timeZone,
  nowIso,
  hasActiveThreads,
}: {
  timeZone: string;
  nowIso: string;
  hasActiveThreads: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { newChatGeneration, newChatViewMountedRef } = useChatThreadList();
  const [restoreThreadId] = useState(() => chatThreadIdFromPath(pathname));

  useEffect(() => {
    newChatViewMountedRef.current = true;
    if (restoreThreadId) {
      router.replace(chatThreadHref(restoreThreadId));
    }

    return () => {
      newChatViewMountedRef.current = false;
    };
  }, [newChatViewMountedRef, restoreThreadId, router]);

  if (restoreThreadId) {
    return <ChatSectionSkeleton />;
  }

  return (
    <ChatView
      key={newChatGeneration}
      threadId={null}
      thread={null}
      messages={[]}
      hasMore={false}
      timeZone={timeZone}
      nowIso={nowIso}
      hasActiveThreads={hasActiveThreads}
      replaceUrlOnFirstMessage
    />
  );
}
