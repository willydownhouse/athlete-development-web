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
  insertChatThreadByActivity,
  mergeChatThreadsByActivity,
  upsertChatThread,
} from "@/lib/chat-thread-list";
import type { ChatRun, ChatThread } from "@/lib/types";

type ChatThreadListContextValue = {
  threads: ChatThread[];
  hasMore: boolean;
  activeCursor: string | null;
  archivedThreads: ChatThread[];
  archivedHasMore: boolean;
  archivedCursor: string | null;
  archivedLoaded: boolean;
  archivedThreadIds: ReadonlySet<string>;
  restoredThreadIds: ReadonlySet<string>;
  append: (items: ChatThread[], hasMore: boolean) => void;
  seedArchived: (items: ChatThread[], hasMore: boolean) => void;
  appendArchived: (items: ChatThread[], hasMore: boolean) => void;
  applyArchivedState: (thread: ChatThread) => void;
  upsertFromRun: (run: ChatRun, loadedThread?: ChatThread | null) => void;
  newChatGeneration: number;
  startNewChat: () => void;
  showArchived: boolean;
  toggleArchivedThreads: () => void;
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

export function ChatThreadListProvider({
  initialThreads,
  initialHasMore,
  children,
}: {
  initialThreads: ChatThread[];
  initialHasMore: boolean;
  children: ReactNode;
}) {
  const [threads, setThreads] = useState<ChatThread[]>(initialThreads);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [activeCursor, setActiveCursor] = useState<string | null>(
    initialThreads.at(-1)?.id ?? null,
  );
  const [serverThreads, setServerThreads] = useState(initialThreads);
  const [serverHasMore, setServerHasMore] = useState(initialHasMore);
  const [archivedThreads, setArchivedThreads] = useState<ChatThread[]>([]);
  const [archivedHasMore, setArchivedHasMore] = useState(false);
  const [archivedCursor, setArchivedCursor] = useState<string | null>(null);
  const [archivedLoaded, setArchivedLoaded] = useState(false);
  const [archivedThreadIds, setArchivedThreadIds] = useState<Set<string>>(new Set());
  const [restoredThreadIds, setRestoredThreadIds] = useState<Set<string>>(new Set());
  const [newChatGeneration, setNewChatGeneration] = useState(0);
  const [showArchived, setShowArchived] = useState(false);
  const newChatViewMountedRef = useRef(false);
  const archivedLoadedRef = useRef(false);

  if (initialThreads !== serverThreads || initialHasMore !== serverHasMore) {
    setServerThreads(initialThreads);
    setServerHasMore(initialHasMore);
    setThreads((current) => {
      const currentIds = new Set(current.map((thread) => thread.id));
      return mergeChatThreadsByActivity(
        current,
        initialThreads.filter(
          (item) => !currentIds.has(item.id) && !archivedThreadIds.has(item.id),
        ),
      );
    });
    setHasMore((currentHasMore) => currentHasMore || initialHasMore);
    setActiveCursor((current) => current ?? initialThreads.at(-1)?.id ?? null);
  }

  const startNewChat = useCallback(() => {
    setNewChatGeneration((current) => current + 1);
    setShowArchived(false);
  }, []);

  const toggleArchivedThreads = useCallback(() => {
    setShowArchived((current) => !current);
  }, []);

  const append = useCallback((items: ChatThread[], nextHasMore: boolean) => {
    setThreads((current) => mergeChatThreadsByActivity(current, items));
    setHasMore(nextHasMore);
    setActiveCursor((current) => items.at(-1)?.id ?? current);
  }, []);

  const seedArchived = useCallback((items: ChatThread[], nextHasMore: boolean) => {
    setArchivedThreads(items);
    setArchivedHasMore(nextHasMore);
    setArchivedCursor(items.at(-1)?.id ?? null);
    archivedLoadedRef.current = true;
    setArchivedLoaded(true);
    setArchivedThreadIds((current) => {
      const next = new Set(current);
      for (const item of items) {
        next.add(item.id);
      }
      return next;
    });
  }, []);

  const appendArchived = useCallback((items: ChatThread[], nextHasMore: boolean) => {
    setArchivedThreads((current) => mergeChatThreadsByActivity(current, items));
    setArchivedHasMore(nextHasMore);
    setArchivedCursor((current) => items.at(-1)?.id ?? current);
  }, []);

  const applyArchivedState = useCallback((thread: ChatThread) => {
    const archived = thread.archivedAt !== null;
    setArchivedThreadIds((current) => {
      const next = new Set(current);
      if (archived) {
        next.add(thread.id);
      } else {
        next.delete(thread.id);
      }
      return next;
    });
    setRestoredThreadIds((current) => {
      const next = new Set(current);
      if (archived) {
        next.delete(thread.id);
      } else {
        next.add(thread.id);
      }
      return next;
    });

    if (archived) {
      setThreads((current) => current.filter((item) => item.id !== thread.id));
      setArchivedThreads((current) =>
        archivedLoadedRef.current
          ? insertChatThreadByActivity(
              current.filter((item) => item.id !== thread.id),
              thread,
            )
          : current,
      );
      return;
    }

    setArchivedThreads((current) => current.filter((item) => item.id !== thread.id));
    setThreads((current) => insertChatThreadByActivity(current, thread));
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
      activeCursor,
      archivedThreads,
      archivedHasMore,
      archivedCursor,
      archivedLoaded,
      archivedThreadIds,
      restoredThreadIds,
      append,
      seedArchived,
      appendArchived,
      applyArchivedState,
      upsertFromRun,
      newChatGeneration,
      startNewChat,
      showArchived,
      toggleArchivedThreads,
      newChatViewMountedRef,
    }),
    [
      activeCursor,
      append,
      appendArchived,
      applyArchivedState,
      archivedCursor,
      archivedHasMore,
      archivedLoaded,
      archivedThreadIds,
      archivedThreads,
      restoredThreadIds,
      hasMore,
      newChatGeneration,
      newChatViewMountedRef,
      seedArchived,
      showArchived,
      startNewChat,
      threads,
      toggleArchivedThreads,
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
