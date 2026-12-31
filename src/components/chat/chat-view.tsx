"use client";

import Link from "next/link";
import { useActionState, useCallback, useEffect, useMemo, useRef, useState } from "react";

import { chatThreadHref } from "@/components/dashboard/dashboard-nav";

import {
  loadOlderChatMessagesAction,
  sendChatMessageAction,
  setChatThreadArchivedAction,
  type SendChatMessageState,
} from "@/app/(authenticated)/chat/actions";
import { FormMessage } from "@/components/admin/form-message";
import { ChatComposer } from "@/components/chat/chat-composer";
import { ChatMarkdown } from "@/components/chat/chat-markdown";
import { ChatMessageList } from "@/components/chat/chat-message-list";
import { useIncomingAssistantTypewriter } from "@/hooks/use-chat-typewriter";
import { useAppShellAthletes } from "@/lib/app-shell-context";
import { useChatThreadList } from "@/lib/chat-thread-list-context";
import { displayedChatMessages, mergeMessages } from "@/lib/chat-display";
import {
  chatEmptyIntro,
  chatGeneralEmptyIntro,
  chatEventLoggingExample,
  chatOnboardingIntro,
  chatOnboardingUpdateIntro,
} from "@/lib/chat-intro";
import { useAppLocale } from "@/lib/locale-context";
import { getMessages } from "@/lib/messages";
import type { ChatMessage, ChatThread } from "@/lib/types";

type ChatViewProps = {
  threadId: string | null;
  thread?: ChatThread | null;
  messages: ChatMessage[];
  hasMore: boolean;
  timeZone: string;
  nowIso: string;
  onboardingAthleteId?: string | null;
  onboardingHasSummary?: boolean;
  replaceUrlOnFirstMessage?: boolean;
  hasActiveThreads?: boolean;
  loadError?: string | null;
};

const LOAD_OLDER_THRESHOLD_PX = 80;

function ChatIntroMessage({ heading, content }: { heading: string; content: string }) {
  return (
    <article className="flex justify-start">
      <div className="max-w-[85%] py-1">
        <h2 className="sr-only">{heading}</h2>
        <ChatMarkdown content={content} />
      </div>
    </article>
  );
}

function ChatNeedsAthleteState() {
  const messages = getMessages(useAppLocale());

  return (
    <div className="flex flex-1 flex-col justify-center py-6">
      <ChatIntroMessage
        heading={messages.chat.addAthleteFirst}
        content={messages.chat.needsAthleteIntro}
      />
      <Link
        href="/onboarding"
        className="mt-6 inline-flex w-full max-w-xs items-center justify-center rounded-xl bg-[#b7d7ec] px-4 py-3 text-sm font-medium text-[#1a2430] transition hover:bg-[#c5dff0]"
      >
        {messages.nav.addAthlete}
      </Link>
    </div>
  );
}

function ChatEmptyState({
  athleteName,
  onboarding,
  onboardingHasSummary,
  hasActiveThreads,
}: {
  athleteName: string;
  onboarding: boolean;
  onboardingHasSummary: boolean;
  hasActiveThreads?: boolean;
}) {
  const locale = useAppLocale();
  const messages = getMessages(locale);
  const { threads } = useChatThreadList();
  const returningGeneralChat =
    hasActiveThreads !== undefined && (hasActiveThreads || threads.length > 0);

  return (
    <div className="flex flex-1 flex-col justify-center py-6">
      <ChatIntroMessage
        heading={onboarding ? messages.chat.interviewHeading : messages.chat.nothingLogged}
        content={
          onboarding
            ? onboardingHasSummary
              ? chatOnboardingUpdateIntro(athleteName, locale)
              : chatOnboardingIntro(athleteName, locale)
            : hasActiveThreads === undefined
              ? chatEmptyIntro(locale)
              : chatGeneralEmptyIntro(returningGeneralChat, locale)
        }
      />
    </div>
  );
}

