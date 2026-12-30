"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { listChatThreadsAction } from "@/app/(authenticated)/chat/actions";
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

export function ChatNavRow({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const onboardingAthleteId = useSearchParams().get(ONBOARDING_ATHLETE_QUERY_PARAM);
  const locale = useAppLocale();
  const messages = getMessages(locale);
  const navigateFromContext = useChatNavNavigate();
  const navigate = onNavigate ?? navigateFromContext;
  const { newChatViewMountedRef, startNewChat } = useChatThreadList();
  const generalChat = isGeneralChat(pathname, onboardingAthleteId);

  function handleNewChatClick() {
    if (shouldResetNewChatUrl(newChatViewMountedRef.current, window.location.pathname)) {
      window.history.replaceState(null, "", CHAT_HREF);
    }
    startNewChat();
    navigate?.();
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
      <Link
        href={CHAT_HREF}
        prefetch={false}
        onClick={handleNewChatClick}
        aria-label={messages.nav.newChat}
        className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl text-zinc-300 transition hover:bg-white/5 hover:text-white"
      >
        <PlusIcon />
      </Link>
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
  const { threads, hasMore, seed, append } = useChatThreadList();
  const pathname = usePathname();
  const locale = useAppLocale();
  const messages = getMessages(locale);
  const onNavigate = useChatNavNavigate();
  const [loadingMore, setLoadingMore] = useState(false);
  const activeThreadId = chatThreadIdFromPath(pathname);

  useEffect(() => {
    seed(initialItems, initialHasMore);
  }, [initialHasMore, initialItems, seed]);

  async function loadMore() {
    const before = threads.at(-1)?.id;
    if (!before || loadingMore) {
      return;
    }

    setLoadingMore(true);
    const result = await listChatThreadsAction(before);
    if (result.items) {
      append(result.items, result.hasMore ?? false);
    }
    setLoadingMore(false);
  }

  return (
    <div>
      <ChatNavRow />
      {threads.length > 0 ? (
        <div className="mt-1 ml-3 space-y-1 border-l border-white/10 pl-3">
          {threads.map((thread) => {
            const active = thread.id === activeThreadId;
            return (
              <Link
                key={thread.id}
                href={chatThreadHref(thread.id)}
                prefetch={false}
                onClick={onNavigate}
                className={`block rounded-xl px-3 py-2 text-sm transition hover:bg-white/5 ${
                  active ? "bg-white/5 text-white" : "text-zinc-300 hover:text-white"
                }`}
              >
                <span className="block truncate font-medium">{thread.title}</span>
                <span className="mt-0.5 block text-xs text-zinc-500">
                  {formatZonedShortDate(
                    timeZone,
                    new Date(thread.lastMessageAt),
                    new Date(),
                    locale,
                  )}
                </span>
              </Link>
            );
          })}
          {hasMore ? (
            <button
              type="button"
              onClick={() => {
                void loadMore();
              }}
              disabled={loadingMore}
              className="w-full rounded-xl px-3 py-2 text-left text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
            >
              {messages.nav.moreThreads}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
