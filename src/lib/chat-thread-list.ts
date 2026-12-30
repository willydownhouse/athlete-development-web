import { CHAT_THREAD_TITLE_MAX_LENGTH } from "@/lib/constants";
import type { ChatThread } from "@/lib/types";

export function chatThreadTitleFromMessage(content: string): string {
  return content.trim().slice(0, CHAT_THREAD_TITLE_MAX_LENGTH);
}

export function insertChatThreadByActivity(
  threads: ChatThread[],
  thread: ChatThread,
): ChatThread[] {
  const without = threads.filter((item) => item.id !== thread.id);
  const index = without.findIndex(
    (item) =>
      item.lastMessageAt < thread.lastMessageAt ||
      (item.lastMessageAt === thread.lastMessageAt && item.id < thread.id),
  );

  if (index === -1) {
    return [...without, thread];
  }

  return [...without.slice(0, index), thread, ...without.slice(index)];
}

function sortChatThreadsByActivity(threads: ChatThread[]): ChatThread[] {
  return [...threads].sort((left, right) => {
    if (left.lastMessageAt === right.lastMessageAt) {
      return left.id < right.id ? 1 : left.id > right.id ? -1 : 0;
    }

    return left.lastMessageAt < right.lastMessageAt ? 1 : -1;
  });
}

export function mergeChatThreadsByActivity(
  threads: ChatThread[],
  items: ChatThread[],
): ChatThread[] {
  const seen = new Set(threads.map((thread) => thread.id));
  return sortChatThreadsByActivity([...threads, ...items.filter((item) => !seen.has(item.id))]);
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

export function existingChatThreadForSend(
  threads: ChatThread[],
  threadId: string,
  loadedThread?: ChatThread | null,
): ChatThread | undefined {
  return (
    threads.find((thread) => thread.id === threadId) ??
    (loadedThread?.id === threadId ? loadedThread : undefined)
  );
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
