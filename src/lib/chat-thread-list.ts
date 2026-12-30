import { CHAT_THREAD_TITLE_MAX_LENGTH } from "@/lib/constants";
import type { ChatThread } from "@/lib/types";

export function chatThreadTitleFromMessage(content: string): string {
  return content.trim().slice(0, CHAT_THREAD_TITLE_MAX_LENGTH);
}

export function upsertChatThread(threads: ChatThread[], nextThread: ChatThread): ChatThread[] {
  const existing = threads.find((thread) => thread.id === nextThread.id);
  const merged: ChatThread = existing
    ? {
        ...existing,
        ...nextThread,
        title: existing.title ?? nextThread.title,
      }
    : nextThread;

  return [merged, ...threads.filter((thread) => thread.id !== nextThread.id)];
}

export function chatThreadFromSend(input: {
  threadId: string;
  content: string;
  sentAt: string;
  existing?: ChatThread;
}): ChatThread {
  return {
    id: input.threadId,
    kind: "general",
    scopeId: null,
    title: input.existing?.title ?? chatThreadTitleFromMessage(input.content),
    lastMessageAt: input.sentAt,
    archivedAt: null,
    createdAt: input.existing?.createdAt ?? input.sentAt,
    updatedAt: input.sentAt,
  };
}
