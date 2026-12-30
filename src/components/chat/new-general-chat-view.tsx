"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";

import { ChatSectionSkeleton } from "@/components/chat/chat-section-skeleton";
import { ChatView } from "@/components/chat/chat-view";
import { chatThreadHref, threadIdToRestoreFromNewChat } from "@/components/dashboard/dashboard-nav";
import { useChatThreadList } from "@/lib/chat-thread-list-context";

export function NewGeneralChatView({ timeZone, nowIso }: { timeZone: string; nowIso: string }) {
  const router = useRouter();
  const { newChatGeneration, newChatViewMountedRef } = useChatThreadList();
  const restoreStoreRef = useRef({
    threadId: null as string | null,
    listeners: new Set<() => void>(),
  });
  const restoreThreadId = useSyncExternalStore(
    (listener) => {
      restoreStoreRef.current.listeners.add(listener);
      return () => {
        restoreStoreRef.current.listeners.delete(listener);
      };
    },
    () => restoreStoreRef.current.threadId,
    () => null,
  );

  useLayoutEffect(() => {
    newChatViewMountedRef.current = true;
    const threadId = threadIdToRestoreFromNewChat(window.location.pathname);
    if (restoreStoreRef.current.threadId !== threadId) {
      restoreStoreRef.current.threadId = threadId;
      restoreStoreRef.current.listeners.forEach((listener) => listener());
    }
    if (threadId) {
      router.replace(chatThreadHref(threadId));
    }

    return () => {
      newChatViewMountedRef.current = false;
    };
  }, [newChatViewMountedRef, router]);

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
      replaceUrlOnFirstMessage
    />
  );
}
