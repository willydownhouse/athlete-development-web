"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import {
  listChatThreadsAction,
  setChatThreadArchivedAction,
} from "@/app/(authenticated)/chat/actions";
import {
  CHAT_HREF,
  chatThreadHref,
  chatThreadIdFromPath,
  isGeneralChat,
  shouldResetNewChatUrl,
} from "@/components/dashboard/dashboard-nav";
import { navLinkClass } from "@/components/app-shell-nav-styles";
import { useChatNavNavigate, useChatThreadList } from "@/lib/chat-thread-list-context";
import { useAppLocale } from "@/lib/locale-context";
import { getMessages } from "@/lib/messages";
import { ONBOARDING_ATHLETE_QUERY_PARAM } from "@/lib/onboarding-chat";
import { formatZonedShortDate } from "@/lib/time-zone";
import type { ChatThread } from "@/lib/types";

function ChatIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M5.5 18.5 4 20.5V7.5A2 2 0 0 1 6 5.5h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.5z"
      />
      <path strokeLinecap="round" d="M8.5 10.5h7M8.5 13.5h4.5" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ArchiveIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16v3H4z" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 10v8.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V10"
      />
      <path strokeLinecap="round" d="M10 14h4" />
    </svg>
  );
}

function UnarchiveIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="size-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16v3H4z" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 10v8.5A1.5 1.5 0 0 0 7.5 20h9a1.5 1.5 0 0 0 1.5-1.5V10"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 17.5v-6M9 14l3-3 3 3" />
    </svg>
  );
}

const iconButtonClassName =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-zinc-300 transition hover:bg-white/5 hover:text-white";

