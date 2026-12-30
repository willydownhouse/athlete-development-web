"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  chatThreadFromSend,
  existingChatThreadForSend,
  upsertChatThread,
} from "@/lib/chat-thread-list";
import type { ChatRun, ChatThread } from "@/lib/types";

type ChatThreadListContextValue = {
  threads: ChatThread[];
  hasMore: boolean;
  seed: (items: ChatThread[], hasMore: boolean) => void;
  append: (items: ChatThread[], hasMore: boolean) => void;
  upsertFromRun: (run: ChatRun, loadedThread?: ChatThread | null) => void;
  newChatGeneration: number;
  startNewChat: () => void;
  newChatViewMountedRef: { current: boolean };
};

const ChatThreadListContext = createContext<ChatThreadListContextValue | null>(null);
const ChatNavNavigateContext = createContext<(() => void) | undefined>(undefined);

export function ChatNavNavigateProvider({
  onNavigate,
  children,
}: {
  onNavigate?: () => void;
  children: ReactNode;
}) {
  return (
    <ChatNavNavigateContext.Provider value={onNavigate}>{children}</ChatNavNavigateContext.Provider>
  );
}

export function useChatNavNavigate(): (() => void) | undefined {
  return useContext(ChatNavNavigateContext);
}

export function ChatThreadListProvider({ children }: { children: ReactNode }) {
  const [threads, setThreads] = useState<ChatThread[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [newChatGeneration, setNewChatGeneration] = useState(0);
  const newChatViewMountedRef = useRef(false);
  const seededRef = useRef(false);

  const startNewChat = useCallback(() => {
    setNewChatGeneration((current) => current + 1);
  }, []);

  const seed = useCallback((items: ChatThread[], nextHasMore: boolean) => {
    setThreads((current) => {
      if (!seededRef.current && current.length === 0) {
        return items;
      }

      const currentIds = new Set(current.map((thread) => thread.id));
      return [...current, ...items.filter((item) => !currentIds.has(item.id))];
    });
    setHasMore((currentHasMore) =>
      seededRef.current ? currentHasMore || nextHasMore : nextHasMore,
    );
    seededRef.current = true;
  }, []);

  const append = useCallback((items: ChatThread[], nextHasMore: boolean) => {
    setThreads((current) => {
      const seen = new Set(current.map((thread) => thread.id));
      return [...current, ...items.filter((item) => !seen.has(item.id))];
    });
    setHasMore(nextHasMore);
  }, []);

  const upsertFromRun = useCallback((run: ChatRun, loadedThread?: ChatThread | null) => {
    setThreads((current) => {
      const existing = existingChatThreadForSend(current, run.chatThreadId, loadedThread);
      return upsertChatThread(
        current,
        chatThreadFromSend({
          threadId: run.chatThreadId,
          content: run.userMessage.content,
          sentAt: run.userMessage.createdAt,
          existing,
        }),
      );
    });
  }, []);

  const value = useMemo(
    () => ({
      threads,
      hasMore,
      seed,
      append,
      upsertFromRun,
      newChatGeneration,
      startNewChat,
      newChatViewMountedRef,
    }),
    [
      append,
      hasMore,
      newChatGeneration,
      newChatViewMountedRef,
      seed,
      startNewChat,
      threads,
      upsertFromRun,
    ],
  );

  return <ChatThreadListContext.Provider value={value}>{children}</ChatThreadListContext.Provider>;
}

export function useChatThreadList(): ChatThreadListContextValue {
  const value = useContext(ChatThreadListContext);
  if (!value) {
    throw new Error("useChatThreadList must be used within ChatThreadListProvider");
  }
  return value;
}