export function ChatView({
  threadId,
  thread = null,
  messages: initialMessages,
  hasMore: initialHasMore,
  timeZone,
  nowIso,
  onboardingAthleteId = null,
  onboardingHasSummary = false,
  replaceUrlOnFirstMessage = false,
  hasActiveThreads,
  loadError,
}: ChatViewProps) {
  const athletes = useAppShellAthletes();
  const { applyArchivedState, archivedThreadIds, restoredThreadIds, upsertFromRun } =
    useChatThreadList();
  const [unarchiving, setUnarchiving] = useState(false);
  const exampleAthleteName = athletes[0]?.name ?? "";
  const interviewAthleteName =
    athletes.find((athlete) => athlete.id === onboardingAthleteId)?.name ?? "";
  const canSend = athletes.length > 0;
  const [createdThreadId, setCreatedThreadId] = useState<string | null>(threadId);
  const activeThreadId = createdThreadId ?? threadId;
  const archived =
    (activeThreadId !== null && archivedThreadIds.has(activeThreadId)) ||
    (Boolean(thread?.archivedAt) &&
      thread?.id === activeThreadId &&
      !restoredThreadIds.has(thread.id));
  const sendChatMessageAndUpdateList = useCallback(
    async (prevState: SendChatMessageState, formData: FormData) => {
      const result = await sendChatMessageAction(prevState, formData);
      const nextThreadId = result.run?.chatThreadId ?? result.threadId;
      if (nextThreadId) {
        setCreatedThreadId(nextThreadId);
      }
      if (result.run && onboardingAthleteId === null) {
        upsertFromRun(result.run, thread);
      }
      return result;
    },
    [onboardingAthleteId, thread, upsertFromRun],
  );
  const [state, formAction, isPending] = useActionState(sendChatMessageAndUpdateList, {});
  const [messages, setMessages] = useState(initialMessages);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [listReady, setListReady] = useState(initialMessages.length === 0);
  const [olderError, setOlderError] = useState<string | null>(null);
  const [pendingContent, setPendingContent] = useState<string | null>(null);
  const [pendingRequestId, setPendingRequestId] = useState<string | null>(null);
  const locale = useAppLocale();
  const copy = getMessages(locale);
  const listRef = useRef<HTMLDivElement>(null);
  const didInitialScroll = useRef(false);
  const loadingOlderRef = useRef(false);
  const wasPending = useRef(false);
  const typewriterMessageId = useIncomingAssistantTypewriter(
    isPending,
    state.run?.assistantMessage?.id ?? null,
  );
  const displayedMessages = useMemo(() => {
    const pending =
      pendingContent !== null && pendingRequestId !== null && isPending
        ? {
            content: pendingContent,
            clientRequestId: pendingRequestId,
            threadId: activeThreadId ?? "",
            createdAt: nowIso,
          }
        : null;

    return displayedChatMessages({ messages, run: state.run, pending });
  }, [activeThreadId, isPending, messages, nowIso, pendingContent, pendingRequestId, state.run]);

  async function unarchiveOpenThread() {
    if (!activeThreadId || unarchiving) {
      return;
    }

    setUnarchiving(true);
    const result = await setChatThreadArchivedAction(activeThreadId, false);
    if (result.thread) {
      applyArchivedState(result.thread);
    }
    setUnarchiving(false);
  }

  useEffect(() => {
    const nextThreadId = state.run?.chatThreadId;
    if (!replaceUrlOnFirstMessage || !nextThreadId) {
      return;
    }

    const nextPath = chatThreadHref(nextThreadId);
    if (window.location.pathname !== nextPath) {
      window.history.replaceState(null, "", nextPath);
    }
  }, [replaceUrlOnFirstMessage, state.run]);

  const pinListToBottom = useCallback(() => {
    const list = listRef.current;
    if (list) {
      list.scrollTop = list.scrollHeight;
    }
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }

    if (!didInitialScroll.current) {
      list.scrollTop = list.scrollHeight;
      didInitialScroll.current = true;
      wasPending.current = isPending;
      setListReady(true);
      return;
    }

    if (isPending || wasPending.current || typewriterMessageId) {
      list.scrollTop = list.scrollHeight;
    }

    wasPending.current = isPending;
  }, [displayedMessages, isPending, typewriterMessageId]);

  const loadOlder = useCallback(async () => {
    const beforeId = messages[0]?.id;
    if (
      !activeThreadId ||
      !hasMore ||
      loadingOlderRef.current ||
      messages.length === 0 ||
      !beforeId
    ) {
      return;
    }

    const list = listRef.current;
    const previousHeight = list?.scrollHeight ?? 0;
    const previousTop = list?.scrollTop ?? 0;

    loadingOlderRef.current = true;
    setLoadingOlder(true);
    setOlderError(null);

    const result = await loadOlderChatMessagesAction(activeThreadId, beforeId);

    if (result.error || !result.items) {
      setOlderError(result.error ?? copy.actions.loadOlderMessages);
      loadingOlderRef.current = false;
      setLoadingOlder(false);
      return;
    }

    setMessages((current) => mergeMessages(result.items ?? [], current));
    setHasMore(result.hasMore ?? false);
    setLoadingOlder(false);
    loadingOlderRef.current = false;

    requestAnimationFrame(() => {
      if (!list) {
        return;
      }

      list.scrollTop = previousTop + (list.scrollHeight - previousHeight);
    });
  }, [activeThreadId, copy.actions.loadOlderMessages, hasMore, messages]);

  useEffect(() => {
    const list = listRef.current;
    if (!listReady || !list || !hasMore || loadingOlder || messages.length === 0) {
      return;
    }

    if (list.scrollHeight <= list.clientHeight + LOAD_OLDER_THRESHOLD_PX) {
      void loadOlder();
    }
  }, [hasMore, listReady, loadOlder, loadingOlder, messages.length]);

  function handleListScroll() {
    const list = listRef.current;
    if (!list || list.scrollTop > LOAD_OLDER_THRESHOLD_PX) {
      return;
    }

    void loadOlder();
  }

  const showEmpty = displayedMessages.length === 0 && !isPending && !loadError;
  const composerKey = state.run?.id ?? "draft";

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <h1 className="sr-only">{copy.nav.chat}</h1>

      {loadError ? (
        <p className="mb-4 shrink-0 rounded-2xl bg-[#2a1717] px-4 py-3 text-sm text-red-300">
          {loadError}
        </p>
      ) : null}

      <div className="relative min-h-0 flex-1">
        <div
          ref={listRef}
          className={`absolute inset-0 flex flex-col pb-4 ${
            listReady ? "overflow-y-auto" : "overflow-hidden"
          }`}
          onScroll={handleListScroll}
          aria-busy={!listReady}
          aria-hidden={!listReady}
        >
          {loadingOlder ? (
            <div className="sticky top-0 z-10 mb-3 flex justify-center pt-1" aria-live="polite">
              <div className="inline-flex items-center gap-2.5 rounded-2xl border border-white/5 bg-[#171b22] px-4 py-2">
                <span
                  className="inline-flex h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-zinc-600 border-t-[#9ec9e8]"
                  aria-hidden="true"
                />
                <p className="text-sm text-zinc-400">{copy.chat.loadingEarlier}</p>
              </div>
            </div>
          ) : null}
          {olderError ? (
            <p className="mb-3 text-center text-xs text-red-300">{olderError}</p>
          ) : null}
          {showEmpty ? (
            canSend ? (
              <ChatEmptyState
                athleteName={onboardingAthleteId ? interviewAthleteName : exampleAthleteName}
                onboarding={onboardingAthleteId !== null}
                onboardingHasSummary={onboardingAthleteId !== null && onboardingHasSummary}
                hasActiveThreads={replaceUrlOnFirstMessage ? hasActiveThreads : undefined}
              />
            ) : (
              <ChatNeedsAthleteState />
            )
          ) : (
            <ChatMessageList
              messages={displayedMessages}
              timeZone={timeZone}
              nowIso={nowIso}
              waiting={isPending}
              typewriterMessageId={typewriterMessageId}
              onTypewriterTick={pinListToBottom}
            />
          )}
        </div>
        {!listReady ? <div className="absolute inset-0 overflow-hidden bg-[#0b0d10]" /> : null}
      </div>

      {state.error ? (
        <div className="shrink-0 pb-3">
          <FormMessage error={state.error} />
        </div>
      ) : null}

      {archived ? (
        <div className="shrink-0 space-y-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <p className="text-sm text-zinc-400">{copy.chat.archivedReadOnly}</p>
          <button
            type="button"
            onClick={() => {
              void unarchiveOpenThread();
            }}
            disabled={unarchiving}
            className="inline-flex w-full items-center justify-center rounded-xl bg-[#b7d7ec] px-4 py-3 text-sm font-medium text-[#1a2430] transition hover:bg-[#c5dff0] disabled:opacity-50"
          >
            {copy.nav.unarchiveThread}
          </button>
        </div>
      ) : !activeThreadId && !replaceUrlOnFirstMessage ? null : canSend ? (
        <ChatComposer
          key={composerKey}
          threadId={activeThreadId}
          startGeneralThread={replaceUrlOnFirstMessage}
          formAction={formAction}
          isPending={isPending}
          examplePlaceholder={
            onboardingAthleteId
              ? onboardingHasSummary
                ? copy.chat.interviewUpdateReply
                : copy.chat.interviewReply
              : chatEventLoggingExample(exampleAthleteName, locale)
          }
          onSend={({ content, clientRequestId }) => {
            const run = state.run;
            if (run) {
              const next = [run.userMessage];
              if (run.assistantMessage) {
                next.push(run.assistantMessage);
              }
              setMessages((current) => mergeMessages(current, next));
            }

            setPendingContent(content);
            setPendingRequestId(clientRequestId);
          }}
        />
      ) : showEmpty ? null : (
        <p className="shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] text-sm text-zinc-500">
          {copy.chat.addAthleteToLog}{" "}
          <Link href="/onboarding" className="text-[#9ec9e8] transition hover:text-[#c5dff0]">
            {copy.nav.addAthlete}
          </Link>
        </p>
      )}
    </div>
  );
}