export function ChatNavRow({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const onboardingAthleteId = useSearchParams().get(ONBOARDING_ATHLETE_QUERY_PARAM);
  const locale = useAppLocale();
  const messages = getMessages(locale);
  const navigateFromContext = useChatNavNavigate();
  const navigate = onNavigate ?? navigateFromContext;
  const {
    newChatViewMountedRef,
    startNewChat,
    showArchived,
    toggleArchivedThreads,
    archivedLoaded,
    seedArchived,
  } = useChatThreadList();
  const generalChat = isGeneralChat(pathname, onboardingAthleteId);

  function handleNewChatClick() {
    if (shouldResetNewChatUrl(newChatViewMountedRef.current, window.location.pathname)) {
      window.history.replaceState(null, "", CHAT_HREF);
    }
    startNewChat();
    navigate?.();
  }

  async function handleArchivedToggle() {
    const opening = !showArchived;
    toggleArchivedThreads();
    if (!opening || archivedLoaded) {
      return;
    }

    const result = await listChatThreadsAction(undefined, true);
    if (result.items) {
      seedArchived(result.items, result.hasMore ?? false);
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href={CHAT_HREF}
        onClick={handleNewChatClick}
        className={`${navLinkClass(generalChat && chatThreadIdFromPath(pathname) === null)} min-w-0 flex-1`}
      >
        <ChatIcon />
        <span className="min-w-0 truncate">{messages.nav.chat}</span>
      </Link>
      <button
        type="button"
        onClick={() => {
          void handleArchivedToggle();
        }}
        aria-label={messages.nav.archivedThreads}
        aria-pressed={showArchived}
        title={messages.nav.archivedThreads}
        className={`${iconButtonClassName}${showArchived ? " bg-white/5 text-white" : ""}`}
      >
        <ArchiveIcon />
      </button>
      <Link
        href={CHAT_HREF}
        prefetch={false}
        onClick={handleNewChatClick}
        aria-label={messages.nav.newChat}
        className={iconButtonClassName}
      >
        <PlusIcon />
      </Link>
    </div>
  );
}

function ThreadRow({
  thread,
  active,
  timeZone,
  actionLabel,
  actionIcon,
  onAction,
  onNavigate,
}: {
  thread: ChatThread;
  active: boolean;
  timeZone: string;
  actionLabel: string;
  actionIcon: "archive" | "unarchive";
  onAction: () => void;
  onNavigate?: () => void;
}) {
  const locale = useAppLocale();

  return (
    <div
      className={`flex items-start gap-1 rounded-xl ${
        active ? "bg-white/5 text-white" : "text-zinc-300"
      }`}
    >
      <Link
        href={chatThreadHref(thread.id)}
        prefetch={false}
        onClick={onNavigate}
        className="min-w-0 flex-1 rounded-xl px-3 py-2 text-sm transition hover:bg-white/5 hover:text-white"
      >
        <span className="block truncate font-medium">{thread.title}</span>
        <span className="mt-0.5 block text-xs text-zinc-500">
          {formatZonedShortDate(timeZone, new Date(thread.lastMessageAt), new Date(), locale)}
        </span>
      </Link>
      <button
        type="button"
        onClick={onAction}
        aria-label={actionLabel}
        title={actionLabel}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-zinc-400 transition hover:bg-white/5 hover:text-white"
      >
        {actionIcon === "archive" ? <ArchiveIcon /> : <UnarchiveIcon />}
      </button>
    </div>
  );
}

export function ChatThreadNavClient({
  initialItems,
  initialHasMore,
  timeZone,
}: {
  initialItems: ChatThread[];
  initialHasMore: boolean;
  timeZone: string;
}) {
  const {
    threads,
    hasMore,
    activeCursor,
    archivedThreads,
    archivedHasMore,
    archivedCursor,
    archivedLoaded,
    showArchived,
    seed,
    append,
    appendArchived,
    applyArchivedState,
  } = useChatThreadList();
  const pathname = usePathname();
  const locale = useAppLocale();
  const messages = getMessages(locale);
  const onNavigate = useChatNavNavigate();
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingArchived, setLoadingArchived] = useState(false);
  const activeThreadId = chatThreadIdFromPath(pathname);
  const visibleThreads = showArchived ? archivedThreads : threads;
  const visibleHasMore = showArchived ? archivedHasMore : hasMore;

  useEffect(() => {
    seed(initialItems, initialHasMore);
  }, [initialHasMore, initialItems, seed]);

  async function loadMore() {
    if (loadingMore) {
      return;
    }

    if (showArchived) {
      if (!archivedCursor || loadingArchived) {
        return;
      }

      setLoadingArchived(true);
      const result = await listChatThreadsAction(archivedCursor, true);
      if (result.items) {
        appendArchived(result.items, result.hasMore ?? false);
      }
      setLoadingArchived(false);
      return;
    }

    if (!activeCursor) {
      return;
    }

    setLoadingMore(true);
    const result = await listChatThreadsAction(activeCursor);
    if (result.items) {
      append(result.items, result.hasMore ?? false);
    }
    setLoadingMore(false);
  }

  async function setArchived(thread: ChatThread, archived: boolean) {
    const result = await setChatThreadArchivedAction(thread.id, archived);
    if (result.thread) {
      applyArchivedState(result.thread);
    }
  }

  return (
    <div>
      <ChatNavRow />
      <div className="mt-1 ml-3 space-y-1 border-l border-white/10 pl-3">
        {showArchived ? (
          <p className="px-3 pt-1 text-xs font-medium text-zinc-500">
            {messages.nav.archivedThreads}
          </p>
        ) : null}
        {visibleThreads.map((thread) => (
          <ThreadRow
            key={thread.id}
            thread={thread}
            active={thread.id === activeThreadId}
            timeZone={timeZone}
            actionLabel={showArchived ? messages.nav.unarchiveThread : messages.nav.archiveThread}
            actionIcon={showArchived ? "unarchive" : "archive"}
            onAction={() => {
              void setArchived(thread, !showArchived);
            }}
            onNavigate={onNavigate}
          />
        ))}
        {showArchived && archivedLoaded && archivedThreads.length === 0 ? (
          <p className="px-3 py-2 text-sm text-zinc-500">{messages.nav.archivedThreadsEmpty}</p>
        ) : null}
        {visibleHasMore ? (
          <button
            type="button"
            onClick={() => {
              void loadMore();
            }}
            disabled={showArchived ? loadingArchived : loadingMore}
            className="w-full rounded-xl px-3 py-2 text-left text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
          >
            {messages.nav.moreThreads}
          </button>
        ) : null}
      </div>
    </div>
  );
}
